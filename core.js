(function (root) {
  "use strict";
  const KINDS = Object.freeze(["deletion", "sale-optout", "listing", "registry", "privacy-guide"]);
  const STATES = Object.freeze(["planned", "submitted", "verification", "response", "closed"]);
  const ID = /^[a-z0-9][a-z0-9-]{0,59}$/;
  const KEY = "erase-web-tracker-v1";
  const SCHEMA = "erase/tracker-1";
  const SLOT_SCHEMA = "erase/tracker-2";
  const SLOT_KEY = "erase-web-tracker-v2";
  const SLOTS = Object.freeze(["A","B","C"]);
  const date = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= "1900-01-01" && d <= "9999-12-31" && new Date(d + "T00:00:00Z").toJSON()?.slice(0, 10) === d;
  const text = (x) => typeof x === "string" ? x.trim().slice(0, 2000) : "";
  const notes = (x) => typeof x === "string" ? { en: text(x), ar: "" } : { en: text(x?.en), ar: text(x?.ar) };
  const ids = (x) => (Array.isArray(x) ? x : []).filter((v) => typeof v === "string" && /^[A-Z][A-Z-]{1,14}$/.test(v));
  function secureURL(value) {
    try {
      const u = new URL(value);
      if (u.protocol === "https:" && !u.username && !u.password && !u.port && u.hostname.includes(".") && !u.hostname.endsWith(".localhost") && !/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)) return u.href;
    } catch {}
    return null;
  }
  function catalog(input) {
    if (!Array.isArray(input)) return [];
    const result = new Map();
    for (const row of input) {
      if (!row || !ID.test(row.id ?? "") || !text(row.name) || !date(row.verified) || !secureURL(row.source) || !Array.isArray(row.actions)) continue;
      const actions = new Map();
      for (const a of row.actions) {
        if (!a || !KINDS.includes(a.kind) || !secureURL(a.url) || !["form", "portal", "instructions"].includes(a.method)) continue;
        if (!actions.has(a.kind)) actions.set(a.kind, {kind:a.kind, url:secureURL(a.url), method:a.method, notes:notes(a.notes)});
      }
      if (actions.size && !result.has(row.id)) result.set(row.id, {id:row.id, name:text(row.name).slice(0,120), aliases:Array.isArray(row.aliases)?row.aliases.slice(0,25).map(x=>text(x).slice(0,80)).filter(Boolean):[], category:ID.test(row.category ?? "") ? row.category : "other", regions:[...new Set(ids(row.regions))], verified:row.verified, source:secureURL(row.source), notes:notes(row.notes), actions:[...actions.values()]});
    }
    return [...result.values()].sort((a,b)=>a.name.localeCompare(b.name,"en"));
  }
  const key = (id,goal,slot="A") => id + ":" + goal + ":" + slot;
  const find = (all,id,goal) => all.find(x=>x.id===id)?.actions.find(x=>x.kind===goal);
  function validateTracker(raw, all) {
    if (!raw || ![SCHEMA,SLOT_SCHEMA,"privacy-workbench/tracker-1"].includes(raw.format) || !Array.isArray(raw.items) || raw.items.length>1000) throw new Error("Invalid tracker format");
    const out = new Map();
    let skipped = 0;
    for (const x of raw.items) {
      const slot=x?.slot===undefined?"A":x.slot;
      if (!SLOTS.includes(slot) || (raw.format!==SLOT_SCHEMA&&x?.slot!==undefined) || !x || typeof x.id!=="string" || typeof x.kind!=="string" || !find(all,x.id,x.kind) || x.kind==="privacy-guide" ||
          (x.kind==="registry" && find(all,x.id,x.kind).method==="instructions") ||
          !STATES.includes(x.state) || !date(x.added) || !(x.followUp==="" || date(x.followUp)) || out.has(key(x.id,x.kind,slot))) {
        skipped++;
        continue;
      }
      const item={id:x.id,kind:x.kind,state:x.state,added:x.added,followUp:x.followUp};
      if(slot!=="A")item.slot=slot;
      out.set(key(x.id,x.kind,slot),item);
    }
    return {items:[...out.values()],skipped};
  }
  function today() {
    const d=new Date();
    return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
  }
  const due = (x,on=today()) => x.state!=="closed" && date(x.followUp) && x.followUp<=on;
  const dateKey = (v) => v.replaceAll("-","");
  function escapeICS(value) { return String(value).replaceAll("\\","\\\\").replace(/\r\n|\r|\n/g,"\\n").replaceAll(";","\\;").replaceAll(",","\\,"); }
  function wrapICS(line) {
    let lines=[], buf="", bytes=0;
    for(const cp of line){
      const length=new TextEncoder().encode(cp).length;
      if(bytes+length>75){lines.push(buf);buf=" ";bytes=1;}
      buf+=cp;bytes+=length;
    }
    return [...lines,buf].join("\r\n");
  }
  function toICS(items,language,now=new Date()) {
    const marker=now.toISOString().replaceAll("-","").replaceAll(":","").slice(0,15)+"Z";
    const ar=language==="ar", events=items.filter(x=>date(x.followUp)&&x.state!=="closed");
    const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Erase//Private Follow-up Calendar//EN","CALSCALE:GREGORIAN"];
    for(const [i,x] of events.entries()){
      lines.push("BEGIN:VEVENT","UID:"+marker+"-"+i+"-reminder@erase.invalid","DTSTAMP:"+marker,
        "DTSTART;VALUE=DATE:"+dateKey(x.followUp),
        "SUMMARY:"+escapeICS(ar?"متابعة طلب خصوصية":"Review a privacy request"),
        "DESCRIPTION:"+escapeICS(ar?"افتح سجل الخصوصية المحلي لمعرفة التفاصيل.":"Open your local privacy tracker for details."),"END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    return lines.map(wrapICS).join("\r\n")+"\r\n";
  }
  const GOALS={
    en:{
      deletion:"Please tell me how I can request deletion of personal information associated with me, and delete information that qualifies under the applicable rules.",
      "sale-optout":"I want to opt out of the sale or sharing of personal information associated with me, to the extent applicable.",
      listing:"Please tell me how to suppress the public listing that matches me. This is a listing removal request, not a request to close an account."
    },
    ar:{
      deletion:"أرجو توضيح طريقة طلب حذف بياناتي الشخصية وحذف البيانات التي ينطبق عليها الطلب وفق القواعد المعمول بها.",
      "sale-optout":"أرغب في إلغاء الاشتراك في بيع بياناتي الشخصية أو مشاركتها، بالقدر الذي ينطبق على حالتي.",
      listing:"أرجو توضيح طريقة إخفاء الإدراج العام المطابق لي. هذا طلب إزالة إدراج وليس طلب إغلاق حساب."
    }
  };
  function draft(name,goal,language) {
    const ar=language==="ar", goalText=GOALS[ar?"ar":"en"][goal];
    if(!goalText)return "";
    return ar?
      "إلى فريق الخصوصية في "+name+"،\n\n"+goalText+"\n\nيرجى توضيح الحد الأدنى من المعلومات المطلوبة للتحقق والخطوة التالية الآمنة. سأشارك فقط المعلومات المطلوبة عبر قناتكم الرسمية.\n\nشكرًا،\n[الاسم عند الحاجة]":
      "Hello "+name+" privacy team,\n\n"+goalText+"\n\nPlease tell me what minimum information you need to verify my request and the next secure step. I will provide only the required information through your official channel.\n\nThank you,\n[Name only if required]";
  }
  const normalizeName = v => text(v).normalize("NFKC").toLocaleLowerCase().replace(/[أإآٱ]/g,"ا").replace(/[ـ\u064b-\u065f]/g,"").replace(/[ىی]/g,"ي").replace(/[^\p{L}\p{N}]+/gu,"");
  function filter(rows,query,region,category,kind){
    const q=normalizeName(query);
    return rows.filter((r)=>{
      const candidates=[r.name,...(r.aliases||[])].map(normalizeName);
      const matches=!q||candidates.some(v=>q.length===1?v===q:v.includes(q));
      return matches&&(!region||r.regions.includes(region))&&(!category||r.category===category)&&(!kind||r.actions.some(a=>a.kind===kind));
    });
  }
  const gpcStatus = value => value===true?"gpcOn":value===false?"gpcOff":"gpcUnknown";
  const api=Object.freeze({gpcStatus,KINDS,STATES,KEY,SCHEMA,SLOT_KEY,SLOT_SCHEMA,SLOTS,date,secureURL,catalog,key,find,validateTracker,today,due,toICS,draft,filter});
  if(typeof module!=="undefined")module.exports=api;else root.PrivacyCore=api;
})(globalThis);
