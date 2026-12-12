"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const C=require("./core.js");
const root=__dirname;
const raw=vm.runInNewContext(fs.readFileSync(path.join(root,"brokers.js"),"utf8")+"\nwindow.PRIVACY_BROKERS",{window:{}});
const rows=C.catalog(raw);
const drop=rows.find(r=>r.id==="california-drop");
const people=rows.find(r=>r.id==="peopleconnect");
const rec=(x={})=>({id:people.id,kind:"listing",state:"planned",added:"2026-12-08",followUp:"",...x});
test("all curated entries parse without losing actions",()=>{
  assert.equal(rows.length,raw.length);
  assert.ok(rows.length>=9);
  for(const r of raw)assert.equal(rows.find(row=>row.id===r.id).actions.length,r.actions.length);
});
test("directory filters by provider, region, category and requested action",()=>{
  assert.equal(C.filter(rows,"PEOPLE","","","listing")[0].id,people.id);
  assert.ok(C.filter(rows,"","US","marketing","deletion").length>=2);
  assert.equal(C.filter(rows,"","CA-US","registry","registry").length,2);
  assert.equal(C.filter(rows,"California","UK","","registry").length,0);
  assert.deepEqual(drop.regions,["CA-US"]);
});
test("rejects unsigned URL schemes, credentials, and malformed catalog rows",()=>{
  assert.equal(C.secureURL("javascript:alert(1)"),null);
  assert.equal(C.secureURL("https://example.com@example.net/"),null);
  assert.equal(C.secureURL("http://example.net"),null);
  assert.equal(C.secureURL("https://example.net:8443/"),null);
  assert.equal(C.secureURL("https://127.0.0.1/"),null);
  assert.equal(C.catalog([{...drop,verified:"2026-02-29"}]).length,0);
  assert.equal(C.catalog([{...drop,actions:[{...drop.actions[0],url:"javascript:alert(1)"}]}]).length,0);
});
test("validates exact calendar days",()=>{
  assert.ok(C.date("2024-02-29"));
  for(const v of [undefined,"no","2026-02-29","2026-02-31","2026-13-01","2026-1-01","1400-07-07"])assert.ok(!C.date(v),v);
});
test("tracker strips all identifiers and drops duplicates and registry-only lookup activity",()=>{
  const valid=rec({name:"PRIVATE",email:"PRIVATE"});
  const found=C.validateTracker({format:C.SCHEMA,items:[
    valid,valid,rec({state:"deleted"}),rec({followUp:"2027-02-30"}),rec({id:"california-data-broker-registry",kind:"registry"}),
    rec({id:"california-drop",kind:"registry"}),rec({id:"bad"})]},rows);
  assert.equal(found.items.length,2);
  assert.equal(found.skipped,5);
  assert.equal(found.items[0].name,undefined);
  assert.equal(found.items[0].email,undefined);
  assert.throws(()=>C.validateTracker({format:"anything",items:[]},rows));
});
test("follow-up dates are opt-in; closed records are excluded from due and export",()=>{
  const first=rec({followUp:"2027-01-31"});
  assert.equal(C.due(first,"2027-01-31"),true);
  assert.equal(C.due(first,"2027-01-30"),false);
  assert.equal(C.due({...first,state:"closed"},"2027-02-01"),false);
  const ics=C.toICS([first,rec({followUp:"2027-02-02",state:"closed"})],"ar",new Date("2026-12-08T10:00:00Z"));
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20270131"));
  assert.ok(!ics.includes("20270202"));
  assert.ok(!ics.includes(people.id));
  assert.ok(ics.includes("متابعة طلب خصوصية"));
  assert.ok(!ics.split("\r\n").some(x=>Buffer.byteLength(x)>75));
});
test("different request types produce different fill-in drafts; a registry has no draft",()=>{
  const d=C.draft("Broker","deletion","en");
  assert.match(d,/request deletion/);
  assert.match(C.draft("Broker","sale-optout","ar"),/بيع بياناتي/);
  assert.match(C.draft("Broker","listing","en"),/listing removal/);
  assert.equal(C.draft("Broker","registry","en"),"");
});
test("the application shell prohibits outbound connections and form submission",()=>{
  const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
  assert.match(html,/connect-src 'none'/);
  assert.match(html,/form-action 'none'/);
  assert.match(html,/name="referrer" content="no-referrer"/);
});

test("privacy guides, common Arabic aliases and GPC remain separate",()=>{
  const catalog=C.catalog(raw);
  assert.equal(C.gpcStatus(true),"gpcOn");
  assert.equal(C.gpcStatus(false),"gpcOff");
  assert.equal(C.gpcStatus(undefined),"gpcUnknown");
  assert.ok(C.filter(catalog,"أوبن إيه آي","","","").some(x=>x.id==="company-openai"));
  assert.ok(C.filter(catalog,"تروكولر","","caller-id","").some(x=>x.id==="caller-truecaller"));
  assert.equal(C.filter(catalog,"unknown-company-z928","","","").length,0);
  const test={id:"company-openai",kind:"privacy-guide",state:"planned",added:"2026-12-08",followUp:""};
  assert.equal(C.validateTracker({format:C.SCHEMA,items:[test]},catalog).items.length,0);
});

test("slot backups round trip without collapsing rows or exporting private labels",()=>{
  const a=rec({state:"submitted",followUp:"2001-01-01"});
  const b=rec({slot:"B",state:"verification",followUp:"2002-01-01",email:"not-persisted"});
  const c=rec({slot:"C",state:"closed",followUp:"2003-01-01"});
  const {items,skipped}=C.validateTracker({format:C.SLOT_SCHEMA,items:[a,b,c,b,rec({slot:"invalid"})]},rows);
  assert.equal(skipped,2);
  assert.deepEqual(items.map(x=>x.slot||"A"),["A","B","C"]);
  assert.equal(items[1].email,undefined);
  const copy=JSON.parse(JSON.stringify({format:C.SLOT_SCHEMA,items}));
  assert.deepEqual(C.validateTracker(copy,rows),{items,skipped:0});
  assert.deepEqual(C.validateTracker({format:C.SCHEMA,items:[a,b]},rows),{items:[a],skipped:1});
  assert.equal(items.filter(x=>C.due(x,"2002-06-01")).length,2);
  const ics=C.toICS(items,"en",new Date("2026-12-12T03:00Z"));
  assert.equal((ics.match(/BEGIN:VEVENT/g)||[]).length,2);
  assert.match(ics,/20010101/);assert.match(ics,/20020101/);assert.doesNotMatch(ics,/20030101|slot|not-persisted|PeopleConnect/i);
});
