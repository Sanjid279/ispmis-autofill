(() => {
  "use strict";
  if (window.__ISPMIS_AF_STARTED__) {
    window.__ISPMIS_AF_PANEL__?.remove();
    window.__ISPMIS_AF_STARTED__ = false;
    return;
  }
  if (location.hostname !== "fc.bhata.gov.bd") {
    alert("প্রথমে fc.bhata.gov.bd খুলুন।");
    return;
  }
  window.__ISPMIS_AF_STARTED__ = true;
  window.ISPMIS_PORTAL_MAP = window.ISPMIS_PORTAL_MAP || {
    steps: [
      { id: 1, title: "ধাপ ১ - যাচাইকরণ", keywords: ["যাচাইকরণ", "জাতীয় পরিচিতি নম্বর"] },
      { id: 2, title: "ধাপ ২ - ব্যক্তিগত", keywords: ["ব্যক্তিগত তথ্য", "পিতার নাম", "মাতার নাম"] },
      { id: 3, title: "ধাপ ৩ - ছবি (ম্যানুয়াল)", keywords: ["ছবি", "স্বাক্ষর", "বাড়ির ছবি"] },
      { id: 4, title: "ধাপ ৪ - যোগাযোগ", keywords: ["যোগাযোগ", "ঠিকানা"] },
      { id: 5, title: "ধাপ ৫ - প্রোগ্রাম", keywords: ["প্রোগ্রাম অনুযায়ী তথ্য"] },
      { id: 6, title: "ধাপ ৬ - ব্যাংক/এমএফএস", keywords: ["ব্যাংক", "এমএফএস"] },
      { id: 7, title: "ধাপ ৭ - যোগ্যতা", keywords: ["যোগ্যতার অন্যান্য তথ্য"] },
      { id: 8, title: "ধাপ ৮ - পারিবারিক", keywords: ["পারিবারিক"] },
      { id: 9, title: "ধাপ ৯ - অর্থ ব্যবহার", keywords: ["অর্থ ব্যবহার"] }
    ], fields: []
  };

  const STORE = "ispmis_af_v1";
  const defaults = {
    postalCode: "1360", village: "বরাব, দিঘীবরাব,", bankBranch: "রূপগঞ্জ", religion: "ইসলাম",
    marital: "বিবাহিত", accountOwner: "নিজ",
    rules: {
      marital: true, religion: true, addressSame: true, accountOwner: true, bankBranch: true,
      transgenderCount: true, socialAllowance: true, foreignMale: true, foreignFemale: true,
      foreignTransgender: true, trainingBenefit: true, ethnic: true, residenceArea: true,
      houseOwnership: true, separateKitchen: true, separateDining: true, roof: true,
      water: true, cookingFuel: true, lpg: true, electricity: true, land: true,
      foreignResident: true, nonAgriWork: true, diesel: true, rooms: true,
      memberReligion: true, health: true, govtJob: true, disability: true,
      socialSecurity: true, socialTraining: true, educationBudget: true, keepOtherZero: true
    },
    values: {
      marital: "বিবাহিত", religion: "ইসলাম", accountOwner: "নিজ", bankBranch: "রূপগঞ্জ",
      transgenderCount: "0", socialAllowance: "না", foreignMale: "0", foreignFemale: "0",
      foreignTransgender: "0", trainingBenefit: "না", ethnic: "না", residenceArea: "পৌরসভা",
      houseOwnership: "ভাড়া", separateKitchen: "না", separateDining: "না", roof: "ইট/সিমেন্ট",
      water: "টিউবওয়েল", cookingFuel: "সাপ্লাই গ্যাস", lpg: "0", electricity: "জাতীয় গ্রিড",
      land: "ভূমিহীন/নেই", foreignResident: "না", nonAgriWork: "অকৃষি খাতে শ্রম",
      diesel: "0", rooms: "2", health: "কর্মক্ষম", govtJob: "না", disability: "না",
      socialSecurity: "না", socialTraining: "না", educationBudget: "500"
    },
    profile: {}, theme: "official", scale: 1, x: null, y: 18,
    startedAt: Date.now()
  };

  let state;
  try { state = { ...defaults, ...JSON.parse(localStorage.getItem(STORE) || "{}") }; }
  catch { state = structuredClone(defaults); }
  state.rules = { ...defaults.rules, ...(state.rules || {}) };
  state.values = { ...defaults.values, ...(state.values || {}) };
  state.profile = state.profile || {};
  const save = () => localStorage.setItem(STORE, JSON.stringify(state));

  const style = document.createElement("style");
  style.textContent = `
  #ispmis-af{position:fixed;z-index:2147483646;top:${state.y}px;right:16px;width:340px;max-width:calc(100vw - 20px);max-height:88vh;overflow:hidden;background:#f8fafc;color:#172033;border:1px solid #cbd5e1;border-radius:15px;box-shadow:0 12px 38px #0004;font:14px/1.4 system-ui,sans-serif;transform:scale(${state.scale});transform-origin:top right}
  #ispmis-af[data-theme="carbon"]{background:#101820;color:#e5edf5;border-color:#334155}
  #ispmis-af[data-theme="sage"]{background:#edf5ef;color:#20392a}
  #ispmis-af[data-theme="frost"]{background:#eef5ff;color:#182b48}
  #ispmis-af *{box-sizing:border-box} #ispmis-af button,#ispmis-af input,#ispmis-af select{font:inherit}
  #ispmis-af header{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 12px;background:#101d3c;color:white;cursor:move;font-weight:700}
  #ispmis-af header button{background:#25385e;color:white;border:0;border-radius:7px;padding:4px 8px}
  #ispmis-af .body{padding:10px;overflow:auto;max-height:calc(88vh - 48px)}
  #ispmis-af .tabs{display:flex;gap:6px;margin-bottom:8px} #ispmis-af .tabs button{flex:1}
  #ispmis-af button{border:1px solid #cbd5e1;border-radius:8px;padding:7px 9px;background:#fff;color:#172033;cursor:pointer}
  #ispmis-af button.primary{background:#123b70;color:#fff;border-color:#123b70}
  #ispmis-af .muted{opacity:.72;font-size:12px} #ispmis-af .card{border:1px solid #cbd5e1;border-radius:10px;padding:9px;margin:8px 0}
  #ispmis-af label{display:block;font-size:12px;margin:7px 0 3px} #ispmis-af input,#ispmis-af select{width:100%;padding:8px;border:1px solid #b9c5d4;border-radius:7px;background:white;color:#172033}
  #ispmis-af .rule{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #94a3b833}
  #ispmis-af .rule input{width:auto} #ispmis-af .row{display:flex;gap:6px} #ispmis-af .row>*{flex:1}
  #ispmis-af .hidden{display:none!important}`;
  document.documentElement.appendChild(style);

  const panel = document.createElement("section");
  panel.id = "ispmis-af";
  panel.dataset.theme = state.theme;
  panel.style.top = `${state.y}px`;
  if (state.x !== null) { panel.style.right = "auto"; panel.style.left = `${state.x}px`; }
  panel.innerHTML = `
    <header id="ispmis-af-drag"><span id="ispmis-af-title">ISPMIS AutoFill</span>
      <span id="ispmis-af-timer">00:00</span>
      <button id="ispmis-af-min" title="Minimize">−</button>
      <button id="ispmis-af-close" title="Close">×</button>
    </header>
    <div class="body" id="ispmis-af-body">
      <div class="tabs"><button data-tab="fill" class="primary">অটো-ফিল</button><button data-tab="settings">সেটিংস</button></div>
      <div id="ispmis-af-fill">
        <div class="card"><b id="ispmis-af-step">ধাপ শনাক্ত হচ্ছে…</b><div class="muted">পোর্টালের বর্তমান ধাপ অনুযায়ী প্যানেল আপডেট হবে।</div></div>
        <label>NID / OCR থেকে পাওয়া লেখা (ঐচ্ছিক)</label>
        <textarea id="ispmis-af-ocr" style="width:100%;height:76px;padding:8px;border:1px solid #b9c5d4;border-radius:7px" placeholder="এখানে নিজের OCR text paste করুন"></textarea>
        <div class="row"><button id="ispmis-af-parse">তথ্য শনাক্ত</button><button id="ispmis-af-clear">মুছুন</button></div>
        <div class="card"><b>প্রোফাইল তথ্য</b><div id="ispmis-af-profile-view" class="muted">এখনো তথ্য যোগ করা হয়নি।</div></div>
        <button class="primary" id="ispmis-af-run" style="width:100%">বর্তমান ধাপের AutoFill চালান</button>
        <p class="muted">CAPTCHA, NID যাচাই, ছবি/স্বাক্ষর আপলোড এবং Submit ম্যানুয়ালি করবেন। পূরণের পর সব তথ্য যাচাই করুন।</p>
        <div class="card">
          <b>ফর্ম ফিল্ড পরীক্ষা (শুধু নাম/ধরন; ব্যক্তিগত মান নয়)</b>
          <button id="ispmis-af-scan" style="width:100%;margin-top:6px">বর্তমান ধাপের ফিল্ড স্ক্যান</button>
          <textarea id="ispmis-af-scan-result" style="width:100%;height:110px;margin-top:6px;padding:8px;border:1px solid #b9c5d4;border-radius:7px" placeholder="স্ক্যানের ফল এখানে আসবে"></textarea>
          <button id="ispmis-af-copy-scan" style="width:100%;margin-top:6px">স্ক্যান কপি করুন</button>
          <div class="muted">এখানে NID/মোবাইল/জন্মতারিখের বর্তমান মান সংগ্রহ করা হয় না। ফল কপি করে ডেভেলপমেন্টে ব্যবহার করা যাবে।</div>
        </div>
        <div id="ispmis-af-status" class="muted" aria-live="polite"></div>
      </div>
      <div id="ispmis-af-settings" class="hidden">
        <div class="card"><b>সাধারণ সেটিংস</b>
          <label>থিম</label><select id="ispmis-af-theme"><option value="official">ISPMIS Official</option><option value="frost">Apple Frost</option><option value="carbon">Carbon OLED</option><option value="sage">Material Sage</option></select>
          <label>প্যানেলের আকার</label><div class="row"><button id="ispmis-af-smaller">− ছোট</button><button id="ispmis-af-reset-scale">100% Reset</button><button id="ispmis-af-bigger">+ বড়</button></div>
          <label>পোস্ট কোড</label><input data-default="postalCode">
          <label>গ্রাম/মহল্লা</label><input data-default="village">
          <label>ব্যাংক শাখা</label><input data-default="bankBranch">
          <label>ডিফল্ট ধর্ম</label><input data-default="religion">
          <button class="primary" id="ispmis-af-save-settings" style="width:100%;margin-top:8px">সেভ করুন</button>
        </div>
        <div class="card"><b>AutoFill Rules</b><div id="ispmis-af-rules"></div></div>
        <button id="ispmis-af-reset-rules" style="width:100%">ডিফল্ট রুল রিসেট</button>
      </div>
    </div>`;
  document.body.appendChild(panel);
  const $ = s => panel.querySelector(s);
  const ruleNames = {
    marital:"বৈবাহিক অবস্থা", religion:"ডিফল্ট ধর্ম", addressSame:"ঠিকানা একই",
    accountOwner:"অ্যাকাউন্টের মালিকানা", bankBranch:"ব্যাংক শাখা",
    transgenderCount:"পরিবারে হিজড়া সদস্য", socialAllowance:"সমাজসেবা অধিদপ্তর ভাতা",
    foreignMale:"বিদেশে পুরুষ সদস্য", foreignFemale:"বিদেশে নারী সদস্য", foreignTransgender:"বিদেশে হিজড়া সদস্য",
    trainingBenefit:"প্রশিক্ষণ বা আর্থিক সুবিধা", ethnic:"ক্ষুদ্র নৃগোষ্ঠী", residenceArea:"বাসস্থানটি কোথায়",
    houseOwnership:"বসতঘরের মালিকানা", separateKitchen:"পৃথক রান্নাঘর", separateDining:"পৃথক খাবার ঘর",
    roof:"প্রধান ঘরের ছাদ", water:"খাবার পানির উৎস", cookingFuel:"রান্নার প্রধান জ্বালানি", lpg:"প্রতিমাসে এলপিজি গ্যাস",
    electricity:"বিদ্যুৎ লাইনের উৎস", land:"মোট জমির পরিমাণ", foreignResident:"বিদেশে অবস্থানরত",
    nonAgriWork:"অকৃষি শ্রমিক", diesel:"কৃষি কাজে ডিজেল", rooms:"মোট রুম/কক্ষ", memberReligion:"সদস্যের ধর্ম",
    health:"স্বাস্থ্য অবস্থা", govtJob:"সরকারি চাকরি / MPO", disability:"প্রতিবন্ধী",
    socialSecurity:"সামাজিক নিরাপত্তা ভাতা", socialTraining:"সমাজসেবা প্রশিক্ষণ/সুবিধা",
    educationBudget:"শিক্ষা খাত", keepOtherZero:"সঞ্চয়, ঋণ ও অন্যান্য ০ রাখা"
  };
  $("#ispmis-af-rules").innerHTML = Object.entries(ruleNames).map(([k,n]) =>
    `<div class="rule"><span>${n}</span><input type="checkbox" data-rule="${k}" ${state.rules[k]?"checked":""}></div>`).join("");
  panel.querySelectorAll("[data-default]").forEach(el => el.value = state[el.dataset.default] || "");
  $("#ispmis-af-theme").value = state.theme;
  const renderProfile = () => {
    const p = state.profile;
    const items = [["নাম",p.nameBn],["Name",p.nameEn],["পিতা",p.fatherBn],["মাতা",p.motherBn],["DOB",p.dob],["NID",p.nid]];
    $("#ispmis-af-profile-view").textContent = items.filter(x=>x[1]).map(x=>`${x[0]}: ${x[1]}`).join(" · ") || "এখনো তথ্য যোগ করা হয়নি।";
  };
  renderProfile();

  function parseOCR(raw) {
    const p = {...state.profile};
    const nid = raw.match(/(?:\b\d{10}\b|\b\d{13}\b|\b\d{17}\b)/);
    const dates = raw.match(/\b(?:\d{2}[\/.-]\d{2}[\/.-]\d{4})\b/);
    if (nid) p.nid = nid[0];
    if (dates) p.dob = dates[0].replace(/[.-]/g,"/");
    const lines = raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    // OCR parsing is intentionally conservative; never guess parents' names.
    const labelled = [
      [/নাম\s*[:：]\s*(.+)/i,"nameBn"],[/Name\s*[:：]\s*(.+)/i,"nameEn"],
      [/পিতা(?:র)?\s*নাম\s*[:：]\s*(.+)/i,"fatherBn"],[/মাতা(?:র)?\s*নাম\s*[:：]\s*(.+)/i,"motherBn"]
    ];
    for (const line of lines) for (const [re,key] of labelled) { const m=line.match(re); if(m) p[key]=m[1].trim(); }
    state.profile = p; save(); renderProfile();
    $("#ispmis-af-status").textContent = "যা স্পষ্টভাবে শনাক্ত হয়েছে তা সংরক্ষণ করা হয়েছে। বাকিগুলো নিজে যাচাই/সম্পাদনা করুন।";
  }

  function norm(s){return (s||"").toLowerCase().replace(/[ঃ:：*]/g,"").replace(/\s+/g," ").trim();}
  function visible(el){return !!(el.offsetWidth||el.offsetHeight||el.getClientRects().length);}
  function labelFor(el) {
    if (el.labels?.length) return el.labels[0].innerText;
    const id=el.id;
    if(id){const l=document.querySelector(`label[for="${CSS.escape(id)}"]`);if(l)return l.innerText;}
    const wrap=el.closest("label,.form-group,.mb-3,.field,div");
    return wrap?.innerText?.slice(0,160) || "";
  }
  function setNative(el,value) {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype :
      el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto,"value")?.set;
    if(setter) setter.call(el,String(value)); else el.value=String(value);
    el.dispatchEvent(new Event("input",{bubbles:true}));
    el.dispatchEvent(new Event("change",{bubbles:true}));
    el.dispatchEvent(new Event("blur",{bubbles:true}));
  }
  function chooseControl(el,value) {
    if(el.type==="checkbox") { const want=/^(হ্যাঁ|yes|true|1|✓)$/i.test(String(value)); if(el.checked!==want)el.click(); return true; }
    if(el.type==="radio") {
      const group=[...document.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`)];
      const match=group.find(x=>norm(x.value)===norm(value)||norm(labelFor(x)).includes(norm(value)));
      if(match){match.click();return true;} return false;
    }
    if(el.tagName==="SELECT") {
      const opt=[...el.options].find(o=>norm(o.textContent)===norm(value)||norm(o.value)===norm(value)) ||
        [...el.options].find(o=>norm(o.textContent).includes(norm(value)) && norm(value));
      if(opt){el.value=opt.value;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));return true;}
      return false;
    }
    if(["text","number","tel","date",""].includes(el.type) || el.tagName==="TEXTAREA"){setNative(el,value);return true;}
    return false;
  }
  function fillByLabel(label,value) {
    const candidates=[...document.querySelectorAll("input:not([type=hidden]),textarea,select")].filter(visible);
    const found=candidates.find(el=>norm(labelFor(el)).includes(norm(label)));
    if(!found)return false;
    return chooseControl(found,value);
  }
  function detectStep() {
    const map=window.ISPMIS_PORTAL_MAP?.steps || [];
    const text=norm(document.body.innerText.slice(0,12000));
    let best=null, score=0;
    for(const s of map){let n=s.keywords.reduce((a,k)=>a+(text.includes(norm(k))?1:0),0);if(n>score){score=n;best=s;}}
    return best;
  }
  const stepLabel = () => {const s=detectStep();return s?.title || "ধাপ নিশ্চিত নয় — যাচাই করুন";};
  function tick(){const sec=Math.max(0,Math.floor((Date.now()-state.startedAt)/1000));$("#ispmis-af-timer").textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");$("#ispmis-af-step").textContent=stepLabel();}
  tick(); const timer=setInterval(tick,1000);
  const observer=new MutationObserver(()=>tick());
  observer.observe(document.body,{subtree:true,childList:true,characterData:true});

  const labelMap = {
    marital:["বৈবাহিক অবস্থা","বৈবাহিক অবস্থা"], religion:["ধর্ম","ধর্ম"],
    bankBranch:["ব্যাংক শাখা","ব্যাংক শাখা"], accountOwner:["অ্যাকাউন্টের মালিকানা","অ্যাকাউন্টের মালিকানা"],
    transgenderCount:["পরিবারে হিজড়া সদস্য","পরিবারে হিজড়া সদস্য"], socialAllowance:["সমাজসেবা অধিদপ্তর ভাতা","সমাজসেবা অধিদপ্তর ভাতা"],
    foreignMale:["বিদেশে পুরুষ সদস্য","বিদেশে পুরুষ সদস্য"], foreignFemale:["বিদেশে নারী সদস্য","বিদেশে নারী সদস্য"],
    foreignTransgender:["বিদেশে হিজড়া সদস্য","বিদেশে হিজড়া সদস্য"], trainingBenefit:["প্রশিক্ষণ বা আর্থিক সুবিধা","প্রশিক্ষণ বা আর্থিক সুবিধা"],
    ethnic:["ক্ষুদ্র নৃগোষ্ঠী","ক্ষুদ্র নৃগোষ্ঠী"], residenceArea:["বাসস্থানটি কোথায়","বাসস্থানটি কোথায়"],
    houseOwnership:["বসতঘরের মালিকানা","বসতঘরের মালিকানা"], separateKitchen:["পৃথক রান্নাঘর","পৃথক রান্নাঘর"],
    separateDining:["পৃথক খাবার ঘর","পৃথক খাবার ঘর"], roof:["প্রধান ঘরের ছাদ","প্রধান ঘরের ছাদ"],
    water:["খাবার পানির উৎস","খাবার পানির উৎস"], cookingFuel:["রান্নার প্রধান জ্বালানি","রান্নার প্রধান জ্বালানি"],
    lpg:["এলপিজি গ্যাস","এলপিজি গ্যাস"], electricity:["বিদ্যুৎ লাইনের উৎস","বিদ্যুৎ লাইনের উৎস"],
    land:["মোট জমির পরিমাণ","মোট জমির পরিমাণ"], foreignResident:["বিদেশে অবস্থানরত","বিদেশে অবস্থানরত"],
    nonAgriWork:["অকৃষি শ্রমিক","অকৃষি শ্রমিক"], diesel:["কৃষি কাজে ডিজেল","কৃষি কাজে ডিজেল"],
    rooms:["মোট রুম","মোট রুম"], health:["স্বাস্থ্য অবস্থা","স্বাস্থ্য অবস্থা"],
    govtJob:["সরকারি চাকরি","সরকারি চাকরি"], disability:["প্রতিবন্ধী","প্রতিবন্ধী"],
    socialSecurity:["সামাজিক নিরাপত্তা ভাতা","সামাজিক নিরাপত্তা ভাতা"],
    socialTraining:["সমাজসেবা প্রশিক্ষণ","সমাজসেবা প্রশিক্ষণ"]
  };
  $("#ispmis-af-run").addEventListener("click",()=>{
    let ok=0,miss=[];
    for(const [key,labels] of Object.entries(labelMap)){
      if(!state.rules[key])continue;
      const value=state.values[key];
      if(value===undefined)continue;
      const done=labels.some(label=>fillByLabel(label,value));
      if(done)ok++;else miss.push(labels[0]);
    }
    $("#ispmis-af-status").textContent=`পূরণ হয়েছে: ${ok}টি। না পাওয়া/ম্যাপ করা হয়নি: ${miss.length}টি। সব ঘর নিজে যাচাই করুন।`;
  });
  $("#ispmis-af-scan").onclick=()=>{
    const controls=[...document.querySelectorAll("input:not([type=hidden]),textarea,select,button")].filter(el=>visible(el)&&!panel.contains(el));
    const rows=controls.map((el,i)=>{
      const labels=el.labels?[...el.labels].map(x=>x.innerText.trim()).filter(Boolean):[];
      const labelledby=el.getAttribute("aria-labelledby");
      const aria=el.getAttribute("aria-label")||"";
      const ph=el.getAttribute("placeholder")||"";
      const wrap=el.closest(".form-group,.mb-3,.form-floating,.field,.form-check")||el.parentElement;
      const nearby=(wrap?.innerText||"").trim().replace(/\\s+/g," ").slice(0,100);
      const options=el.tagName==="SELECT"?[...el.options].map(o=>o.textContent.trim()).filter(Boolean):[];
      return {i,tag:el.tagName.toLowerCase(),type:el.type||"",id:el.id||"",name:el.name||"",labels,aria, labelledby,placeholder:ph,nearby,options};
    });
    $("#ispmis-af-scan-result").value=JSON.stringify(rows,null,2);
    $("#ispmis-af-status").textContent="স্ক্যান সম্পন্ন: "+rows.length+"টি দৃশ্যমান কন্ট্রোল। কোনো বর্তমান ইনপুট মান নেওয়া হয়নি।";
  };
  $("#ispmis-af-copy-scan").onclick=async()=>{
    const box=$("#ispmis-af-scan-result");
    if(!box.value){$("#ispmis-af-status").textContent="আগে ফিল্ড স্ক্যান করুন।";return;}
    try{await navigator.clipboard.writeText(box.value);$("#ispmis-af-status").textContent="স্ক্যান কপি হয়েছে।";}
    catch{box.focus();box.select();$("#ispmis-af-status").textContent="কপি করা যায়নি—লেখা সিলেক্ট হয়েছে, Copy ব্যবহার করুন।";}
  };
  $("#ispmis-af-parse").onclick=()=>parseOCR($("#ispmis-af-ocr").value);
  $("#ispmis-af-clear").onclick=()=>{$("#ispmis-af-ocr").value="";};
  panel.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{
    $("#ispmis-af-fill").classList.toggle("hidden",b.dataset.tab!=="fill");
    $("#ispmis-af-settings").classList.toggle("hidden",b.dataset.tab!=="settings");
    panel.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("primary",x===b));
  });
  panel.querySelectorAll("[data-rule]").forEach(el=>el.onchange=()=>{state.rules[el.dataset.rule]=el.checked;save();});
  $("#ispmis-af-theme").onchange=e=>{state.theme=e.target.value;panel.dataset.theme=state.theme;save();};
  $("#ispmis-af-save-settings").onclick=()=>{
    panel.querySelectorAll("[data-default]").forEach(el=>state[el.dataset.default]=el.value);
    save();$("#ispmis-af-status").textContent="সেটিংস সংরক্ষণ হয়েছে।";
  };
  $("#ispmis-af-smaller").onclick=()=>{state.scale=Math.max(.75,state.scale-.05);panel.style.transform=`scale(${state.scale})`;save();};
  $("#ispmis-af-bigger").onclick=()=>{state.scale=Math.min(1.3,state.scale+.05);panel.style.transform=`scale(${state.scale})`;save();};
  $("#ispmis-af-reset-scale").onclick=()=>{state.scale=1;panel.style.transform="scale(1)";save();};
  $("#ispmis-af-reset-rules").onclick=()=>{state.rules={...defaults.rules};panel.querySelectorAll("[data-rule]").forEach(el=>el.checked=true);save();};
  $("#ispmis-af-min").onclick=()=>$("#ispmis-af-body").classList.toggle("hidden");
  $("#ispmis-af-close").onclick=()=>{clearInterval(timer);observer.disconnect();panel.remove();style.remove();window.__ISPMIS_AF_STARTED__=false;};
  let drag=null;
  $("#ispmis-af-drag").addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;drag={x:e.clientX-panel.getBoundingClientRect().left,y:e.clientY-panel.getBoundingClientRect().top};e.currentTarget.setPointerCapture(e.pointerId);});
  $("#ispmis-af-drag").addEventListener("pointermove",e=>{if(!drag)return;panel.style.left=Math.max(0,e.clientX-drag.x)+"px";panel.style.right="auto";panel.style.top=Math.max(0,e.clientY-drag.y)+"px";});
  $("#ispmis-af-drag").addEventListener("pointerup",()=>{if(!drag)return;drag=null;const r=panel.getBoundingClientRect();state.x=r.left;state.y=r.top;save();});
  save();
})();