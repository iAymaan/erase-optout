"""No broker contact is made by this program. Public sources are opened separately."""
import argparse
import html
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import sqlite3
import sys
import sysconfig
from datetime import date, timedelta
from contextlib import closing
from urllib.parse import urlsplit
from urllib.error import HTTPError, URLError
from urllib.request import HTTPRedirectHandler, Request, build_opener
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).resolve().parent
if not (ROOT / "index.html").is_file():
    ROOT = Path(sysconfig.get_path("data")) / "share" / "erase"
RECHECK_DAYS = 90
KINDS = {"registry", "listing", "deletion", "sale-optout", "privacy-guide"}
STATES = ("planned", "submitted-by-user", "verification-needed", "provider-reported-complete", "user-rechecked", "declined", "response-recorded", "closed")
WEB_TO_DB = {"planned":"planned","submitted":"submitted-by-user","verification":"verification-needed","response":"response-recorded","closed":"closed"}
DB_TO_WEB = {v:k for k,v in WEB_TO_DB.items()}
DB_TO_WEB.update({"provider-reported-complete":"response","user-rechecked":"response","declined":"closed"})
WEB_FILES = {"index.html","style.css","styles.css","app.js","brokers.js","core.js","favicon.svg"}
SAFE_ID = re.compile(r"[a-z][a-z0-9-]{2,80}\Z")
METHODS = {"form", "portal", "instructions"}
REGIONS = {"US", "CA-US", "EU", "UK", "CH", "AE", "GLOBAL"}


def https(value):
    if not isinstance(value,str):
        raise ValueError("Invalid URL type")
    parsed = urlsplit(value)
    if parsed.scheme != "https" or not parsed.hostname or "." not in parsed.hostname or parsed.username or parsed.password:
        raise ValueError("Expected an official HTTPS URL")
    return value


def registry(path=ROOT):
    records = {}
    for source in sorted(path.glob("broker-*.yaml")):
        b = json.loads(source.read_text(encoding="utf-8"))
        bid = b["id"]
        if not SAFE_ID.fullmatch(bid) or bid in records or source.stem != "broker-" + bid:
            raise ValueError(f"{source.name}: invalid or duplicate broker ID")
        date.fromisoformat(b["verified"])
        https(b["source"])
        if not b["name"] or not b["regions"] or not set(b["regions"]) <= REGIONS:
            raise ValueError(f"{source.name}: invalid name or region")
        if not b["actions"]:
            raise ValueError(f"{source.name}: missing actions")
        kinds_seen=set()
        for a in b["actions"]:
            if a["kind"] not in KINDS or a["method"] not in METHODS or a["kind"] in kinds_seen:
                raise ValueError(f"{source.name}: invalid or repeated action")
            kinds_seen.add(a["kind"]); https(a["url"])
        records[bid]=b
    if not records:
        raise ValueError(f"No registry records in {path}")
    return records


def connect(path):
    path = Path(path).expanduser()
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    if not path.exists():
        fd=os.open(path,os.O_CREAT|os.O_WRONLY,0o600); os.close(fd)
    db=sqlite3.connect(path)
    db.row_factory=sqlite3.Row
    db.execute("""CREATE TABLE IF NOT EXISTS requests(
      id INTEGER PRIMARY KEY, broker TEXT NOT NULL, action TEXT NOT NULL,
      state TEXT NOT NULL, created TEXT NOT NULL, updated TEXT NOT NULL,
      followup TEXT, UNIQUE(broker, action))""")
    return db


def select_records(rows, region, kind):
    return [(b,a) for b in rows.values()
            if not region or region in b["regions"] or (region=="CA-US" and "US" in b["regions"])
            for a in b["actions"] if not kind or a["kind"]==kind]


def plan(db, broker, action):
    today=date.today().isoformat()
    with db:
        result=db.execute("INSERT OR IGNORE INTO requests(broker,action,state,created,updated) VALUES(?,?,?,?,?)",
                          (broker,action,"planned",today,today))
    return bool(result.rowcount)


def list_rows(db):
    return db.execute("SELECT * FROM requests ORDER BY id").fetchall()


def update(db, ident, state, followup, clear):
    if followup:
        followup=date.fromisoformat(followup).isoformat()
    if state=="submitted-by-user" and not followup and not clear:
        row=db.execute("SELECT followup FROM requests WHERE id=?",(ident,)).fetchone()
        if row and not row["followup"]:
            followup=(date.today()+timedelta(days=RECHECK_DAYS)).isoformat()
    with db:
        result=db.execute("""UPDATE requests SET state=?, updated=?,
            followup=CASE WHEN ? THEN NULL ELSE COALESCE(?,followup) END WHERE id=?""",
            (state,date.today().isoformat(),clear,followup,ident))
        if not result.rowcount:
            raise ValueError("Request ID not found")


def due_rows(db, as_of):
    """Only dates the user chose, or a reminder from a manually recorded submission."""
    active={"planned", "submitted-by-user", "verification-needed", "response-recorded", "provider-reported-complete", "user-rechecked"}
    return [r for r in list_rows(db) if r["state"] in active and
            r["followup"] and date.fromisoformat(r["followup"]) <= as_of]


class NoRedirect(HTTPRedirectHandler):
    """Do not follow a redirect to another privacy endpoint automatically."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def probe_link(url, timeout=6, opener=None):
    """Check a registry URL without user data, paths derived from profiles, or submissions."""
    req=Request(https(url),method="HEAD",headers={"User-Agent":"Erase-link-check/0.2"})
    opener=opener or build_opener(NoRedirect)
    try:
        with opener.open(req,timeout=timeout) as response:
            code=response.status
    except HTTPError as e:
        code=e.code
        e.close()
    except (OSError,URLError,ValueError):
        return ("unreachable",None)
    if 200<=code<300:
        return ("reachable",code)
    if code in (404,410):
        return ("missing",code)
    if 300<=code<400:
        return ("redirect-review",code)
    return ("manual-review",code)


def check_registry_links(entries, broker_id=None):
    if broker_id and broker_id not in entries:
        raise ValueError("Broker ID not found")
    selected=[b for b in entries.values() if not broker_id or broker_id==b["id"]]
    urls=list(dict.fromkeys(url for b in selected for url in (b["source"],*(a["url"] for a in b["actions"]))))
    with ThreadPoolExecutor(max_workers=4) as pool:
        outcomes=list(pool.map(probe_link,urls))
    for url,(state,code) in zip(urls,outcomes):
        print(f"{state} | {'HTTP '+str(code) if code else 'no HTTP response'} | {url}")
    print("Reachable means only the URL responded; it does not verify the form or a removal.")
    return int(any(state=="missing" for state,code in outcomes))


def report(db, entries, path):
    cells=[]
    for row in list_rows(db):
        record=entries.get(row["broker"],{})
        name=record.get("name",row["broker"])
        action=next((a for a in record.get("actions",[]) if a["kind"]==row["action"]),None)
        link=f' <a rel="noreferrer" href="{html.escape(action["url"],quote=True)}">Official route</a>' if action else ""
        fields=[str(row["id"]),name,row["action"],row["state"],row["followup"] or "—"]
        cells.append("<tr>"+"".join("<td>"+html.escape(x)+ (link if i==1 else "")+"</td>" for i,x in enumerate(fields))+"</tr>")
    page=("""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Erase tracker report</title><style>body{font:16px system-ui;margin:2rem auto;max-width:960px;padding:0 1rem}
table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:.7rem;border-bottom:1px solid #ccc}</style>
<h1>Erase tracker report</h1><p>Only statuses you recorded locally. Planned is not sent. A provider response is not independent proof of removal.</p>
<table><thead><tr><th>ID</th><th>Broker</th><th>Action</th><th>Status</th><th>Follow-up</th></tr></thead><tbody>"""
          +"".join(cells)+"</tbody></table></html>")
    with Path(path).open("x",encoding="utf-8") as f: f.write(page)


def draft(broker, action, jurisdiction):
    actions={
      "deletion":"Please delete the personal information you maintain about me, to the extent the applicable law provides and subject to lawful exceptions.",
      "sale-optout":"Please stop selling or sharing my personal information where applicable.",
      "listing":"Please suppress the public listing at the link below. I am the person listed.",
    }
    if action not in actions:
        raise ValueError("Use the regulator's official portal for this action")
    text=actions[action]
    if jurisdiction=="california" and action in {"deletion","sale-optout"}:
        text+=" I am a California resident and am making this request under the California Consumer Privacy Act, as applicable."
    elif jurisdiction=="gdpr" and action=="deletion":
        text+=" Where the GDPR applies and the conditions are met, I request erasure under Article 17."
    elif jurisdiction=="gdpr" and action=="sale-optout":
        text="Where the GDPR applies, I object to the processing of my personal data for direct marketing under Article 21(2)."
    link="\nPublic listing URL: [Matching listing URL]" if action=="listing" else ""
    return (f"To: {broker} privacy team\n\n{text}\n"
            "Please tell me how to complete any necessary verification through your official process. "
            "Please confirm the outcome and describe any information retained under an applicable exception.\n"
            f"{link}\nName: [Your name]\nContact: [Your preferred contact]\n")


def browser_export(db, path):
    items=[{"id":r["broker"],"kind":r["action"],"state":DB_TO_WEB.get(r["state"],"planned"),
            "added":r["created"],"followUp":r["followup"] or ""} for r in list_rows(db)]
    with Path(path).open("x",encoding="utf-8") as f:
        json.dump({"format":"erase/tracker-1","items":items},f,ensure_ascii=False,indent=2)
        f.write("\n")


def browser_import(db, path, entries):
    path=Path(path)
    if path.stat().st_size > 512000:
        raise ValueError("Maximum backup size is 512 KB")
    payload=json.loads(path.read_text(encoding="utf-8"))
    if isinstance(payload,dict) and payload.get("format")=="erase/tracker-2":
        raise ValueError("Backups with parallel request slots are browser-only. Open Erase in a browser to import this file; nothing was imported.")
    if not isinstance(payload,dict) or payload.get("format") not in {"erase/tracker-1","privacy-workbench/tracker-1"}:
        raise ValueError("Unrecognized backup format")
    rows=payload.get("items")
    if not isinstance(rows,list) or len(rows)>1000:
        raise ValueError("Invalid backup items")
    verified=[]
    for x in rows:
        if not isinstance(x,dict):
            raise ValueError("Invalid item")
        if "slot" in x:
            raise ValueError("Legacy backups cannot contain request slots; nothing was imported.")
        ident,kind,state=x.get("id"),x.get("kind"),x.get("state")
        if not all(isinstance(v,str) for v in (ident,kind,state)) or ident=="california-data-broker-registry" or kind=="privacy-guide" or ident not in entries or state not in WEB_TO_DB or kind not in {a["kind"] for a in entries[ident]["actions"]}:
            raise ValueError("Unsupported broker, action or state in backup")
        added=date.fromisoformat(x["added"]).isoformat()
        followup=date.fromisoformat(x["followUp"]).isoformat() if x.get("followUp") else None
        verified.append((ident,kind,WEB_TO_DB[state],added,date.today().isoformat(),followup))
    before=db.total_changes
    with db:
        db.executemany("INSERT OR IGNORE INTO requests (broker,action,state,created,updated,followup) VALUES (?,?,?,?,?,?)",verified)
    return db.total_changes-before


def serve(port):
    """Only serve named static assets on loopback; no directory listings or writes."""
    base=ROOT
    hosts={f"127.0.0.1:{port}",f"localhost:{port}"}
    content_types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",
                   ".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml"}
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.headers.get("Host") not in hosts:
                self.send_error(403);return
            requested=urlsplit(self.path).path.lstrip("/") or "index.html"
            candidate=base / requested
            if requested not in WEB_FILES or not candidate.is_file() or candidate.is_symlink():
                self.send_error(404);return
            data=candidate.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type",content_types[candidate.suffix])
            self.send_header("Content-Length",str(len(data)))
            self.send_header("X-Content-Type-Options","nosniff")
            self.send_header("Referrer-Policy","no-referrer")
            self.send_header("Cache-Control","no-store")
            self.end_headers()
            self.wfile.write(data)
        def log_message(self,*args): pass
    with ThreadingHTTPServer(("127.0.0.1",port),Handler) as server:
        print(f"Erase: http://127.0.0.1:{port}/",flush=True)
        server.serve_forever()


def main(argv=None):
    parser=argparse.ArgumentParser(prog="erase",description="Prepare and track privacy requests on this device. Never submits requests.")
    parser.add_argument("--db",type=Path,default=Path.home()/".erase"/"tracker.sqlite3")
    sub=parser.add_subparsers(dest="command",required=True)
    for name in ("list","run"):
        p=sub.add_parser(name,help="List official routes" if name=="list" else "Review and save a plan without sending")
        p.add_argument("--region",choices=sorted(REGIONS))
        p.add_argument("--kind",choices=sorted(KINDS))
        if name=="run":
            p.add_argument("--broker",help="Stable broker ID as printed by erase list")
            p.add_argument("--save",action="store_true",help="Save reviewed candidates as planned; this never submits anything")
    sub.add_parser("status",help="Show local tracker")
    p=sub.add_parser("draft",help="Print a draft with placeholders; nothing is sent")
    p.add_argument("broker");p.add_argument("kind",choices=sorted(KINDS))
    p.add_argument("--jurisdiction",choices=("general","california","gdpr"),default="general")
    for name,label in [("import","Merge explicit browser backup without overwriting"),("export","Create an explicit browser backup")]:
        p=sub.add_parser(name,help=label);p.add_argument("file")

    sub.add_parser("verify-registry",help="Validate local registry structure without contacting brokers")
    p=sub.add_parser("check-links",help="Explicitly probe public official URLs; sends no personal information")
    p.add_argument("--broker")
    p=sub.add_parser("recheck",help="List follow-ups due; never resubmits requests")
    p.add_argument("--on",help="Show follow-ups due through this ISO date; default today")
    p=sub.add_parser("update",help="Record a status that you observed yourself")
    p.add_argument("id",type=int);p.add_argument("state",choices=STATES)
    dates=p.add_mutually_exclusive_group()
    dates.add_argument("--followup",help="Follow-up date YYYY-MM-DD")
    dates.add_argument("--clear-followup",action="store_true")
    p=sub.add_parser("report",help="Create a standalone HTML report; never overwrites")
    p.add_argument("output")
    p=sub.add_parser("serve",help="Serve the local web UI on your own machine")
    p.add_argument("--port",type=int,default=8765,choices=range(1024,65536),metavar="PORT")
    args=parser.parse_args(argv)
    try:
        entries=registry()
        if args.command=="serve": serve(args.port);return 0
        if args.command=="draft":
            b=entries.get(args.broker)
            if not b or args.kind not in {a["kind"] for a in b["actions"]}:
                raise ValueError("This broker/action is not in the verified registry")
            if args.jurisdiction != "general":
                print("Use only if the applicable law covers your request. This template is not legal advice.",file=sys.stderr)
            print(draft(b["name"],args.kind,args.jurisdiction))
            return 0
        if args.command=="check-links": return check_registry_links(entries,args.broker)
        if args.command=="verify-registry":
            print(f"{len(entries)} entries validated locally; links were not contacted.");return 0
        if args.command in ("list","run"):
            if args.command=="run" and not args.region and not args.broker:
                parser.error("erase run requires --region or --broker to review relevant candidates")
            selected=select_records(entries,args.region,args.kind)
            if args.command=="run" and args.broker:
                selected=[(b,a) for b,a in selected if b["id"]==args.broker]
            for b,a in selected:
                print(f'{b["id"]} | {a["kind"]} | {a["url"]}')
            if not selected: print("No matching official routes.")
            if args.command=="run" and args.save and selected:
                with closing(connect(args.db)) as db:
                    n=sum(plan(db,b["id"],a["kind"]) for b,a in selected if b["id"]!="california-data-broker-registry" and a["kind"]!="privacy-guide")
                print(f"Saved {n} new planned entries; nothing sent.")
            elif args.command=="run":
                print("Review official routes; use --save to save the selected plan locally. Nothing sent.")
            return 0
        with closing(connect(args.db)) as db:
            if args.command=="status":
                for row in list_rows(db):
                    print(f'{row["id"]} | {row["broker"]} | {row["action"]} | {row["state"]} | follow-up: {row["followup"] or "—"}')
            elif args.command=="update": update(db,args.id,args.state,args.followup,args.clear_followup)
            elif args.command=="recheck":
                rows=due_rows(db,date.fromisoformat(args.on) if args.on else date.today())
                for row in rows: print(f'{row["id"]} | {row["broker"]} | {row["action"]} | due: {row["followup"]}')
                if not rows: print("No follow-ups due.")
                else: print("Review each current official portal; nothing was sent.")
            elif args.command=="report": report(db,entries,args.output);print(args.output)
            elif args.command=="export": browser_export(db,args.file);print(args.file)
            elif args.command=="import": print(f"Imported {browser_import(db,args.file,entries)} new entries; existing entries unchanged.")

        return 0
    except KeyboardInterrupt:
        return 130
    except (OSError,ValueError,KeyError,TypeError,sqlite3.Error) as e:
        print(f"Erase: {e}",file=sys.stderr);return 1


if __name__=="__main__":
    raise SystemExit(main())
