// Optional DOM smoke test: install jsdom in tests/ first (see README).
const {JSDOM,VirtualConsole}=require("jsdom");
const {test}=require("node:test");
const {readFile}=require("node:fs/promises");
const assert=require("node:assert/strict");
const {join}=require("node:path");
const root=__dirname;
async function boot(saved, slotSaved){
  const html=await readFile(join(root,"index.html"),"utf8");
  const errors=[];
  const virtualConsole=new VirtualConsole();
  virtualConsole.on("jsdomError",e=>errors.push(e));
  const dom=new JSDOM(html,{url:"https://example.test/erase/",runScripts:"outside-only",virtualConsole});
  const {window:w}=dom;
  w.confirm=()=>true;
  // jsdom does not consistently model the browser's dialog top layer.
  const dialog=w.document.getElementById("request-dialog");
  dialog.showModal=()=>dialog.setAttribute("open","");
  dialog.close=()=>dialog.removeAttribute("open");
  w.TextEncoder=TextEncoder;
  w.URL.createObjectURL=()=> "blob:https://example.test/synthetic-blob";
  w.URL.revokeObjectURL=()=>{};
  if(saved)w.localStorage.setItem("erase-web-tracker-v1",saved);
  if(slotSaved)w.localStorage.setItem("erase-web-tracker-v2",slotSaved);
  for(const script of w.document.querySelectorAll('script[src]')){
    const name=script.getAttribute("src").split("?")[0];
    w.eval(await readFile(join(root,name),"utf8"));
  }
  return {w,dom,errors};
}
const change=(w,node,value)=>{node.value=value;node.dispatchEvent(new w.Event("change",{bubbles:true}));};
test("review gate, source handoff, tracker, persistence and language at the HTML entry point",async()=>{
  const {w,dom,errors}=await boot();
  const by=id=>w.document.getElementById(id);
  try{
    assert.ok(by("cards").querySelectorAll(".card").length>=9);
    const q=by("query");q.value="PeopleConnect";q.dispatchEvent(new w.Event("input",{bubbles:true}));
    assert.equal(by("cards").querySelectorAll(".card").length,1);
    by("cards").querySelector(".actions button").click();
    assert.equal(by("request-dialog").open,true);
    assert.equal(by("open-portal").getAttribute("href"),null);
    assert.equal(by("track-action").disabled,true);
    assert.match(by("draft-text").value,/listing removal/);
    by("review-consent").click();
    assert.equal(by("open-portal").href,"https://suppression.peopleconnect.us/");
    assert.equal(by("open-portal").rel,"noopener noreferrer");
    by("track-action").click();
    assert.equal(by("tracked").textContent,"1");
    assert.match(by("dialog-message").textContent,/does not mean/);
    by("close-dialog").click();
    assert.equal(by("request-dialog").open,false);
    by("tab-tracker").click();
    const item=by("tracker-list").querySelector(".track");
    change(w,item.querySelector("select"),"submitted");
    change(w,item.querySelector("input"),"2000-01-01");
    assert.equal(by("pending").textContent,"1");
    assert.equal(by("due").textContent,"1");
    const saved=w.localStorage.getItem("erase-web-tracker-v1");
    assert.deepEqual(Object.keys(JSON.parse(saved).items[0]).sort(),["added","followUp","id","kind","state"]);
    const second=await boot(saved);
    assert.equal(second.w.document.getElementById("tracked").textContent,"1");
    second.dom.window.close();
    by("language").click();
    assert.equal(w.document.documentElement.dir,"rtl");
    assert.equal(w.document.documentElement.lang,"ar");
    assert.match(by("tracker-title").textContent,/سجل المتابعة/);
    by("clear").click();
    assert.equal(JSON.parse(w.localStorage.getItem("erase-web-tracker-v1")).items.length,0);
    assert.equal(errors.length,0);
  }finally{dom.window.close();}
});
test("lookup-only state registry never becomes a request; DROP can be tracked",async()=>{
  const {w,dom}=await boot();
  const by=id=>w.document.getElementById(id);
  try{
    const card=(s)=>[...by("cards").querySelectorAll(".card")].find(el=>el.querySelector("h3").textContent.includes(s));
    card("Data Broker Registry").querySelector(".actions button").click();
    assert.ok(by("track-action").hidden);
    assert.ok(by("draft-panel").hidden);
    by("review-consent").click();
    assert.ok(by("track-action").disabled);
    by("close-dialog").click();
    card("California DROP").querySelector(".actions button").click();
    by("review-consent").click();
    assert.ok(!by("track-action").hidden&&!by("track-action").disabled);
  }finally{dom.window.close();}
});

test("data access handoffs carry no input; catalog distinguishes absent providers from hidden ones",async()=>{
  const {w,dom,errors}=await boot();
  const by=id=>w.document.getElementById(id);
  try{
    const start=w.document.querySelector(".review-start");
    assert.equal(start.querySelectorAll("input,form").length,0);
    assert.deepEqual([...start.querySelectorAll("a")].map(a=>[a.hostname,a.search,a.rel]),[
      ["www.zoominfo.com","","noopener noreferrer"],["privacy.peopledatalabs.com","","noopener noreferrer"]]);
    const query=s=>{by("query").value=s;by("query").dispatchEvent(new w.Event("input",{bubbles:true}));};
    query("Epsilon");
    assert.equal(by("cards").querySelectorAll(".card").length,1);
    change(w,by("category"),"caller-id");
    assert.match(by("cards").textContent,/filters hide/);
    by("cards").querySelector("button").click();
    assert.equal(by("cards").querySelectorAll(".card").length,1);
    query("No Such Provider Example");
    assert.equal(by("cards").querySelectorAll(".card").length,0);
    assert.ok([...by("cards").querySelectorAll("a")].every(a=>!a.search));
    assert.match(by("cards").textContent,/never post personal data/);
    by("language").click();
    assert.match(start.textContent,/افحص ظهورك/);
    assert.match(by("cards").textContent,/الاقتراحات علنية/);
    assert.equal(errors.length,0);
  }finally{dom.window.close();}
});

test("UAE privacy guides appear in the UAE filter and do not claim deletion",async()=>{
  const {w,dom,errors}=await boot();
  const by=id=>w.document.getElementById(id);
  try{
    change(w,by("region"),"AE");
    const cards=[...by("cards").querySelectorAll(".card")];
    assert.equal(cards.length,7);
    assert.ok(cards.some(c=>c.querySelector("h3").textContent==="Careem UAE"));
    assert.ok(cards.every(c=>c.querySelector(".actions a").rel==="noopener noreferrer"&&!c.querySelector(".actions button")));
    by("language").click();
    assert.match(by("region").selectedOptions[0].textContent,/الإمارات/);
    assert.equal(errors.length,0);
  }finally{dom.window.close();}
});

test("due view prioritizes older active dates and omits closed or future actions",async()=>{
  const saved=JSON.stringify({format:"erase/tracker-1",items:[
    {id:"epsilon",kind:"sale-optout",state:"submitted",added:"2000-01-01",followUp:"2001-01-01"},
    {id:"peopleconnect",kind:"listing",state:"verification",added:"2000-01-01",followUp:"2000-02-01"},
    {id:"apollo",kind:"deletion",state:"submitted",added:"2000-01-01",followUp:"2100-01-01"},
    {id:"people-data-labs",kind:"sale-optout",state:"closed",added:"2000-01-01",followUp:"2000-01-01"}
  ]});
  const {w,dom,errors}=await boot(saved);
  const by=id=>w.document.getElementById(id);
  const shown=()=>[...by("tracker-list").querySelectorAll(".track h3")].map(x=>x.textContent);
  try{
    assert.equal(by("tracked").textContent,"4");
    by("tab-tracker").click();
    assert.match(shown()[0],/PeopleConnect/);
    by("due-only").click();
    assert.equal(by("due-only").getAttribute("aria-pressed"),"true");
    assert.equal(shown().length,2);
    change(w,by("tracker-list").querySelector("input"),"2100-01-01");
    assert.deepEqual(shown(),["Epsilon"]);
    change(w,by("status-filter"),"closed");
    assert.match(by("tracker-list").textContent,/No follow-ups are due/);
    by("language").click();
    assert.match(by("due-only").textContent,/المستحق/);
    assert.equal(errors.length,0);
  }finally{dom.window.close();}
});

test("new US broker routes are discoverable and direct users to documented destinations",async()=>{
  const {w,dom,errors}=await boot();
  const by=id=>w.document.getElementById(id);
  try{
    change(w,by("region"),"US");
    for(const [name,actionIndex,url,count] of [
      ["Collective Data Solutions",0,"https://www.collectivedata.io/opt-out-do-not-sell-request-process/",1],
      ["Inmar Brand Solutions",0,"https://inmar.bigidprivacy.cloud/consumer/",2],
      ["Throtle",0,"https://www.throtle.io/privacy",2],
    ]){
      const q=by("query");
      q.value=name;
      q.dispatchEvent(new w.Event("input",{bubbles:true}));
      const cards=by("cards").querySelectorAll(".card");
      assert.equal(cards.length,1);
      const actions=cards[0].querySelectorAll(".actions button");
      assert.equal(actions.length,count);
      actions[actionIndex].click();
      assert.equal(by("open-portal").getAttribute("href"),null);
      by("review-consent").click();
      assert.equal(by("open-portal").href,url);
      by("close-dialog").click();
    }
    assert.equal(by("tracked").textContent,"0");
    assert.equal(errors.length,0);
  }finally{dom.window.close();}
});

test("creates independent anonymous slots without replacing old local records",async()=>{
  const old={id:"caller-callapp",kind:"listing",state:"submitted",added:"2000-01-01",followUp:"2003-01-01"};
  const {w,dom,errors}=await boot(JSON.stringify({format:"erase/tracker-1",items:[old]}));
  const by=id=>w.document.getElementById(id);
  const select=by("request-slot");
  try{
    const query=by("query");query.value="CallApp";query.dispatchEvent(new w.Event("input",{bubbles:true}));
    by("cards").querySelector(".actions button").click();
    by("review-consent").click();
    assert.equal(by("track-action").disabled,true);
    for(const slot of ["B","C"]){
      change(w,select,slot);assert.equal(by("track-action").disabled,false);
      by("track-action").click();assert.equal(by("track-action").disabled,true);
    }
    by("close-dialog").click();by("tab-tracker").click();
    const card=label=>[...by("tracker-list").querySelectorAll(".track")].find(n=>n.querySelector("p").textContent.endsWith(label));
    change(w,card("Request B").querySelector("input"),"2001-01-01");
    change(w,card("Request B").querySelector("select"),"verification");
    change(w,card("Request C").querySelector("input"),"9999-01-01");
    by("due-only").click();
    assert.deepEqual([...by("tracker-list").querySelectorAll(".track p")].map(x=>x.textContent.split(" · ")[1]),["Request B","Request A"]);
    change(w,card("Request B").querySelector("select"),"closed");
    assert.equal(by("tracker-list").querySelectorAll(".track").length,1);
    const backup=w.localStorage.getItem("erase-web-tracker-v2");
    assert.equal(w.localStorage.getItem("erase-web-tracker-v1"),null);
    assert.deepEqual(JSON.parse(backup).items.map(x=>[x.slot||"A",x.state,x.followUp]),[["A","submitted","2003-01-01"],["B","closed","2001-01-01"],["C","planned","9999-01-01"]]);
    const restarted=await boot(JSON.stringify({format:"erase/tracker-1",items:[old]}),backup);
    assert.equal(restarted.w.document.getElementById("tracked").textContent,"3");
    restarted.dom.window.close();
    const importFile=by("import-file");
    Object.defineProperty(importFile,"files",{value:[{size:backup.length,text:async()=>backup}]});
    importFile.dispatchEvent(new w.Event("change",{bubbles:true}));
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(by("storage-message").textContent,/0.*3/);
    assert.equal(by("tracked").textContent,"3");
    by("language").click();
    assert.equal(w.document.documentElement.dir,"rtl");
    assert.equal(select.options[1].textContent,"الطلب ب");
    assert.ok(card("الطلب أ"));
    by("clear").click();
    assert.equal(JSON.parse(w.localStorage.getItem("erase-web-tracker-v2")).items.length,0);
    assert.equal(w.localStorage.getItem("erase-web-tracker-v1"),null);
    assert.equal(errors.length,0);
  }finally{dom.window.close();}
});
