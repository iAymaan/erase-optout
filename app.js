(function () {
  "use strict";
  const C = globalThis.PrivacyCore;
  const L = {
    en:{
      trackingTitle:"Limit tracking", trackingIntro:"Check the browser’s Global Privacy Control signal and use your browser’s own tracking settings.", gpcOn:"GPC signal detected in this browser.", gpcOff:"This browser reports that GPC is not enabled.", gpcUnknown:"This browser does not expose its GPC status here.", gpcLimit:"GPC signals a preference about sale or sharing of personal data where applicable. It does not block trackers. Erase reads the signal on this page only and cannot change your browser settings.", guideFirefox:"Firefox: Global Privacy Control",guideSafari:"Safari: prevent cross-site tracking (Mac)",guideChrome:"Chrome: manage third-party cookies",
      skip:"Skip to main content", name:"Erase", tagline:"LOCAL-FIRST · OPEN SOURCE",
      headline:"Take your data off the list.", intro:"Find an official privacy portal, prepare your request, and keep track of what happened. You use the provider’s official website.",
      private:"No account or personal details collected",official:"Verified links only",manual:"Nothing is sent automatically",
      demo:"Browser demo: no live request sending. Do not enter personal information or use real records to test it.",tracked:"Tracked actions",pending:"Submitted / verifying",due:"Follow-ups due",catalog:"Privacy directory",tracker:"My tracker",
      catalogIntro:"Search this verified directory of tech services, caller ID apps and data brokers. It does not search the internet or find personal records.",
      checkTitle:"Check where you might appear",checkIntro:"Start with official data-access options. Erase does not look up your identity or tell you where you appear.",zoomAccess:"Ask for a copy of data held about you. ZoomInfo verifies your identity. On its privacy page, choose the access option, not removal.",pdlAccess:"Open the Privacy Center and review its data-access request and eligibility. Access and opting out are separate.",officialOptions:"Open official privacy options",checkLimit:"No identity details are entered or sent here. Review the provider’s requirements before you share anything. A lack of results is not proof that no data exists.",
      searchScope:"Search this directory only. Enter a company name, not your name, email or phone.",hiddenByFilters:"That company is in the directory, but your filters hide it.",suggest:"Suggest a company on GitHub",suggestHint:"Share only the company name or its official privacy link. GitHub issues are public; never post personal data.",
      search:"Search by name",searchPlaceholder:"e.g. OpenAI, Facebook, Apple",region:"Region",category:"Category",goal:"Goal",any:"All",filterStatus:"Filter status",
      trackerIntro:"Your labels and follow-up dates are saved in this browser only. A submission or reply is not proof that your information was deleted.",
      dueOnly:"Due only", noDue:"No follow-ups are due with these filters.",calendar:"Export calendar",export:"Export tracker",import:"Import tracker",clear:"Clear tracker",know:"Know what you’re asking for",
      deletion:"Data deletion","sale-optout":"Sale / sharing opt-out",listing:"Listing removal",registry:"Centralized request portal","privacy-guide":"Open privacy options","tech-company":"Tech company / service","caller-id":"Caller ID app",
      deletionExplain:"Asks a company to delete qualifying data it holds. Exceptions may apply.",
      saleExplain:"Asks a company to stop selling or sharing qualifying data. It does not erase existing records.",
      listingExplain:"Can hide a public result. It does not necessarily delete source records or affect other sites.",
      footer:"Independent project. Not a broker, a filing service, or legal advice. Availability and requirements can change.",
      review:"REVIEW YOUR NEXT STEP",close:"Close",
      handoffCaution:"Check whom the portal accepts and what it needs. Share only the minimum required information on the official site. Do not upload identity documents here.",
      destination:"Official destination",reviewConsent:"I reviewed the recipient and goal. I will decide what to enter and submit on the official site.",
      openPortal:"Open official portal",addTracker:"Add to tracker",draft:"Optional request draft",
      draftIntro:"A starting point only. Replace the brackets yourself and use the broker’s required form when applicable. This app never transmits the draft.",
      draftLanguage:"Draft language",copy:"Copy draft",copied:"Draft copied.",copyManual:"Select the text and copy it manually.",
      source:"Official instructions",checked:"Link checked",nothing:"No match in this directory. Try another spelling or clear the filters. For U.S. data brokers, you can also check the official California directory.",clearFilters:"Clear filters",officialRegistry:"California data broker directory",techHeading:"Tech companies and services",callerHeading:"Caller ID and phone directories",brokerHeading:"Data brokers and official registries",missing:"The directory couldn’t be loaded. No unverified links are shown.",
      items:"matching sources",planned:"Planned",submitted:"Submitted",verification:"Waiting for verification",response:"Reply received",closed:"Closed by me",
      trackedMessage:"Added as planned. Opening a portal does not mean you submitted a request.",already:"This slot is already in your tracker.",slotLabel:"Local request slot (optional)",slotA:"Request A",slotB:"Request B",slotC:"Request C",
      trackNone:"No actions in this view. Pick an action in the directory and add it to your tracker.",action:"Status",follow:"Follow-up date",past:"Follow-up due",
      remove:"Remove",confirmRemove:"Remove this action from your tracker?",confirmClear:"Clear all tracked actions from this browser?",
      confirmImport:"Merge valid records from this file? Existing records will not be overwritten.",imported:"Imported",ignored:"skipped or already present",
      importError:"This was not a valid tracker file for this directory.",storageError:"This browser blocked local storage. Changes stay in memory until you reload. Export to keep them.",
      exportTip:"Calendar events do not include broker names. Your calendar provider may still receive the dates if it syncs.",
      noCalendar:"No active follow-up dates to export.",knownRegion:"Region labels summarize whom the workflow is meant for, not your legal eligibility.",
      "people-search":"People search",marketing:"Marketing / data",risk:"Risk / identity",other:"Other",form:"Official form",portal:"Official portal",instructions:"Official instructions",
      US:"United States","CA-US":"California (US)",EU:"European Union",UK:"United Kingdom",GLOBAL:"Location varies",CA:"Canada",CH:"Switzerland",AE:"United Arab Emirates",
    },
    ar:{
      trackingTitle:"تقليل التتبع", trackingIntro:"تحقّق من إشارة الخصوصية GPC في متصفحك، واستخدم أدوات المتصفح نفسه لتقليل التتبع.",gpcOn:"إشارة GPC ظاهرة في هذا المتصفح.",gpcOff:"المتصفح يفيد بأن إشارة GPC غير مفعّلة.",gpcUnknown:"هذا المتصفح لا يعرض حالة GPC لهذه الصفحة.",gpcLimit:"إشارة GPC تعبّر عن تفضيلك بشأن بيع بياناتك أو مشاركتها حيث ينطبق ذلك. الإشارة لا تحظر المتتبعات، وErase يفحصها في هذه الصفحة فقط ولا يغيّر إعدادات متصفحك.",guideFirefox:"Firefox: تفعيل إشارة الخصوصية",guideSafari:"Safari: منع التتبع عبر المواقع على Mac",guideChrome:"Chrome: إدارة ملفات تعريف الارتباط للطرف الثالث",
      skip:"انتقل إلى المحتوى",name:"Erase | خصوصيتي",tagline:"محليّ أولًا · مفتوح المصدر",
      headline:"خد خطوة لاستعادة خصوصيتك.",intro:"اعثر على بوابة الخصوصية الرسمية، جهّز طلبك وتابع نتيجته. أنت من يرسل الطلب مباشرةً إلى الجهة.",
      private:"لا حساب ولا جمع لبياناتك الشخصية",official:"روابط متحقّق منها",manual:"لا إرسال تلقائي",
      demo:"نسخة المتصفح للتجربة: لا ترسل أي طلب. لا تدخل معلومات شخصية أو تستخدم سجلات حقيقية للاختبار.",tracked:"إجراءات مسجّلة",pending:"أُرسل أو قيد التحقق",due:"متابعات مستحقة",catalog:"دليل الجهات",tracker:"سجل المتابعة",
      catalogIntro:"ابحث في دليل شركات التقنية وتطبيقات كشف المتصل ووسطاء البيانات. البحث هنا لا يشمل الإنترنت ولا يبحث عن أي سجلات شخصية.",
      checkTitle:"افحص ظهورك",checkIntro:"ابدأ من الخيارات الرسمية للاطّلاع على بياناتك. Erase لا يبحث عن هويتك ولا يحدد أين تظهر بياناتك.",zoomAccess:"اطلب نسخة من بياناتك لدى ZoomInfo بعد التحقق من هويتك. اختر الاطّلاع على البيانات في صفحة الخصوصية، وليس الإزالة.",pdlAccess:"افتح مركز الخصوصية وراجع شروط طلب الاطّلاع على بياناتك. الاطّلاع ووقف بيع البيانات طلبان مختلفان.",officialOptions:"افتح خيارات الخصوصية الرسمية",checkLimit:"لا تُدخل أي بيانات شخصية هنا ولا تُرسل الأداة أي بيانات عنك. راجع ما تطلبه الجهة قبل مشاركة أي معلومات. عدم ظهور نتيجة لا يثبت عدم وجود بيانات.",
      searchScope:"البحث داخل هذا الدليل فقط. اكتب اسم الشركة، وليس اسمك أو بريدك أو رقم هاتفك.",hiddenByFilters:"الشركة موجودة في الدليل، لكن الفلاتر الحالية تخفيها.",suggest:"اقترح إضافة شركة على GitHub",suggestHint:"اكتب اسم الشركة أو رابط الخصوصية الرسمي فقط. الاقتراحات علنية؛ لا تكتب أي بيانات شخصية.",
      search:"ابحث بالاسم",searchPlaceholder:"مثال: أوبن إيه آي، فيسبوك، آبل",region:"المنطقة",category:"الفئة",goal:"نوع الطلب",any:"الكل",filterStatus:"فرز حسب الحالة",
      trackerIntro:"يُحفظ ما تسجّله من حالات ومواعيد في هذا المتصفح فقط. إرسال الطلب أو تلقّي الرد لا يثبت حذف بياناتك.",
      dueOnly:"المستحق فقط",noDue:"لا توجد متابعات مستحقة بهذه الفلاتر.",calendar:"تصدير إلى التقويم",export:"تصدير السجل",import:"استيراد سجل",clear:"مسح السجل",know:"الفرق بين أنواع الطلبات",
      deletion:"حذف البيانات","sale-optout":"إيقاف البيع أو المشاركة",listing:"إزالة إدراج عام",registry:"بوابة طلب موحّدة","privacy-guide":"افتح خيارات الخصوصية","tech-company":"شركة أو خدمة تقنية","caller-id":"تطبيق كشف المتصل",
      deletionExplain:"تطلب حذف البيانات التي تنطبق عليها الشروط. قد تُستثنى بعض البيانات.",
      saleExplain:"تطلب وقف بيع بيانات معيّنة أو مشاركتها. لا يحذف هذا الطلب السجلات الموجودة.",
      listingExplain:"قد يُخفي نتيجة عامة، لكنه لا يحذف بالضرورة السجلات الأصلية أو يغيّر ما في المواقع الأخرى.",
      footer:"مشروع مستقل، وليس وسيط بيانات أو خدمة تقديم طلبات أو استشارة قانونية. قد تتغير الشروط ومدى إتاحة الخدمات.",
      review:"راجع الخطوة التالية",close:"إغلاق",
      handoffCaution:"راجع من يحق له استخدام البوابة والمعلومات المطلوبة. شارك الحد الأدنى اللازم على الموقع الرسمي فقط، ولا ترفع مستندات هوية هنا.",
      destination:"الوجهة الرسمية",reviewConsent:"راجعت الجهة ونوع الطلب. سأختار بنفسي ما أدخله وأرسله على الموقع الرسمي.",
      openPortal:"افتح البوابة الرسمية",addTracker:"أضف إلى السجل",draft:"مسودة طلب اختيارية",
      draftIntro:"نقطة بداية فقط. استبدل ما بين الأقواس بنفسك، واستخدم نموذج الجهة إذا كان مطلوبًا. هذه الأداة لا ترسل المسودة.",
      draftLanguage:"لغة المسودة",copy:"نسخ المسودة",copied:"تم نسخ المسودة.",copyManual:"حدّد النص وانسخه يدويًا.",
      source:"التعليمات الرسمية",checked:"آخر تحقق من الرابط",nothing:"لا توجد نتيجة في الدليل. جرّب كتابة الاسم بطريقة أخرى أو امسح الفلاتر. لوسطاء البيانات في الولايات المتحدة، جرّب سجل كاليفورنيا الرسمي.",clearFilters:"مسح الفلاتر",officialRegistry:"سجل وسطاء البيانات في كاليفورنيا",techHeading:"شركات التقنية وخدماتها",callerHeading:"كشف هوية المتصل ودلائل الأرقام",brokerHeading:"وسطاء البيانات والسجلات الرسمية",missing:"لم يُحمّل الدليل. لن نعرض روابط غير متحقّق منها.",
      items:"جهة مطابقة",planned:"مخطَّط له",submitted:"أرسلته",verification:"بانتظار التحقق",response:"وصلني رد",closed:"أغلقته بنفسي",
      trackedMessage:"أُضيف بصفته مخطّطًا له. فتح البوابة لا يعني إرسال الطلب.",already:"هذا الطلب موجود بالفعل في السجل.",slotLabel:"خانة الطلب في السجل (اختيارية)",slotA:"الطلب أ",slotB:"الطلب ب",slotC:"الطلب ج",
      trackNone:"لا توجد إجراءات في هذا العرض. اختر إجراءً من الدليل وأضفه إلى سجلك.",action:"الحالة",follow:"موعد المتابعة",past:"متابعة مستحقة",
      remove:"حذف",confirmRemove:"تحذف هذا الإجراء من السجل؟",confirmClear:"تمسح كل الإجراءات من سجل هذا المتصفح؟",
      confirmImport:"تدمج السجلات الصالحة من هذا الملف؟ لن تُستبدل السجلات الموجودة.",imported:"تم استيراد",ignored:"تُخطّي أو موجود بالفعل",
      importError:"هذا الملف ليس سجلًا صالحًا لهذا الدليل.",storageError:"المتصفح منع التخزين المحلي. التغييرات ستضيع عند إعادة التحميل؛ صدّر السجل للاحتفاظ بها.",
      exportTip:"ملف التقويم لا يتضمن أسماء الوسطاء. قد تصل التواريخ لمزوّد التقويم إذا كنت تستخدم المزامنة.",
      noCalendar:"لا توجد مواعيد متابعة مفتوحة للتصدير.",knownRegion:"المنطقة هنا تصف نطاق الخدمة، ولا تثبت أهليتك القانونية.",
      "people-search":"البحث عن الأشخاص",marketing:"التسويق والبيانات",risk:"المخاطر والهوية",other:"أخرى",form:"نموذج رسمي",portal:"بوابة رسمية",instructions:"تعليمات رسمية",
      US:"الولايات المتحدة","CA-US":"كاليفورنيا (الولايات المتحدة)",EU:"الاتحاد الأوروبي",UK:"المملكة المتحدة",GLOBAL:"بحسب الموقع",CA:"كندا",CH:"سويسرا",AE:"الإمارات العربية المتحدة",
    }
  };
  const $ = id => document.getElementById(id);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const fromStore = (k) => {try{return localStorage.getItem(k);}catch{return null;}};
  let lang = fromStore("erase-language")==="ar" ? "ar" : "en";
  const rows = C.catalog(globalThis.PRIVACY_BROKERS);
  let usingSlotStore = fromStore(C.SLOT_KEY)!==null;
  let items = [], storageFailed = false, view="catalog", current=null, dueOnly=false;
  try {
    const saved = fromStore(usingSlotStore?C.SLOT_KEY:C.KEY);
    if(saved) items=C.validateTracker(JSON.parse(saved),rows).items;
    localStorage.length;
  }catch{ storageFailed = true; }
  const t = (id) => own(L[lang],id) ? L[lang][id] : id;
  const copyOf = (notes) => notes[lang] || notes.en || notes.ar || "";
  const displayDate = d => new Intl.DateTimeFormat(lang==="ar"?"ar":"en",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
  const digits = n => new Intl.NumberFormat(lang).format(n);
  const itemKey=x=>C.key(x.id,x.kind,x.slot);
  const data = () => ({format:items.some(x=>x.slot)?C.SLOT_SCHEMA:C.SCHEMA,items});
  const persist = () => {
    try{
      const payload=data();
      usingSlotStore ||= payload.format===C.SLOT_SCHEMA;
      localStorage.setItem(usingSlotStore?C.SLOT_KEY:C.KEY,JSON.stringify(payload));
      if(usingSlotStore)localStorage.removeItem(C.KEY);
    }catch{storageFailed=true;}
    if(storageFailed)$("storage-message").textContent=t("storageError");
  };
  const el = (tag,txt="",cl="") => {
    const e=document.createElement(tag);
    e.textContent=txt;
    if(cl)e.className=cl;
    return e;
  };
  const button = (txt,action,cl="button") => {const b=el("button",txt,cl);b.type="button";b.addEventListener("click",action);return b;};
  const link = (txt,url,cl="source") => {const a=el("a",txt,cl);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a;};
  function options(select,list,all,currentValue=select.value){
    select.replaceChildren();
    if(all){const o=el("option",t("any"));o.value="";select.append(o);}
    for(const v of list){const o=el("option",t(v));o.value=v;select.append(o);}
    if([...select.options].some(o=>o.value===currentValue))select.value=currentValue;
  }
  function translate(){
    document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
    document.title=t("name");
    document.querySelectorAll("[data-t]").forEach(n=>n.textContent=t(n.dataset.t));
    document.querySelectorAll("[data-a]").forEach(n=>n.setAttribute("aria-label",t(n.dataset.a)));
    document.querySelectorAll("[data-ph]").forEach(n=>n.placeholder=t(n.dataset.ph));
    $("language").textContent=lang==="ar"?"English":"العربية";
    $("language").lang=lang==="ar"?"en":"ar";$("language").dir=lang==="ar"?"ltr":"rtl";
    $("region").title=t("knownRegion");
    $("gpc-state").textContent=t(C.gpcStatus(navigator.globalPrivacyControl));
    options($("region"),[...new Set(rows.flatMap(r=>r.regions))].sort(),true);
    options($("category"),[...new Set(rows.map(r=>r.category))].sort(),true);
    options($("goal"),C.KINDS,true);
    options($("status-filter"),C.STATES,true);
    render();
  }
  function displayView(next){
    view=next;
    for(const id of ["catalog","tracker"]){
      $(id).hidden=view!==id;
      $("tab-"+id).setAttribute("aria-pressed",String(view===id));
    }
    render();
  }
  function dashboard(){
    $("tracked").textContent=digits(items.length);
    $("pending").textContent=digits(items.filter(x=>x.state==="submitted"||x.state==="verification").length);
    $("due").textContent=digits(items.filter(x=>C.due(x)).length);
  }
  function renderCatalog(){
    const kind=$("goal").value;
    const filtered=C.filter(rows,$("query").value,$("region").value,$("category").value,kind);
    $("result-count").textContent=digits(filtered.length)+" "+t("items");
    const cards=$("cards");cards.replaceChildren();
    if(!filtered.length){
      const empty=el("div","","empty");
      const hiddenByFilters=rows.length&&C.filter(rows,$("query").value,"","","").length;
      empty.append(el("p",t(rows.length?(hiddenByFilters?"hiddenByFilters":"nothing"):"missing")));
      if(rows.length){
        if(["region","category","goal"].some(id=>$(id).value))empty.append(button(t("clearFilters"),()=>{for(const id of ["region","category","goal"])$(id).value="";renderCatalog();}));
        if(!hiddenByFilters){
          empty.append(link(t("officialRegistry"),"https://cppa.ca.gov/data_broker_registry/","button"));
          empty.append(el("p",t("suggestHint")),link(t("suggest"),"https://github.com/iAymaan/erase-optout/issues","button"));
        }
      }
      cards.append(empty);return;
    }
    const priority=["company-meta","company-instagram","company-whatsapp","company-x","company-grok","company-tesla","company-microsoft","company-apple","company-google","company-openai","caller-truecaller","caller-getcontact","caller-hiya","caller-callapp"];
    const rank=r=>priority.includes(r.id)?priority.indexOf(r.id):priority.length;
    for(const [sectionType, heading] of [["tech-company","techHeading"],["caller-id","callerHeading"],["other","brokerHeading"]]){
      const section=filtered.filter(r=>(["tech-company","caller-id"].includes(r.category)?r.category:"other")===sectionType).sort((a,b)=>rank(a)-rank(b));
      if(!section.length)continue;
      cards.append(el("h3",t(heading),"directory-group"));
      for(const row of section){
      const card=el("article","","card"), chips=el("div","","chips"), title=el("h3",row.name);
      title.dir="auto";
      for(const badge of [row.category,...row.regions])chips.append(el("span",t(badge),"chip"));
      const info=el("p",copyOf(row.notes));info.dir="auto";info.hidden=!info.textContent;
      const verified=el("div","","muted");
      const right=el("small",t("checked")+": "+displayDate(row.verified));
      verified.append(link(t("source"),row.source)," · ",right);
      const actions=el("div","","actions");
      for(const a of row.actions.filter(x=>!kind||x.kind===kind))
        actions.append(a.kind==="privacy-guide"?link(t(a.kind),a.url,"button"):button(t(a.kind),()=>openRequest(row,a)));
      card.append(title,chips,info,verified,actions);
      cards.append(card);
      }
    }
  }
  function renderTracker(){
    const list=$("tracker-list");list.replaceChildren();
    const on=C.today(), status=$("status-filter").value;
    const visible=items.filter(x=>(!status||x.state===status)&&(!dueOnly||C.due(x,on)))
      .sort((a,b)=>Number(C.due(b,on))-Number(C.due(a,on))||
        (a.followUp||"9999-12-31").localeCompare(b.followUp||"9999-12-31")||a.added.localeCompare(b.added));
    if(storageFailed)$("storage-message").textContent=t("storageError");
    if(!visible.length){list.append(el("p",t(dueOnly?"noDue":"trackNone"),"empty"));return;}
    for(const item of visible){
      const row=rows.find(r=>r.id===item.id), a=C.find(rows,item.id,item.kind);
      if(!row||!a)continue;
      const card=el("article","","track"), h=el("h3",row.name);h.dir="auto";
      const fields=el("div","","track-fields");
      const actionLabel=el("label",t("action")), action=el("select");
      options(action,C.STATES,false,item.state);
      const dueLabel=el("label",t("follow")), dateInput=el("input");
      dateInput.type="date";dateInput.value=item.followUp;dateInput.min="1900-01-01";dateInput.max="9999-12-31";
      const badge=el("span",t("past"),"chip due");badge.hidden=!C.due(item);
      action.addEventListener("change",()=>{
        item.state=action.value;persist();dashboard();badge.hidden=!C.due(item);
        if($("status-filter").value||dueOnly||item.followUp)renderTracker();
      });
      dateInput.addEventListener("change",()=>{
        if(dateInput.value!==""&&!C.date(dateInput.value)){dateInput.value=item.followUp;return;}
        item.followUp=dateInput.value;persist();render();
      });
      const controls=el("div","","actions");
      controls.append(button(t("review"),()=>openRequest(row,a,item.slot)),button(t("remove"),()=>{
        if(!confirm(t("confirmRemove")))return;
        items=items.filter(x=>itemKey(x)!==itemKey(item));persist();render();
      },"button danger"));
      actionLabel.append(action);dueLabel.append(dateInput);fields.append(actionLabel,dueLabel);
      card.append(h,el("p",t(item.kind)+" · "+t("slot"+(item.slot||"A")),"muted"),fields,badge,controls);
      list.append(card);
    }
  }
  function render(){dashboard();if(view==="catalog")renderCatalog();else renderTracker();}
  function syncReview(){
    const allowed=$("review-consent").checked;
    const portal=$("open-portal");
    if(allowed&&current)portal.href=current.action.url;else portal.removeAttribute("href");
    portal.setAttribute("aria-disabled",String(!allowed));portal.tabIndex=allowed?0:-1;
    const exists=current&&items.some(x=>itemKey(x)===C.key(current.row.id,current.action.kind,$("request-slot").value));
    $("track-action").hidden=current?.action.kind==="registry"&&current?.action.method==="instructions";
    $("slot-label").hidden=$("track-action").hidden;
    $("track-action").disabled=!allowed||exists||$("track-action").hidden;
    $("dialog-message").textContent=exists?t("already"):"";
  }
  function renderDraft(){
    if(!current)return;
    const l=$("draft-language").value;
    $("draft-text").value=C.draft(current.row.name,current.action.kind,l);
    $("draft-text").dir=l==="ar"?"rtl":"ltr";
  }
  function openRequest(row,action,slot="A"){
    current={row,action};
    $("dialog-title").textContent=row.name+" · "+t(action.kind);
    $("action-notes").textContent=[t(action.method),copyOf(action.notes)].filter(Boolean).join(" · ");
    $("action-notes").dir="auto";
    $("destination").textContent=action.url;
    $("review-consent").checked=false;
    $("request-slot").value=slot;
    $("draft-panel").hidden=action.kind==="registry";
    $("draft-panel").open=false;
    $("draft-language").value=lang;
    syncReview();renderDraft();
    $("request-dialog").showModal();
  }
  function download(value,mime,name){
    const href=URL.createObjectURL(new Blob([value],{type:mime}));
    const a=el("a");a.href=href;a.download=name;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(href),1500);
  }
  $("language").addEventListener("click",()=>{
    lang=lang==="ar"?"en":"ar";
    try{localStorage.setItem("erase-language",lang);}catch{}
    translate();
  });
  $("tab-catalog").addEventListener("click",()=>displayView("catalog"));
  $("tab-tracker").addEventListener("click",()=>displayView("tracker"));
  $("query").addEventListener("input",renderCatalog);
  for(const id of ["region","category","goal"])$(id).addEventListener("change",renderCatalog);
  $("status-filter").addEventListener("change",renderTracker);
  $("due-only").addEventListener("click",()=>{dueOnly=!dueOnly;$("due-only").setAttribute("aria-pressed",String(dueOnly));renderTracker();});
  $("review-consent").addEventListener("change",syncReview);
  $("request-slot").addEventListener("change",syncReview);
  $("open-portal").addEventListener("click",e=>{if(!$("review-consent").checked)e.preventDefault();});
  $("close-dialog").addEventListener("click",()=>$("request-dialog").close());
  $("track-action").addEventListener("click",()=>{
    if(!current||!$("review-consent").checked||$("track-action").disabled)return;
    const slot=$("request-slot").value;
    if(!C.SLOTS.includes(slot))return;
    const item={id:current.row.id,kind:current.action.kind,state:"planned",added:C.today(),followUp:""};
    if(slot!=="A")item.slot=slot;
    items.push(item);
    persist();syncReview();render();
    $("dialog-message").textContent=t("trackedMessage");
  });
  $("draft-language").addEventListener("change",renderDraft);
  $("copy-draft").addEventListener("click",async()=>{
    const n=$("draft-text");
    try{await navigator.clipboard.writeText(n.value);$("dialog-message").textContent=t("copied");}
    catch{n.focus();n.select();$("dialog-message").textContent=t("copyManual");}
  });
  $("calendar").addEventListener("click",()=>{
    if(!items.some(x=>x.followUp&&x.state!=="closed")){$("storage-message").textContent=t("noCalendar");return;}
    download(C.toICS(items,lang),"text/calendar;charset=utf-8","privacy-followups.ics");
    $("storage-message").textContent=t("exportTip");
  });
  $("export").addEventListener("click",()=>download(JSON.stringify(data(),null,2),"application/json","privacy-tracker.json"));
  $("import").addEventListener("click",()=>$("import-file").click());
  $("import-file").addEventListener("change",async()=>{
    const file=$("import-file").files[0];$("import-file").value="";
    if(!file)return;
    try{
      if(file.size>200000)throw new Error("File too large");
      const {items: imported,skipped}=C.validateTracker(JSON.parse(await file.text()),rows);
      if(!confirm(t("confirmImport")))return;
      const seen=new Set(items.map(itemKey));
      const fresh=imported.filter(x=>!seen.has(itemKey(x)));
      items.push(...fresh);persist();render();
      $("storage-message").textContent=t("imported")+" "+digits(fresh.length)+" · "+digits(skipped+imported.length-fresh.length)+" "+t("ignored")+(storageFailed?" "+t("storageError"):"");
    }catch{$("storage-message").textContent=t("importError");}
  });
  $("clear").addEventListener("click",()=>{
    if(!items.length||!confirm(t("confirmClear")))return;
    items=[];persist();render();
  });
  translate();
})();
