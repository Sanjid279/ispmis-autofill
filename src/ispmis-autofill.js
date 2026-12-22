(() => {
  "use strict";
  // Cleanly dispose of an earlier copy before starting a fresh one.
  if (window.__ISPMIS_AF_CLEANUP__) {
    try { window.__ISPMIS_AF_CLEANUP__(); } catch {}
  }
  window.__ISPMIS_AF_STARTED__ = false;
  if (location.hostname !== "fc.bhata.gov.bd") {
    alert("প্রথমে fc.bhata.gov.bd খুলুন।");
    return;
  }
  window.__ISPMIS_AF_STARTED__ = true;
  window.ISPMIS_PORTAL_MAP = window.ISPMIS_PORTAL_MAP || {
    steps: [
      { id: 2, title: "ধাপ ২ - ব্যক্তিগত তথ্য", keywords: ["ব্যক্তিগত তথ্য", "পিতার নাম", "মাতার নাম"] },
      { id: 3, title: "ধাপ ৩ - ছবি ও সনাক্তকরণ", keywords: ["ছবি ও সনাক্তকরণ"] },
      { id: 4, title: "ধাপ ৪ - যোগাযোগের তথ্য", keywords: ["যোগাযোগের তথ্য", "ঠিকানা"] },
      { id: 5, title: "ধাপ ৫ - প্রোগ্রাম অনুযায়ী তথ্য", keywords: ["ফ্যামিলি কার্ড অনুযায়ী বিস্তারিত", "প্রোগ্রাম অনুযায়ী তথ্য"] },
      { id: 6, title: "ধাপ ৬ - ব্যাংক/এমএফএস তথ্য", keywords: ["ব্যাংক/এমএফএস তথ্য"] },
      { id: 7, title: "ধাপ ৭ - যোগ্যতার অন্যান্য তথ্য", keywords: ["যোগ্যতার অন্যান্য তথ্য"] },
      { id: 8, title: "ধাপ ৮ - পারিবারিক তথ্য", keywords: ["ফ্যামিলি সদস্য", "পারিবারিক তথ্য"] },
      { id: 9, title: "ধাপ ৯ - অর্থ ব্যবহার", keywords: ["অর্থ ব্যবহার"] },
      { id: 10, title: "ধাপ ১০ - অতিরিক্ত তথ্য", keywords: ["এন্ট্রি ব্যবহারকারীর তথ্য"] },
      { id: 11, title: "ধাপ ১১ - সম্মতি ও ঘোষণা", keywords: ["সম্মতি ও ঘোষণা"] }
    ], fields: []
  };

  const STORE = "ispmis_af_v1";
  const defaults = {
    // Only values explicitly configured by the user are prefilled.
    postalCode: "1360", village: "বরাব, দিঘীবরাব,", bankBranch: "রূপগঞ্জ শাখা", bankName: "", religion: "ইসলাম",
    rules: {
      marital: false, religion: false, addressSame: false, accountOwner: false, bankBranch: false, bankName: false, maleCount: false, femaleCount: false,
      transgenderCount: false, socialAllowance: false, foreignMale: false, foreignFemale: false,
      foreignTransgender: false, trainingBenefit: false, ethnic: false, residenceArea: false,
      houseOwnership: false, separateKitchen: false, separateDining: false, roof: false, householdCount:false, childrenCount:false, headEducation:false, spouseEducation:false, wall:false, toilet:false,
      water: false, cookingFuel: false, lpg: false, electricity: false, land: false,
      foreignResident: false, nonAgriWork: false, diesel: false, rooms: false,
      memberReligion: false, health: false, govtJob: false, disability: false,
      socialSecurity: false, socialTraining: false, educationBudget: false, keepOtherZero: false
    },
    values: {
      marital: "", religion: "ইসলাম", addressSame: "", accountOwner: "", bankBranch: "রূপগঞ্জ শাখা", bankName: "", maleCount: "", femaleCount: "",
      transgenderCount: "", socialAllowance: "", foreignMale: "", foreignFemale: "",
      foreignTransgender: "", trainingBenefit: "", ethnic: "", residenceArea: "",
      houseOwnership: "", separateKitchen: "", separateDining: "", roof: "", householdCount:"", childrenCount:"", headEducation:"", spouseEducation:"", wall:"", toilet:"",
      water: "", cookingFuel: "", lpg: "", electricity: "",
      land: "", foreignResident: "", nonAgriWork: "",
      diesel: "", rooms: "", health: "", govtJob: "", disability: "",
      socialSecurity: "", socialTraining: "", educationBudget: "", memberReligion: ""
    },
    profile: {}, theme: "official", scale: 1, stepSizes: {}, x: null, y: 18,
    startedAt: Date.now()
  };

  let state;
  try { state = { ...defaults, ...JSON.parse(localStorage.getItem(STORE) || "{}") }; }
  catch { state = structuredClone(defaults); }
  state.rules = { ...defaults.rules, ...(state.rules || {}) };
  state.values = { ...defaults.values, ...(state.values || {}) };
  state.profile = state.profile || {};
  state.stepSizes = state.stepSizes && typeof state.stepSizes === "object" ? state.stepSizes : {};
  state.familyMembers = Array.isArray(state.familyMembers) ? state.familyMembers : [];
  state.familyCommon = { enabled: true, ...(state.familyCommon || {}) };
  state.selectedMember = Math.max(0, Number(state.selectedMember)||0);
  state.quick = state.quick || {};
  if (state.quick.maleCount == null || state.quick.maleCount === "") state.quick.maleCount = "0";
  if(!state.quick.assetsInitialized){state.quick.assetsInitialized=true;state.quick.assets=["মোবাইল ফোন","বৈদ্যুতিক পাখা","খাট","রেফ্রিজারেটর/ওভেন/ওয়াশিং মেশিন","টেলিভিশন"];}
  if(!Array.isArray(state.quick.floor))state.quick.floor=["ঢালাই"];
  state.expense = state.expense || { food:650, medical:400, housing:550, clothing:400, income:500, education:0, target:2500 };
  const save = () => localStorage.setItem(STORE, JSON.stringify(state));
  // One-time safety migration: older releases shipped assumed household answers as ON defaults.
  // Preserve custom values, but clear values that exactly match those old assumptions and require opt-in.
  if (!state.safeDefaultsV2) {
    const oldAssumptions = {
      marital:"বিবাহিত", accountOwner:"নিজ", maleCount:"0", femaleCount:"0", transgenderCount:"0", socialAllowance:"না",
      foreignMale:"0", foreignFemale:"0", foreignTransgender:"0", trainingBenefit:"না",
      ethnic:"না", residenceArea:"পৌরসভা", houseOwnership:"ভাড়া", separateKitchen:"না",
      separateDining:"না", roof:"ইট/সিমেন্ট", water:"টিউবওয়েল", cookingFuel:"সাপ্লাই গ্যাস",
      lpg:"0", electricity:"জাতীয় গ্রিড", land:"ভূমিহীন/নেই", foreignResident:"না",
      nonAgriWork:"অকৃষি খাতে শ্রম", diesel:"0", rooms:"2", health:"কর্মক্ষম",
      govtJob:"না", disability:"না", socialSecurity:"না", socialTraining:"না", educationBudget:"500"
    };
    for (const [key, assumed] of Object.entries(oldAssumptions)) {
      if (String(state.values[key] ?? "") === assumed) state.values[key] = "";
    }
    for (const key of Object.keys(state.rules)) state.rules[key] = false;
    state.safeDefaultsV2 = true;
    save();
  }

  const style = document.createElement("style");
  style.id = "ispmis-af-style";
  document.getElementById("ispmis-af-style")?.remove();
  style.textContent = `
  #ispmis-af{position:fixed;z-index:2147483647;pointer-events:auto;isolation:isolate;top:${state.y}px;right:16px;width:340px;max-width:calc(100vw - 20px);max-height:88vh;overflow:hidden;background:#f7faff;color:#172b4d;border:1px solid #d5e2f2;border-radius:18px;box-shadow:0 18px 48px #102d5230,0 3px 10px #102d5218;font:13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;transform:scale(${state.scale});transform-origin:top right}
  #ispmis-af[data-current-step="8"]{width:410px;max-width:calc(100vw - 16px)}
  #ispmis-af[data-theme="carbon"]{background:#111d2b;color:#e6eef9;border-color:#33465e}
  #ispmis-af[data-theme="sage"]{background:#f1f8f3;color:#20392a;border-color:#d1e4d6}
  #ispmis-af[data-theme="frost"]{background:#f0f6ff;color:#1b3153;border-color:#d0def2}
  #ispmis-af *{box-sizing:border-box}
  #ispmis-af button,#ispmis-af input,#ispmis-af select,#ispmis-af textarea{font:inherit;pointer-events:auto;touch-action:manipulation}
  #ispmis-af textarea,#ispmis-af input{user-select:text;-webkit-user-select:text;touch-action:pan-y}
  #ispmis-af header{touch-action:none;user-select:none;-webkit-user-select:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;background:linear-gradient(118deg,#071a3b 0%,#10477f 58%,#1687c9 100%);color:#fff;cursor:move;font-weight:700;min-height:56px;box-shadow:0 5px 16px #06244b35}
  #ispmis-af header button{flex:0 0 auto;background:#ffffff18;color:#fff;border:1px solid #ffffff35;border-radius:9px;padding:5px 9px;min-width:29px;transition:background .18s,border-color .18s}
  #ispmis-af header button:hover{background:#ffffff30;border-color:#ffffff70}
  #ispmis-af .sanjid-brand-mark{display:grid;place-items:center;flex:0 0 35px;height:35px;border:1px solid #c6e4ff;border-radius:12px;background:linear-gradient(145deg,#f4fbff,#8dcaff);color:#07366a;font-size:21px;font-weight:950;box-shadow:inset 0 1px 2px #fff,0 3px 8px #00142f55}
  #ispmis-af .sanjid-brand-copy{display:flex;flex-direction:column;gap:2px;line-height:1.05;min-width:0;margin-right:auto}
  #ispmis-af .sanjid-brand-line{display:flex;align-items:center;gap:6px;min-width:0}
  #ispmis-af .sanjid-version{display:inline-flex;align-items:center;padding:2px 6px;border:1px solid #b9dcff;border-radius:6px;background:#ffffff20;color:#e8f5ff;font-size:9px;font-weight:850;letter-spacing:.3px;line-height:1.2}
  #ispmis-af #ispmis-af-title{font-size:20px;letter-spacing:1.8px;font-weight:950;color:#fff;text-shadow:0 1px 3px #00142f}
  #ispmis-af .sanjid-brand-copy small{font-size:10px;letter-spacing:1.3px;font-weight:850;color:#c3e5ff}
  #ispmis-af #ispmis-af-timer{font-size:10px;font-weight:750;color:#d9efff;background:#ffffff15;border:1px solid #ffffff24;border-radius:8px;padding:4px 6px;font-variant-numeric:tabular-nums}
  #ispmis-af #ispmis-af-work-timer{font-size:10px;font-weight:850;color:#dcfce7;background:#15803d;border:1px solid #86efac;border-radius:8px;padding:4px 6px;font-variant-numeric:tabular-nums;white-space:nowrap}
  #ispmis-af #ispmis-af-work-timer.over{color:#fee2e2;background:#b91c1c;border-color:#fca5a5}
  #ispmis-af #ispmis-af-work-timer.idle{color:#d9efff;background:#ffffff15;border-color:#ffffff24}
  #ispmis-af .body{pointer-events:auto;touch-action:pan-y;padding:10px;overflow:auto;max-height:calc(88vh - 56px);scrollbar-width:thin;scrollbar-color:#b7cce4 transparent}
  #ispmis-af.is-minimized{height:auto!important;min-height:0!important;max-height:none!important;overflow:hidden!important}#ispmis-af.is-minimized .body{display:none!important;height:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important}
  #ispmis-af .tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 9px;padding:4px;background:#eaf1fa;border:1px solid #dce7f4;border-radius:12px}
  #ispmis-af .tabs button{min-height:34px;border-radius:9px;border:1px solid transparent;background:transparent;color:#45617f;font-weight:750;padding:6px 9px}
  #ispmis-af .tabs button.primary{background:linear-gradient(135deg,#1554a0,#087fce);color:#fff;border-color:#0c68b5;box-shadow:0 3px 8px #0c5eaa30}
  #ispmis-af button{border:1px solid #d2deec;border-radius:9px;padding:7px 9px;background:#fff;color:#1b3557;cursor:pointer;font-weight:600;transition:background .16s,border-color .16s,box-shadow .16s,transform .16s}
  #ispmis-af button:hover{border-color:#8db9e8;box-shadow:0 2px 7px #174d8218}
  #ispmis-af button:focus-visible,#ispmis-af input:focus-visible,#ispmis-af select:focus-visible,#ispmis-af textarea:focus-visible{outline:2px solid #4aa4ed;outline-offset:2px}
  #ispmis-af button.primary{background:linear-gradient(135deg,#174f98,#087ed0);color:#fff;border-color:#1268b5;box-shadow:0 3px 8px #0b5ca52b}
  #ispmis-af .muted{color:#60758f;opacity:1;font-size:11px}
  #ispmis-af .card{border:1px solid #dce6f2;border-radius:13px;padding:10px;margin:8px 0;background:linear-gradient(145deg,#fff,#f8fbff);box-shadow:0 2px 8px #153b6410}
  #ispmis-af label{display:block;color:#3e5876;font-size:11px;font-weight:700;margin:7px 0 4px}
  #ispmis-af input,#ispmis-af select{width:100%;min-width:0;padding:8px 9px;border:1px solid #cfdaea;border-radius:9px;background:#fff;color:#172b4d;box-shadow:inset 0 1px 2px #153b6408}
  #ispmis-af input:focus,#ispmis-af select:focus,#ispmis-af textarea:focus{border-color:#5b9fe0;box-shadow:0 0 0 3px #5b9fe022;outline:none}
  #ispmis-af .rule{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 2px;border-bottom:1px solid #e5edf6}
  #ispmis-af .rule input{width:auto;accent-color:#0879c9}
  #ispmis-af [data-rule-value]{width:100%;margin-top:4px}
  #ispmis-af .row{display:flex;gap:6px}
  #ispmis-af .row>*{flex:1;min-width:0}
  #ispmis-af .hidden{display:none!important}
  #ispmis-af .notice{padding:9px 10px;border:1px solid #d8e6f5;border-radius:10px;background:#edf5ff;color:#315477;margin:8px 0;font-size:11px}
  #ispmis-af .notice.warn{background:#fff7e8;border-color:#f4dfb5;color:#805516}
  #ispmis-af .notice.good{background:#eaf8ef;border-color:#c8e8d2;color:#1d6840}
  #ispmis-af .chips{display:flex;flex-wrap:wrap;gap:5px;margin:5px 0 9px}
  #ispmis-af .chip{border-radius:999px;padding:6px 10px;font-size:11px}
  #ispmis-af .chip.selected{background:linear-gradient(135deg,#1554a0,#087fce);color:#fff;border-color:#0879c9;box-shadow:0 2px 6px #0b5ca52b}
  #ispmis-af .rule-summary{margin-top:10px;padding-top:8px;border-top:1px solid #dce6f2}
  #ispmis-af #ispmis-af-rules-drop>summary{list-style:none;display:flex;align-items:center;gap:6px;cursor:pointer;font-weight:750;color:#24476d}
  #ispmis-af #ispmis-af-rules-drop>summary::-webkit-details-marker{display:none}
  #ispmis-af #ispmis-af-rules-drop>summary:after{content:"▾";margin-left:auto;font-size:16px;color:#1680c5}
  #ispmis-af #ispmis-af-rules-drop:not([open])>summary:after{content:"▸"}
  #ispmis-af .step8-member-nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:6px 0 8px}
  #ispmis-af .step8-member-chip{padding:7px 4px;font-size:11px;line-height:1.25;white-space:normal;min-width:0;border-radius:9px;background:#f1f6fc;border-color:#d7e3f1}
  #ispmis-af .step8-member-chip.primary{background:linear-gradient(135deg,#1554a0,#087fce);color:#fff;border-color:#0879c9;box-shadow:0 3px 8px #0b5ca52b}
  #ispmis-af .step8-member-fields{display:grid;gap:4px;margin-top:5px}
  #ispmis-af .step8-member-fields label{margin:3px 0 2px;font-size:11px;line-height:1.2}
  #ispmis-af .step8-member-fields select{padding:7px 8px;font-size:12px;min-width:0}
  #ispmis-af .step8-three,#ispmis-af .step8-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
  #ispmis-af .step8-three{grid-template-columns:1.2fr .8fr 1fr}
  #ispmis-af .step8-income-nav{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin-top:5px}
  #ispmis-af .step8-income-nav button{padding:5px 1px;font-size:10px}
  #ispmis-af .step8-common-fill{width:100%;border-radius:11px;background:linear-gradient(100deg,#123b70,#087fce);color:#fff;border:0;font-weight:800;margin:0 0 7px;box-shadow:0 4px 10px #075ca52b;position:sticky;bottom:4px;z-index:8}
  #ispmis-af .step8-ocr-tools{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}
  #ispmis-af .step8-ocr-tools button{padding:6px 4px;font-size:10px}
  #ispmis-af .step8-ocr-box{width:100%;height:42px;padding:7px 8px;border:1px solid #cfdaea;border-radius:10px;margin-top:5px;background:#fff}
  #ispmis-af .step8-ocr-submit{width:100%;margin-top:4px;padding:7px 8px;font-size:11px;font-weight:800}
  #ispmis-af .step8-relation-card{border:1px solid #dce6f2;border-radius:11px;padding:7px;margin:5px 0;background:#f8fbff}
  #ispmis-af .step8-choice-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
  #ispmis-af .step8-one-row{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:3px;overflow:hidden;width:100%;padding:0;margin:2px 0 3px}
  #ispmis-af .step8-one-row>.step8-choice{flex:1 1 0!important;min-width:0!important;white-space:nowrap!important;padding:4px 2px!important;font-size:9px!important;line-height:1.05!important;min-height:25px!important;border-radius:6px!important;letter-spacing:-.2px}
  #ispmis-af .step8-field-education .step8-one-row>.step8-choice{font-size:8px!important;padding:4px 1px!important;letter-spacing:-.35px}
  #ispmis-af .step8-field-relation .step8-one-row>.step8-choice{font-size:10px!important;padding:4px 3px!important}
  #ispmis-af .step8-member-fields .step8-field>label{font-size:13px!important;font-weight:850!important;line-height:1.25!important;margin:5px 0 4px!important;color:#294b70!important}
  #ispmis-af .step8-one-row{justify-content:flex-start!important;gap:5px!important;overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:thin!important}
  #ispmis-af .step8-one-row>.step8-choice{flex:0 0 auto!important;width:auto!important;min-width:max-content!important;padding:5px 8px!important;font-size:10px!important;letter-spacing:0!important}
  #ispmis-af .step8-field-education .step8-one-row>.step8-choice{font-size:9px!important;padding:5px 7px!important}
  #ispmis-af .step8-field-relation .step8-one-row>.step8-choice{font-size:11px!important;padding:5px 9px!important}
  #ispmis-af .step8-field-education .step8-one-row{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:5px!important;overflow:visible!important}
  #ispmis-af .step8-field-education .step8-one-row>.step8-choice{width:100%!important;min-width:0!important;min-height:34px!important;padding:7px 4px!important;font-size:11px!important;font-weight:800!important;letter-spacing:0!important}
  #ispmis-af .step8-field-education .step8-one-row>.ispmis-inline-details{flex:0 0 auto!important}
  #ispmis-af .step8-field-relation .step8-one-row{gap:7px!important;overflow:visible!important}
  #ispmis-af .step8-field-relation .step8-one-row>.step8-choice{flex:1 1 0!important;min-width:0!important;min-height:36px!important;padding:8px 7px!important;font-size:13px!important;font-weight:850!important;border-radius:999px!important}
  #ispmis-af .step8-choice{padding:6px 4px!important;font-size:11px!important;line-height:1.2;min-height:30px;min-width:0;border-radius:8px}
  #ispmis-af .step8-choice.primary{background:linear-gradient(135deg,#1554a0,#087fce);color:#fff;border-color:#0879c9;box-shadow:0 2px 6px #0b5ca52b}
  #ispmis-af .step8-occupation-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
  #ispmis-af .step8-income-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
  #ispmis-af .step8-income-grid button{padding:5px 2px;font-size:10px;min-height:28px}
  #ispmis-af .step8-member-fill-top{width:100%;margin:7px 0 3px;padding:9px 7px;font-weight:850;background:linear-gradient(100deg,#123b70,#087fce)!important;color:#fff!important;border-color:#087fce!important;position:sticky;bottom:4px;z-index:3;box-shadow:0 5px 13px #075ca538}
  #ispmis-af .step8-status-more{color:#1767a8;font-weight:750}
  #ispmis-af .step7-education-row{display:flex!important;flex-wrap:nowrap!important;gap:4px;overflow-x:auto;overflow-y:hidden;padding:1px 0 4px;scrollbar-width:thin}
  #ispmis-af .step7-education-row>.step7-chip{flex:0 0 auto!important;white-space:nowrap!important;padding:6px 9px!important}
  #ispmis-af .step7-education-row{gap:3px!important;overflow:hidden!important}
  #ispmis-af .step7-education-row>.step7-chip{flex:1 1 0!important;min-width:0!important;padding:4px 3px!important;font-size:10px!important;white-space:nowrap!important;letter-spacing:-.2px}
  #ispmis-af .step7-field:has(.step7-education-row){padding:5px!important;margin:3px 0!important}
  #ispmis-af .step5-mfs{flex-wrap:nowrap!important;gap:4px!important;overflow:hidden!important;width:100%!important}
  #ispmis-af .step5-mfs>.chip{flex:1 1 0!important;min-width:0!important;padding:5px 3px!important;font-size:10px!important;white-space:nowrap!important;text-align:center}
  #ispmis-af .step7-field>.muted{font-size:12px!important;line-height:1.25!important;font-weight:800!important;margin-bottom:4px!important}
  #ispmis-af .step7-round-row{display:flex!important;flex-wrap:nowrap!important;gap:6px;overflow-x:auto;overflow-y:hidden;padding:2px 1px 5px;scrollbar-width:thin}
  #ispmis-af .step7-round-row>.step7-chip{flex:0 0 auto!important;width:auto!important;min-width:34px;height:34px;min-height:34px;padding:0 11px!important;border-radius:999px!important;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
  #ispmis-af .step7-round-rooms>.step7-chip{width:34px!important;min-width:34px!important;padding:0!important}
  #ispmis-af .step7-round-assets>.step7-chip{height:36px;min-height:36px;padding:0 13px!important}
  #ispmis-af .step7-field>.step7-round-row.step7-round-assets,#ispmis-af .step7-field>.step7-round-row.step7-round-rooms{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:flex-start!important;gap:5px!important;width:100%!important;max-width:100%!important;overflow-x:auto!important;overflow-y:hidden!important;white-space:nowrap!important;}
  #ispmis-af .step7-field>.step7-round-row.step7-round-assets>.step7-chip,#ispmis-af .step7-field>.step7-round-row.step7-round-rooms>.step7-chip{display:inline-flex!important;flex:0 0 auto!important;white-space:nowrap!important;word-break:keep-all!important;}
  #ispmis-af .step7-count-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:2px 0 7px}
  #ispmis-af .step7-field{min-width:0;margin:4px 0 5px;padding:7px;border:1px solid #dce6f2;border-radius:11px;background:#fff;box-shadow:0 1px 5px #153b6409}
  #ispmis-af .step7-field>.muted{font-size:10px;font-weight:750;line-height:1.25;color:#48617d;margin:0 0 5px;opacity:1}
  #ispmis-af .step7-chips{display:flex;flex-wrap:wrap;gap:4px;margin:0}
  #ispmis-af .step7-chip{padding:6px 8px;font-size:11px;line-height:1.15;min-height:29px;border-radius:8px;white-space:normal;max-width:100%}
  #ispmis-af .step7-chip.selected{background:linear-gradient(135deg,#1554a0,#087fce)!important;color:#fff!important;border:1px solid #0879c9!important;box-shadow:0 2px 7px #0b5ca52b;font-weight:800}
  #ispmis-af .step7-count-grid .step7-field{margin:0;padding:6px}
  #ispmis-af .step7-count-grid .step7-chip{flex:1 0 18%;padding:5px 6px;min-height:29px;text-align:center}
  #ispmis-af .step7-count-grid>.step7-field:first-child{display:block!important;visibility:visible!important;opacity:1!important;min-width:0;min-height:58px;width:auto!important}
  #ispmis-af .step7-count-grid>.step7-field:first-child>.muted{display:block!important;visibility:visible!important;opacity:1!important}
  #ispmis-af .step7-count-grid>.step7-field:first-child>.step7-chips{display:flex!important;visibility:visible!important;opacity:1!important;flex-wrap:wrap}
  #ispmis-af .step7-count-grid>.step7-field:first-child .step7-chip{display:inline-flex!important;visibility:visible!important;opacity:1!important;min-width:29px;justify-content:center}
  #ispmis-af .step7-count-grid>.step7-field:first-child .step7-chip.selected{background:linear-gradient(135deg,#1554a0,#087fce)!important;color:#fff!important;border:1px solid #0879c9!important;box-shadow:0 2px 7px #0b5ca52b!important;font-weight:900!important}
  #ispmis-af .step7-count-grid>.step7-field:first-child .step7-chip.selected:after{content:"✓";font-size:10px;font-weight:900;margin-left:4px}
  #ispmis-af .step7-rule-details{margin-top:7px;padding-top:6px;border-top:1px solid #dce6f2}
  #ispmis-af .step7-rule-details>summary{display:flex;align-items:center;gap:6px;cursor:pointer;list-style:none;font-size:11px;font-weight:800;color:#24476d;padding:5px 2px}
  #ispmis-af .step7-rule-details>summary::-webkit-details-marker{display:none}
  #ispmis-af .step7-rule-details>summary:after{content:"＋";margin-left:auto;font-size:15px;color:#1680c5}
  #ispmis-af .step7-rule-details[open]>summary:after{content:"−"}
  #ispmis-af .step7-rule-details .step7-rule-list{padding:5px 2px 0}
  #ispmis-af[data-theme="carbon"] .card,#ispmis-af[data-theme="carbon"] .step7-field{background:#172638;border-color:#354b63;color:#e6eef9}
  #ispmis-af[data-theme="carbon"] label,#ispmis-af[data-theme="carbon"] .muted{color:#b8cbe0}
  #ispmis-af[data-theme="carbon"] input,#ispmis-af[data-theme="carbon"] select,#ispmis-af[data-theme="carbon"] textarea{background:#101d2b;color:#e6eef9;border-color:#405772}
  #ispmis-af[data-theme="carbon"] .step8-relation-card{background:#172638;border-color:#354b63}
  #ispmis-af[data-theme="sage"] .card,#ispmis-af[data-theme="sage"] .step7-field{background:#fbfefc;border-color:#d2e4d7}
  #ispmis-af[data-theme="sage"] .step8-relation-card{background:#f7fcf8;border-color:#d2e4d7}
  #ispmis-af[data-theme="frost"] .card,#ispmis-af[data-theme="frost"] .step7-field{background:#fbfdff;border-color:#d4e1f2}
  #ispmis-af[data-theme="frost"] .step8-relation-card{background:#f8fbff;border-color:#d4e1f2}
  @media(max-width:430px){#ispmis-af[data-current-step="8"]{width:calc(100vw - 16px)}#ispmis-af .body{padding:8px}#ispmis-af .step8-member-chip{font-size:10px}}

  #ispmis-af .step7-rule-details{margin:5px 0 7px;padding:4px 6px;border:1px solid #dce6f2;border-radius:9px;background:#f8fbff}
  #ispmis-af .step7-rule-details>summary{font-size:11px;padding:5px 2px}

  #ispmis-af .step7-field,#ispmis-af .chips{box-sizing:border-box;border:1px solid #d7e3f0;border-radius:10px;background:#fff;padding:7px;margin:5px 0;min-width:0}
  #ispmis-af .step7-field>.muted,#ispmis-af .chips>.muted{font-weight:800;color:#294b70;font-size:10px;margin:0 0 6px}
  #ispmis-af .step7-chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:4px}
  #ispmis-af .step7-chip,#ispmis-af .chips button{width:100%;min-width:0}
  #ispmis-af .ispmis-inline-more{display:grid;grid-template-columns:minmax(0,1fr) 30px;align-items:center;gap:5px}
  #ispmis-af .ispmis-inline-more>.muted{grid-column:1/-1}
  #ispmis-af .ispmis-inline-options{min-width:0}
  #ispmis-af .ispmis-inline-options>.chips{border:0;padding:0;margin:0;background:transparent}
  #ispmis-af .ispmis-inline-details{align-self:stretch;display:flex;align-items:center;justify-content:center;margin:0;padding:0;border:0;background:transparent}
  #ispmis-af .ispmis-inline-details>summary{display:flex;align-items:center;justify-content:center;list-style:none;cursor:pointer;width:28px;height:28px;border:1px solid #9bb8d5;border-radius:8px;background:#edf5fd;color:#155b98;font-size:19px;font-weight:900}
  #ispmis-af .ispmis-inline-details>summary::-webkit-details-marker{display:none}
  #ispmis-af .ispmis-inline-details[open]{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
  #ispmis-af .ispmis-inline-details[open]>.chips{margin:5px 0 0}
  #ispmis-af .step8-field{border:1px solid #d7e3f0;border-radius:10px;background:#fff;padding:7px;margin:5px 0}
  #ispmis-af .step8-field>label{display:block;margin:0 0 6px}
  #ispmis-af .step8-field .step8-choice-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(0,1fr));gap:5px}
  #ispmis-af .step8-field .step8-choice{min-width:0;width:100%;white-space:normal}


  #ispmis-af .chips:not(.ispmis-inline-more){display:flex;flex-wrap:wrap;gap:5px}
  #ispmis-af .chips:not(.ispmis-inline-more)>.muted{flex:0 0 100%}
  #ispmis-af .chips:not(.ispmis-inline-more)>button{flex:1 1 0}
  #ispmis-af .step7-chips{display:flex;flex-wrap:wrap;gap:5px}
  #ispmis-af .step7-chips>.step7-chip{flex:1 1 0}
  #ispmis-af .step8-field .step8-choice-grid{display:flex;flex-wrap:wrap;gap:5px}
  #ispmis-af .step8-field .step8-choice-grid>.step8-choice{flex:1 1 0}
  #ispmis-af .step8-field .ispmis-inline-details[open]{display:flex;flex-wrap:wrap}
  #ispmis-af .step8-field .ispmis-inline-details[open]>.step8-choice{flex:1 1 30%}


  /* v87: responsive choice buttons + bounded panel resize */
  #ispmis-af{
    display:flex;flex-direction:column;
    width:min(390px,calc(100vw - 20px));
    height:min(650px,88vh);
    min-width:min(310px,calc(100vw - 20px));
    min-height:280px;
    max-width:calc(100vw - 12px);max-height:88vh;
    resize:both;overflow:hidden;
  }
  #ispmis-af[data-current-step="8"]{width:min(410px,calc(100vw - 16px));}
  #ispmis-af>.body{flex:1 1 auto;min-height:0;max-height:none;overflow:auto;}
  #ispmis-af .step7-field>.step7-chips{
    display:grid!important;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:6px;width:100%;
  }
  #ispmis-af .step7-field>.step7-chips>.step7-chip{
    width:100%!important;min-width:0;min-height:38px;
    padding:8px 7px!important;font-size:12px!important;
    line-height:1.25;white-space:normal;word-break:normal;
    overflow-wrap:break-word;justify-content:center;text-align:center;
  }
  #ispmis-af .step7-field>.step7-chips>.step7-chip:only-child{grid-column:1/-1}
  #ispmis-af .ispmis-inline-options>.chips{
    display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));
    gap:6px;width:100%;
  }
  #ispmis-af .ispmis-inline-options>.chips>button{
    min-height:38px;padding:8px 7px;font-size:12px;
    white-space:normal;word-break:normal;overflow-wrap:break-word;
  }
  #ispmis-af .ispmis-inline-details[open]>.step7-chips{
    grid-column:1/-1;display:grid!important;
    grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;
  }
  #ispmis-af .ispmis-inline-details[open] .step7-chip{
    min-height:38px;padding:8px 7px!important;font-size:12px!important;
    white-space:normal;word-break:normal;overflow-wrap:break-word;
  }
  #ispmis-af .chips:not(.ispmis-inline-more){
    display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;
  }
  #ispmis-af .chips:not(.ispmis-inline-more)>button{
    min-height:36px;padding:7px;font-size:12px;
    white-space:normal;word-break:normal;overflow-wrap:break-word;
  }
  #ispmis-af .step8-field .step8-choice-grid{
    display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;
  }
  #ispmis-af .step8-field .step8-choice-grid>.step8-choice{
    width:100%;min-height:36px;padding:7px 6px!important;
    font-size:12px!important;white-space:normal;word-break:normal;overflow-wrap:break-word;
  }
  #ispmis-af .step8-field-relation .step8-choice{border-radius:999px!important}
  #ispmis-af .step8-field-literacy .step8-choice-grid{display:flex!important;flex-wrap:nowrap!important;gap:4px}
  #ispmis-af .step8-field-literacy .step8-choice-grid>.step8-choice{flex:1 1 0!important;width:0!important;min-width:0!important;padding:6px 2px!important;font-size:10px!important;white-space:nowrap!important}
  #ispmis-af .ispmis-inline-details>summary{min-width:34px;min-height:34px;}
  /* v88: independent saved dimensions for each portal step */
  #ispmis-af .step5-more-count{margin:2px 0 7px;padding:5px 7px;border:1px solid #dce6f2;border-radius:10px;background:#fff}
  #ispmis-af .step5-more-count>summary{display:flex;align-items:center;cursor:pointer;list-style:none;font-size:11px;font-weight:800;color:#24476d}
  #ispmis-af .step5-more-count>summary::-webkit-details-marker{display:none}
  #ispmis-af .step5-more-count[open]>.chips{margin:6px 0 2px}
  #ispmis-af .count-chips{display:flex!important;flex-wrap:nowrap!important;gap:7px!important;}
  #ispmis-af .count-chips>button{flex:0 0 30px!important;width:30px!important;height:30px!important;min-height:30px!important;padding:0!important;border-radius:50%!important;font-size:11px!important;display:inline-grid;place-items:center;}
  #ispmis-af #ispmis-af-fill{display:flex;flex-direction:column;min-height:100%;}
  #ispmis-af #ispmis-af-run{position:sticky;bottom:0;z-index:20;flex:0 0 auto;margin-top:auto;box-shadow:0 -4px 12px #f7faffcc,0 4px 12px #0b5ca538;}
  #ispmis-af[data-theme="carbon"] #ispmis-af-run{box-shadow:0 -4px 12px #111d2bcc,0 4px 12px #0008;}
  /* v98: male/female counts match the regular training-benefit buttons in one row */
  #ispmis-af .count-maleCount,#ispmis-af .count-femaleCount{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;align-items:stretch}
  #ispmis-af .count-maleCount>button,#ispmis-af .count-femaleCount>button{box-sizing:border-box!important;flex:none!important;width:100%!important;min-width:0!important;height:auto!important;min-height:26px!important;padding:4px 3px!important;border-radius:8px!important;font-size:10px!important;line-height:1.15!important;white-space:nowrap!important}
  /* v97: correct wall/floor button markup and give primary choices usable width */
  #ispmis-af .step7-field.ispmis-inline-more{display:block!important;min-width:0;margin:6px 0 8px;padding:8px!important;clear:both}
  #ispmis-af .step7-field.ispmis-inline-more>.muted{display:block!important;margin:0 0 6px!important}
  #ispmis-af .step7-field.ispmis-inline-more>.ispmis-inline-options{display:inline-block!important;vertical-align:middle;width:calc(100% - 34px);min-width:0}
  #ispmis-af .step7-field.ispmis-inline-more>.ispmis-inline-options>.step7-chips{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px!important;width:100%;min-width:0;overflow-x:auto;overflow-y:hidden;padding:1px 0 3px;margin:0}
  #ispmis-af .step7-field.ispmis-inline-more>.ispmis-inline-options>.step7-chips>.step7-chip{box-sizing:border-box;flex:1 0 auto!important;width:auto!important;min-width:54px!important;max-width:none;min-height:34px!important;padding:7px 13px!important;white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important}
  #ispmis-af .step7-field.ispmis-inline-more>.ispmis-inline-details{display:inline-flex!important;vertical-align:middle;align-items:center;justify-content:center;width:28px;margin:0 0 0 4px!important;padding:0;border:0;background:transparent}
  #ispmis-af .step7-field.ispmis-inline-more>.ispmis-inline-details>summary{display:grid;place-items:center;width:27px;height:27px;min-height:27px;min-width:27px;padding:0;border:1px solid #9bb8d5;border-radius:8px;background:#edf5fd;color:#155b98;font-size:18px;font-weight:800}
  #ispmis-af .step7-field.ispmis-inline-more>.ispmis-inline-details[open]{display:block!important;width:100%;margin-top:7px!important}
  #ispmis-af .step7-field.ispmis-inline-more>.ispmis-inline-details[open]>.step7-chips{display:flex!important;flex-wrap:wrap!important;gap:5px!important;width:100%;margin:0}
  #ispmis-af .step7-field.ispmis-inline-more>.ispmis-inline-details[open]>.step7-chip{flex:0 1 auto!important;width:auto!important;min-height:32px!important;padding:7px 11px!important;white-space:normal!important}
  @media(max-width:360px){
    #ispmis-af{min-width:calc(100vw - 12px);width:calc(100vw - 12px);}
    #ispmis-af .step7-field>.step7-chips,
    #ispmis-af .ispmis-inline-options>.chips,
    #ispmis-af .ispmis-inline-details[open]>.step7-chips{grid-template-columns:repeat(2,minmax(0,1fr));}
  }

  /* v86: restore readable option labels and remove unused button space */
  #ispmis-af .chips:not(.ispmis-inline-more)>button,
  #ispmis-af .step7-chips>.step7-chip,
  #ispmis-af .step8-field .step8-choice-grid>.step8-choice{
    box-sizing:border-box;width:auto!important;min-width:0;flex:1 1 0;
    white-space:normal;word-break:keep-all;overflow-wrap:normal;
  }
  #ispmis-af .ispmis-inline-options>.chips{display:flex;flex-wrap:nowrap;gap:4px}
  #ispmis-af .ispmis-inline-options>.chips>button{flex:1 1 0;width:auto!important;min-width:0}
  #ispmis-af .ispmis-inline-details[open]{
    grid-column:1/-1;display:grid!important;
    grid-template-columns:repeat(2,minmax(0,1fr));align-items:stretch;gap:5px;
  }
  #ispmis-af .ispmis-inline-details[open]>summary{grid-column:1/-1}
  #ispmis-af .ispmis-inline-details[open]>.step8-choice:last-child{grid-column:1/-1}
  #ispmis-af .ispmis-inline-details[open]>.chips{grid-column:1/-1;margin:0}
  #ispmis-af .ispmis-inline-details[open]>.chips .step7-chips{display:flex;flex-wrap:wrap}
  #ispmis-af .ispmis-inline-details[open]>.chips .step7-chip{flex:1 1 30%;width:auto!important}


  /* v81: compact alignment pass — CSS only */
  #ispmis-af .body{padding:7px;gap:0}
  #ispmis-af .tabs{grid-template-columns:1fr 1fr;gap:4px;padding:3px;margin-bottom:6px;border-radius:10px}
  #ispmis-af .tabs button{min-height:29px;padding:4px 7px;font-size:11px}
  #ispmis-af #ispmis-af-fill>.card:first-child{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);align-items:center;column-gap:8px;padding:7px 9px;margin:5px 0}
  #ispmis-af #ispmis-af-step{font-size:12px;line-height:1.25}
  #ispmis-af #ispmis-af-step-hint{font-size:10px;line-height:1.25;margin:0}
  #ispmis-af #ispmis-af-step-content{padding:8px;margin:5px 0;border-radius:11px}
  #ispmis-af #ispmis-af-step-content>b{display:block;font-size:12px;line-height:1.25;margin:0 0 3px}
  #ispmis-af #ispmis-af-step-content>.muted{font-size:10px;line-height:1.3;margin:0 0 5px!important}
  #ispmis-af .card{padding:8px;margin:5px 0;border-radius:11px}
  #ispmis-af label{font-size:10px;line-height:1.2;margin:5px 0 3px}
  #ispmis-af button{padding:5px 7px;min-height:27px;line-height:1.15;font-size:11px;border-radius:8px}
  #ispmis-af input,#ispmis-af select{padding:6px 8px;min-height:30px;font-size:11px;border-radius:8px}
  #ispmis-af .chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:3px 0 6px}
  #ispmis-af .chips>.muted{grid-column:1/-1;font-size:10px;line-height:1.2;margin:0 0 1px}
  #ispmis-af .chips button{width:100%;min-width:0;min-height:26px;padding:4px 3px;font-size:10px;line-height:1.15;white-space:normal;overflow-wrap:anywhere}
  #ispmis-af .step7-count-grid{gap:4px;margin:1px 0 5px}
  #ispmis-af .step7-field{padding:5px;margin:3px 0;border-radius:9px}
  #ispmis-af .step7-field>.muted{font-size:9px;line-height:1.2;margin-bottom:3px}
  #ispmis-af .step7-chips{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px}
  #ispmis-af .step7-chip{width:100%;min-width:0;min-height:24px;padding:4px 3px;font-size:9px;line-height:1.12;border-radius:7px;overflow-wrap:anywhere}
  #ispmis-af .step7-count-grid .step7-chip{min-height:25px;padding:4px 2px;font-size:10px}
  #ispmis-af .step7-rule-details{margin-top:4px;padding-top:4px}
  #ispmis-af .step7-rule-details>summary{font-size:10px;padding:4px 1px}
  #ispmis-af #ispmis-af-step1-tools{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5px;align-items:start;padding:7px;margin:5px 0;border:1px solid #dce6f2;border-radius:11px;background:linear-gradient(145deg,#fff,#f8fbff)}
  #ispmis-af #ispmis-af-step1-tools>label{grid-column:1/-1;margin:0;font-size:10px}
  #ispmis-af #ispmis-af-ocr{grid-column:1/-1;width:100%;height:48px!important;min-height:48px;padding:6px 8px!important;border:1px solid #cfdaea!important;border-radius:8px!important;font-size:11px;resize:vertical}
  #ispmis-af #ispmis-af-step1-tools>.row{grid-column:1/-1;gap:5px}
  #ispmis-af #ispmis-af-step1-tools>.row button{min-height:27px}
  #ispmis-af #ispmis-af-step1-tools>.card{grid-column:1/-1;margin:0;padding:6px 8px;background:#f4f8fd;box-shadow:none}
  #ispmis-af #ispmis-af-step1-tools>.card>b{font-size:10px}
  #ispmis-af #ispmis-af-profile-view{font-size:10px;line-height:1.3}
  #ispmis-af #ispmis-af-run{min-height:34px;padding:7px 9px;margin:4px 0;font-size:11px;border-radius:9px}
  #ispmis-af #ispmis-af-fill>p{font-size:9px;line-height:1.3;margin:4px 2px}
  #ispmis-af #ispmis-af-status{font-size:10px;line-height:1.25;margin-top:3px}
  #ispmis-af .step8-member-nav{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin:4px 0 5px}
  #ispmis-af .step8-member-chip{min-height:26px;padding:4px 2px;font-size:10px}
  #ispmis-af .step8-choice{min-height:25px;padding:4px 2px!important;font-size:10px!important}
  #ispmis-af .step8-relation-card{padding:5px;margin:4px 0}
  #ispmis-af .step8-member-fields{gap:3px;margin-top:3px}
  #ispmis-af .step8-member-fields label{margin:2px 0 1px;font-size:10px}
  #ispmis-af .step8-member-fields select{min-height:27px;padding:4px 6px;font-size:10px}
  #ispmis-af .step8-income-grid{gap:3px}
  #ispmis-af .step8-income-grid button{min-height:24px;padding:3px 1px;font-size:9px}
  #ispmis-af .step8-member-fill-top{min-height:31px;padding:6px;margin:5px 0 2px}
  #ispmis-af[data-theme="carbon"] #ispmis-af-step1-tools{background:#172638;border-color:#354b63}
  #ispmis-af[data-theme="carbon"] #ispmis-af-step1-tools>.card{background:#101d2b}
  @media(max-width:380px){
    #ispmis-af .chips{grid-template-columns:repeat(3,minmax(0,1fr))}
    #ispmis-af .step7-chips{grid-template-columns:repeat(3,minmax(0,1fr))}
    #ispmis-af #ispmis-af-fill>.card:first-child{grid-template-columns:1fr}
  }
  #ispmis-af .step7-inline-more-row .step7-chip{flex:0 0 auto!important;width:auto!important;min-width:0!important;min-height:28px!important;height:28px;padding:4px 11px!important;border-radius:999px!important;font-size:10px!important;line-height:1.1;white-space:nowrap!important;word-break:keep-all!important}
  #ispmis-af .step7-inline-more-row>.ispmis-inline-details{align-self:center;justify-self:end;margin:0;padding:0;border:0}
  #ispmis-af .step7-inline-more-row>.ispmis-inline-details>summary{width:26px;min-width:26px;min-height:26px;height:26px;padding:0;display:grid;place-items:center;border:1px solid #cbdced;border-radius:50%;background:#f1f6fc}
  #ispmis-af .step7-inline-more-row>.ispmis-inline-details[open]{grid-column:1/-1;display:block!important;width:100%;margin-top:4px}
  #ispmis-af .step7-inline-more-row>.ispmis-inline-details[open]>.step7-chips{width:100%;overflow-x:auto}


  /* v106: keep Step 7 room, asset and education choices inside each field box */
  #ispmis-af .step7-field>.step7-round-row.step7-round-assets{display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:4px!important;overflow:hidden!important;width:100%!important;box-sizing:border-box!important;padding:1px 0 2px!important}
  #ispmis-af .step7-field>.step7-round-row.step7-round-rooms{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;overflow:hidden!important;width:100%!important;box-sizing:border-box!important;padding:1px 0 2px!important}
  #ispmis-af .step7-field>.step7-round-row.step7-round-assets>.step7-chip,#ispmis-af .step7-field>.step7-round-row.step7-round-rooms>.step7-chip{width:100%!important;min-width:0!important;max-width:100%!important;height:32px!important;min-height:32px!important;padding:3px 2px!important;font-size:10px!important;line-height:1.1!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:clip!important;box-sizing:border-box!important}
  #ispmis-af .step7-field:has(.step7-education-row){width:100%!important;min-width:0!important;box-sizing:border-box!important}
  #ispmis-af .step7-field>.step7-education-row{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;overflow:hidden!important;width:100%!important;box-sizing:border-box!important;padding:1px 0 2px!important}
  #ispmis-af .step7-field>.step7-education-row>.step7-chip{width:100%!important;min-width:0!important;max-width:100%!important;flex:none!important;min-height:31px!important;height:31px!important;padding:3px 2px!important;font-size:10px!important;line-height:1.1!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:clip!important;box-sizing:border-box!important}

`;
  document.documentElement.appendChild(style);

  const panel = document.createElement("section");
  document.getElementById("ispmis-af")?.remove();
  panel.id = "ispmis-af";
  panel.dataset.theme = state.theme;
  panel.style.top = `${state.y}px`;
  if (state.x !== null) { panel.style.right = "auto"; panel.style.left = `${state.x}px`; }
  panel.innerHTML = `
    <header id="ispmis-af-drag"><span class="sanjid-brand-mark">S</span><span class="sanjid-brand-copy"><span class="sanjid-brand-line"><span id="ispmis-af-title">SANJID</span><span class="sanjid-version">v112</span></span><small>SMART AUTOFILL</small></span>
      <span id="ispmis-af-work-timer" title="OCR থেকে Submit পর্যন্ত কাজের সময়">--:--</span>
      <span id="ispmis-af-timer">00:00</span>
      <button id="ispmis-af-min" title="Minimize">−</button>
      <button id="ispmis-af-close" title="Close">×</button>
    </header>
    <div class="body" id="ispmis-af-body">
      <div class="tabs"><button data-tab="fill" class="primary">অটো-ফিল</button><button data-tab="settings">সেটিংস</button></div>
      <div id="ispmis-af-fill">
        <div class="card" id="ispmis-af-step-card"><b id="ispmis-af-step">ধাপ শনাক্ত হচ্ছে…</b><div id="ispmis-af-step-hint" class="muted">বর্তমান ধাপ অনুযায়ী টুলের অপশন দেখানো হবে।</div></div>
        <div id="ispmis-af-step-content" class="card" aria-live="polite"></div>
        <div id="ispmis-af-step1-tools">
          <label>NID / OCR থেকে পাওয়া লেখা (ঐচ্ছিক)</label>
          <textarea id="ispmis-af-ocr" style="width:100%;height:76px;padding:8px;border:1px solid #b9c5d4;border-radius:7px" placeholder="এখানে নিজের OCR text paste করুন"></textarea>
          <div class="row"><button id="ispmis-af-parse">তথ্য শনাক্ত</button><button id="ispmis-af-clear">মুছুন</button></div>
          <div class="card"><b>প্রোফাইল তথ্য</b><div id="ispmis-af-profile-view" class="muted">এখনো তথ্য যোগ করা হয়নি।</div></div>
        </div>
        <button class="primary" id="ispmis-af-run" style="width:100%">বর্তমান ধাপের AutoFill চালান</button>
        <p class="muted">CAPTCHA, NID যাচাই, ছবি/স্বাক্ষর আপলোড এবং Submit ম্যানুয়ালি করবেন। পূরণের পর সব তথ্য যাচাই করুন।</p>
        <div id="ispmis-af-status" class="muted" aria-live="polite"></div>
      </div>
      <div id="ispmis-af-settings" class="hidden">
        <div class="card"><b>সাধারণ সেটিংস</b>
          <label>থিম</label><select id="ispmis-af-theme"><option value="official">ISPMIS Official</option><option value="frost">Apple Frost</option><option value="carbon">Carbon OLED</option><option value="sage">Material Sage</option></select>
          <label>প্যানেলের আকার</label><div class="row"><button id="ispmis-af-smaller">− ছোট</button><button id="ispmis-af-reset-scale">100% Reset</button><button id="ispmis-af-bigger">+ বড়</button></div>
          <label>পোস্ট কোড</label><input data-default="postalCode">
          <label>গ্রাম/মহল্লা</label><input data-default="village">
          <label>ব্যাংক শাখা</label><select data-default="bankBranch"><option value="রূপগঞ্জ শাখা" selected>রূপগঞ্জ শাখা</option></select>
          <label>ডিফল্ট ধর্ম</label><input data-default="religion">
          <button class="primary" id="ispmis-af-save-settings" style="width:100%;margin-top:8px">সেভ করুন</button><div id="ispmis-af-save-confirm" class="muted" role="status" aria-live="polite" style="margin-top:6px"></div>
        </div>
        <details class="card" id="ispmis-af-rules-drop">
          <summary style="cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700">
            <span>AutoFill Rules</span><span id="ispmis-af-rules-count" class="muted">34/34</span>
          </summary>
          <div class="muted" style="margin:7px 0">সেটিংস ধাপ অনুযায়ী গ্রুপ করা হয়েছে। প্রতিটি গ্রুপের শিরোনাম দেখে সংশ্লিষ্ট ধাপের Rule নির্বাচন করুন।</div>
          <div id="ispmis-af-rules"></div>
          <button id="ispmis-af-reset-rules" style="width:100%;margin-top:8px">ডিফল্ট রুল রিসেট</button>
        </details>
      </div>
    </div>`;
  document.body.appendChild(panel);
  // Persist the resized dimensions separately for whichever portal step is active.
  if(typeof ResizeObserver!=="undefined"){
    let resizeSaveFrame=0;
    const sizeObserver=new ResizeObserver(()=>{
      if(resizeSaveFrame)return;
      resizeSaveFrame=requestAnimationFrame(()=>{
        resizeSaveFrame=0;
        const stepId=Number(panel.dataset.currentStep||0);
        if(!stepId || !panel.isConnected)return;
        const rect=panel.getBoundingClientRect();
        const width=panel.offsetWidth,height=panel.offsetHeight;
        if(width>0&&height>0){
          const old=state.stepSizes[stepId];
          if(!old||old.width!==width||old.height!==height){
            state.stepSizes[stepId]={width,height};
            save();
          }
        }
      });
    });
    sizeObserver.observe(panel);
  }
  const $ = s => panel.querySelector(s);
  const ruleNames = {
    marital:"বৈবাহিক অবস্থা", religion:"ডিফল্ট ধর্ম", addressSame:"ঠিকানা একই",
    accountOwner:"অ্যাকাউন্টের মালিকানা", bankBranch:"ব্যাংক শাখা", bankName:"ব্যাংকের নাম", maleCount:"পরিবারে পুরুষ সদস্য সংখ্যা", femaleCount:"পরিবারে নারী সদস্য সংখ্যা",
    transgenderCount:"পরিবারে হিজড়া সদস্য", socialAllowance:"সমাজসেবা অধিদপ্তর ভাতা",
    foreignMale:"বিদেশে পুরুষ সদস্য", foreignFemale:"বিদেশে নারী সদস্য", foreignTransgender:"বিদেশে হিজড়া সদস্য",
    trainingBenefit:"প্রশিক্ষণ বা আর্থিক সুবিধা", ethnic:"ক্ষুদ্র নৃগোষ্ঠী", residenceArea:"বাসস্থানটি কোথায়",
    houseOwnership:"বসতঘরের মালিকানা", separateKitchen:"পৃথক রান্নাঘর", separateDining:"পৃথক খাবার ঘর",
    roof:"খানার প্রধান ঘরের ছাদ", water:"খাবার পানির উৎস", cookingFuel:"রান্নার প্রধান জ্বালানি", lpg:"প্রতিমাসে এলপিজি গ্যাস",
    electricity:"বিদ্যুৎ লাইনের উৎস", land:"মোট জমির পরিমাণ", foreignResident:"বিদেশে অবস্থানরত",
    nonAgriWork:"অকৃষি শ্রমিক", diesel:"কৃষি কাজে ডিজেল", rooms:"মোট রুম/কক্ষ", memberReligion:"সদস্যের ধর্ম",
    health:"স্বাস্থ্য অবস্থা", govtJob:"সরকারি চাকরি / MPO", disability:"প্রতিবন্ধী",
    socialSecurity:"সামাজিক নিরাপত্তা ভাতা", socialTraining:"সমাজসেবা প্রশিক্ষণ/সুবিধা", householdCount:"খানার সদস্য সংখ্যা", childrenCount:"খানার শিশু সংখ্যা", headEducation:"খানা প্রধানের শিক্ষা", spouseEducation:"স্বামীর শিক্ষা", wall:"প্রধান ঘরের দেয়াল", toilet:"পায়খানা/টয়লেটের ধরন",
    educationBudget:"শিক্ষা খাত", keepOtherZero:"সঞ্চয়, ঋণ ও অন্যান্য ০ রাখা"
  };
  const valueNames = {
    marital:"বৈবাহিক অবস্থা", religion:"ধর্ম", accountOwner:"অ্যাকাউন্টের মালিকানা", bankBranch:"ব্যাংক শাখা", bankName:"ব্যাংকের নাম", maleCount:"পুরুষ সদস্য সংখ্যা", femaleCount:"নারী সদস্য সংখ্যা",
    transgenderCount:"হিজড়া সদস্য সংখ্যা", socialAllowance:"সমাজসেবা ভাতা", foreignMale:"বিদেশে পুরুষ",
    foreignFemale:"বিদেশে নারী", foreignTransgender:"বিদেশে হিজড়া", trainingBenefit:"প্রশিক্ষণ/আর্থিক সুবিধা",
    ethnic:"ক্ষুদ্র নৃগোষ্ঠী", residenceArea:"বাসস্থানের এলাকা", houseOwnership:"বসতঘরের মালিকানা",
    separateKitchen:"পৃথক রান্নাঘর", separateDining:"পৃথক খাবার ঘর", headEducation:"খানা প্রধানের শিক্ষা", spouseEducation:"স্বামীর শিক্ষা", roof:"খানার প্রধান ঘরের ছাদ", water:"পানির উৎস",
    cookingFuel:"রান্নার জ্বালানি", lpg:"এলপিজি গ্যাস", electricity:"বিদ্যুতের উৎস", land:"জমির পরিমাণ",
    foreignResident:"বিদেশে অবস্থান", nonAgriWork:"অকৃষি কাজ", diesel:"ডিজেল", rooms:"কক্ষ সংখ্যা", householdCount:"খানার সদস্য সংখ্যা", childrenCount:"খানার শিশু সংখ্যা", wall:"প্রধান ঘরের দেয়াল", toilet:"পায়খানা/টয়লেটের ধরন",
    health:"স্বাস্থ্য অবস্থা", govtJob:"সরকারি চাকরি/MPO", disability:"প্রতিবন্ধিতা",
    socialSecurity:"সামাজিক নিরাপত্তা ভাতা", socialTraining:"সমাজসেবা প্রশিক্ষণ", educationBudget:"শিক্ষা বাজেট"
  };
  const ruleOptions = {
    marital:["বিবাহিত","অবিবাহিত","বিধবা","তালাকপ্রাপ্ত"],
    addressSame:["হ্যাঁ","না"],
    religion:["ইসলাম","হিন্দু","বৌদ্ধ","খ্রিস্টান","অন্যান্য"],
    accountOwner:["নিজ","স্বামী/স্ত্রী","অন্য"],
    maleCount:["0","1","2","3","4","5","6"], femaleCount:["0","1","2","3","4","5","6"], transgenderCount:["0","1","2","3","4","5","6"],
    socialAllowance:["না","হ্যাঁ"], foreignMale:["0","1","2","3","4","5","6"],
    foreignFemale:["0","1","2","3","4","5","6"], foreignTransgender:["0","1","2","3","4","5","6"],
    trainingBenefit:["না","হ্যাঁ"],
    // Step 7: exact live portal options collected from the expanded Vuetify dropdowns.
    ethnic:["হ্যা","না"],
    residenceArea:["সিটি কর্পোরেশন","জেলা পৌরসভা/উপজেলার পৌরসভা/যে কোন পৌরসভায়","কেন্দ্রীয উপজেলায়/উপজেলা শহরে","ইউনিয়ন/পল্লী এলাকায়","ক্যান্টনমেন্ট বা সেনানিবাস"],
    houseOwnership:["নিজস্ব","ভাড়া (একক)","ভাড়া (সাবলেট)","বিনা ভাড়া","সরকারী খাস জমি/ আশ্রয়ন"],
    householdCount:["১","২","৩","৪","৫","৬","৭","৮","৯","১০"],
    childrenCount:["০","১","২","৩","৪","৫","৬","৭","৮","৯","১০"],
    headEducation:["ক্লাস ১-৫ এর মধ্যে","ক্লাস ৬-১২ এর মধ্যে","ক্লাস ১৩ এর উপরে","নিরক্ষর"],
    spouseEducation:["ক্লাস ১-৫ শ্রেণি পর্যন্ত","ক্লাস ৬-১২ শ্রেণি পর্যন্ত","ক্লাস ১৩ শ্রেণির বেশী","নিরক্ষর","স্বামী নেই/ প্রযোজ্য নয়"],
    separateKitchen:["হ্যা","না"], separateDining:["হ্যা","না"],
    roof:["টিন/কাঠ","বাঁশ/খড়","ইট/সিমেন্ট","ট্যালী"],
    wall:["টিন/কাঠের","খড়/বাঁশ","মাটির","ইট/সিমেন্ট","মিশ্র ইট/টিন/বাঁশ/কাঠ/মাটি"],
    water:["টিউবওয়েল","সাপ্লাই","ঝরনা/ছড়া/ঝিরি","বোতলজাত পানি","কূপ/কুয়া","পুকুর/নদী/খাল/লেক","বৃষ্টির পানি","ওয়াটার এটিএম বুথ (ড্রিংকওয়েল)"],
    cookingFuel:["খড়/পাতা/তুষ/ভূষি","কাঠ/খড়ি/লাকড়ি","কয়লা/চারকোল/শুকনো গোবর","কেরোসিন/প্যারাফিন","পেট্রোল/ডিজেল","বিদ্যুৎ","সাপ্লাই গ্যাস","এলপিজি গ্যাস","বায়োগ্যাস","অন্যান্য"],
    lpg:["০ কেজি","০৫ কেজি","১০ কেজি","১২ কেজি","১৫ কেজি","২০ কেজি","২৫ কেজি","৩০ কেজি","৩৫ কেজি","৪০ কেজি","৫০ কেজি"],
    toilet:["স্যানিটারি/ উন্নত ল্যাট্রিন","পিট/গর্ত","কাঁচা/ঝুলন্ত"],
    electricity:["জাতীয় গ্রিড","সৌরবিদ্যুৎ(সোলার)","বিদ্যুৎ সুবিধা নেই"],
    land:["০.৫০ একর বা তার কম","০.৫১-১.৫ একর পর্যন্ত","১.৫ একর বা তার বেশি","কোন জমি নেই"],
    foreignResident:["হ্যা","না"],
    nonAgriWork:["কৃষি খাতে শ্রম","অকৃষি খাতে শ্রম","শ্রমিক/দিনমজুর নেই"],
    diesel:["০ কেজি","১-৫ কেজি","৬-১০ কেজি","১১-১৫ কেজি","১৬-২০ কেজি","২১-২৫ কেজি","২৬-৩০ কেজি"],
    rooms:Array.from({length:20},(_,i)=>String(i+1)),
    memberReligion:["ইসলাম","হিন্দু","বৌদ্ধ","খ্রিস্টান","অন্যান্য"],
    health:["কর্মক্ষম","অসুস্থ","প্রতিবন্ধী"], govtJob:["না","হ্যাঁ"],
    disability:["না","হ্যাঁ"], socialSecurity:["না","হ্যাঁ"],
    socialTraining:["না","হ্যাঁ"], educationBudget:["0","500","1000","1500","2000"]
  };
  const escRule=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
  $("#ispmis-af-rules-count").textContent=Object.keys(ruleNames).length+"/"+Object.keys(ruleNames).length;
  const ruleStep={marital:2,religion:2,addressSame:4,maleCount:5,femaleCount:5,transgenderCount:5,socialAllowance:5,foreignMale:5,foreignFemale:5,foreignTransgender:5,trainingBenefit:5,accountOwner:6,bankBranch:6,bankName:6,ethnic:7,residenceArea:7,houseOwnership:7,separateKitchen:7,separateDining:7,roof:7,water:7,cookingFuel:7,lpg:7,electricity:7,land:7,foreignResident:7,nonAgriWork:7,diesel:7,rooms:7,householdCount:7,childrenCount:7,headEducation:7,spouseEducation:7,wall:7,toilet:7,memberReligion:8,health:8,govtJob:8,disability:8,socialSecurity:8,socialTraining:8,educationBudget:9,keepOtherZero:9};
  const ruleStepTitle={2:"ধাপ ২ — ব্যক্তিগত তথ্য",4:"ধাপ ৪ — যোগাযোগের তথ্য",5:"ধাপ ৫ — প্রোগ্রাম অনুযায়ী তথ্য",6:"ধাপ ৬ — ব্যাংক/এমএফএস তথ্য",7:"ধাপ ৭ — যোগ্যতার অন্যান্য তথ্য",8:"ধাপ ৮ — পারিবারিক তথ্য",9:"ধাপ ৯ — অর্থ ব্যবহার"};
  const groups={}; Object.entries(ruleNames).forEach(([k,n])=>{const id=ruleStep[k]||0;(groups[id]??=[]).push([k,n]);});
  $("#ispmis-af-rules").innerHTML=Object.entries(groups).sort((a,b)=>Number(a[0])-Number(b[0])).map(([id,items])=>'<section class="card"><b>'+(ruleStepTitle[id]||"অন্যান্য")+'</b><div class="muted">এই সেটিংস এই ধাপের AutoFill-এর জন্য।</div>'+items.map(([k,n])=>{
    const hasValue=Object.prototype.hasOwnProperty.call(state.values,k),valueLabel=valueNames[k]||n,current=String(state.values[k]??""),opts=ruleOptions[k]||[];
    const valueControl=hasValue?(opts.length?'<label>'+valueLabel+' — মান নির্বাচন</label><select data-rule="'+k+'" data-rule-value="'+k+'"><option value="">নির্বাচন করুন</option>'+((current&&!opts.includes(current)?[current,...opts]:opts).map(v=>'<option value="'+escRule(v)+'" '+(current===v?"selected":"")+'>'+escRule(v)+'</option>').join(""))+'</select>':'<label>'+valueLabel+' — মান</label><input data-rule="'+k+'" data-rule-value="'+k+'" value="'+escRule(current)+'" placeholder="মান লিখুন">'):'<div class="muted">এই রুলে আলাদা মান নেই</div>';
    return '<div class="card" style="margin:7px 0;padding:8px"><div class="rule" style="border:0;padding:0"><span>'+n+'</span><label style="display:flex;align-items:center;gap:5px;margin:0"><input type="checkbox" data-rule="'+k+'" '+(state.rules[k]?"checked":"")+'><b data-rule-state="'+k+'">'+(state.rules[k]?"ON":"OFF")+'</b></label></div>'+valueControl+'</div>';
  }).join("")+'</section>').join("");
  panel.querySelectorAll("[data-default]").forEach(el => el.value = state[el.dataset.default] || "");
  $("#ispmis-af-theme").value = state.theme;
  const renderProfile = () => {
    const p = state.profile;
    const items = [["নাম",p.nameBn],["Name",p.nameEn],["পিতা",p.fatherBn],["Father",p.fatherEn],["মাতা",p.motherBn],["Mother",p.motherEn],["জন্ম তারিখ",p.dob],["NID",p.nid]];
    $("#ispmis-af-profile-view").textContent = items.filter(x=>x[1]).map(x=>`${x[0]}: ${x[1]}`).join(" · ") || "এখনো তথ্য যোগ করা হয়নি।";
  };
  renderProfile();

  const memberFields = [
    ["nameBn","নাম (বাংলা)"],["nameEn","নাম (ইংরেজি)"],["fatherBn","পিতার নাম"],["motherBn","মাতার নাম"],["dob","জন্মতারিখ"],
    ["nid","জাতীয় পরিচিতি নম্বর"],["birthReg","জন্মনিবন্ধন নম্বর"],["relation","সম্পর্ক"],["gender","লিঙ্গ"],["marital","বৈবাহিক অবস্থা"],
    ["student","বর্তমানে শিক্ষার্থী"],["literacy","পড়তে লিখতে পারেন"],["education","শিক্ষাগত যোগ্যতা"],["occupation","জীবিকা / পেশা"],["annualIncome","বাৎসরিক আয়"]
  ];
  const memberOptions={relation:["স্বামী","পুত্র","কন্যা","পিতা","মাতা"],gender:["পুরুষ","নারী"],marital:["বিবাহিত","অবিবাহিত","বিধবা"],student:["হ্যাঁ","না"],literacy:["পড়তে ও লিখতে পারেন","শুধু পড়তে পারেন","কোনোটিই পারেন না"],education:["নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি","প্লে / নার্সারি / কেজি / প্রাক-প্রাথমিক","১ম শ্রেণির শিক্ষার্থী","১ম–৪র্থ শ্রেণি পাশ","৫ম/পিইসি/ইবতেদায়ী","৬ষ্ঠ–৭ম","অষ্টম শ্রেণি / জেএসসি / জেডিসি","৯ম","এসএসসি / দাখিল / ও-লেভেল","এইচএসসি / আলিম / এ-লেভেল","স্নাতক (সম্মান)","স্নাতকোত্তর / কামিল","পিএইচডি","এমবিবিএস/বিডিএস","নার্সিং/মিডওয়াইফারি","ইঞ্জিনিয়ারিং (বিএসসি+)","ডিপ্লোমা","উপানুষ্ঠানিক","অন্যান্য"],occupation:["কৃষিকাজ (শস্য/মৎস্য/প্রাণি/বন)","ব্যবসা","বেসরকারি চাকরি","সরকারি চাকরি","কৃষি/অকৃষি দিনমজুর","গার্মেন্টস কর্মী","রিকশা/ভ্যানচালক","পরিবহন শ্রমিক","হোটেল/রেস্টুরেন্ট কর্মী","গৃহকর্মী","ছাত্র/ছাত্রী","শিক্ষানবিশ","বেকার","অবসরপ্রাপ্ত/পেনশনভোগী","বয়স্ক/অক্ষম/অসুস্থ","গৃহিণী","প্রযোজ্য নয়(শিশুদের ক্ষেত্রে)","অন্যান্য"],health:["কর্মক্ষম","সম্পূর্ণ অক্ষম","আংশিক কর্মক্ষম","প্রতিবন্ধী"],annualIncome:["0","12000","24000","36000","48000","60000","120000","180000"]};
  const commonMemberKeys=["relation","gender","marital","student","literacy","education","occupation","annualIncome"];
  const memberOptionText=(key,value)=>key==="annualIncome"?({"0":"0","12000":"12k","24000":"24k","36000":"36k","48000":"48k","60000":"60k","120000":"120k","180000":"180k"}[String(value)]||String(value)):String(value);
  const memberLabels={relation:["সম্পর্ক","সদস্যের সাথে সম্পর্ক"],gender:["লিঙ্গ","লিঙ্গ নির্বাচন"],marital:["বৈবাহিক অবস্থা"],student:["বর্তমানে শিক্ষার্থী","শিক্ষার্থী কি না"],literacy:["পড়তে লিখতে পারেন","পড়তে ও লিখতে পারেন"],education:["শিক্ষাগত যোগ্যতা"],occupation:["জীবিকা","পেশা","জীবিকা / পেশা"],annualIncome:["বাৎসরিক আয়","বার্ষিক আয়"],nid:["জাতীয় পরিচিতি নম্বর","এনআইডি"],birthReg:["জন্মনিবন্ধন নম্বর"]};
  const renderMemberField=(m,i,key,label)=>{
    const value=String(m[key]??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;"),opts=memberOptions[key];
    return opts?'<label>'+label+'</label><select data-member-index="'+i+'" data-member-field="'+key+'"><option value="">নির্বাচন করুন</option>'+opts.map(v=>'<option value="'+v+'" '+(String(m[key]??"")===v?"selected":"")+'>'+memberOptionText(key,v)+'</option>').join("")+'</select>':'<label>'+label+'</label><input data-member-index="'+i+'" data-member-field="'+key+'" value="'+value+'" '+(key==="dob"?'placeholder="DD/MM/YYYY"':"")+'>';
  };
  function getHouseholdMemberCount() {
    const toNumber = value => {
      const normalized = String(value ?? "").trim().replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
      const n = Number(normalized);
      return Number.isFinite(n) && n > 0 ? Math.min(6, Math.max(1, n)) : 0;
    };
    // Prefer the most recently selected Step 7 value, but do not let an empty
    // quick value hide a valid saved value.
    return toNumber(state.quick?.householdCount) ||
      toNumber(state.values?.householdCount) ||
      Math.min(6, Math.max(1, state.familyMembers.length || 1));
  }
  function renderFamilyMembers() {
    const host=$("#ispmis-af-member-forms"); if(!host)return;
    const count=getHouseholdMemberCount();
    while(state.familyMembers.length<count)state.familyMembers.push({});
    state.familyMembers=state.familyMembers.slice(0,count);
    // Apply defaults only to unset fields; preserve every user selection.
    for(let i=1;i<count;i++){
      const m=state.familyMembers[i]||(state.familyMembers[i]={});
      const preset=i===1
        ? {relation:"স্বামী",gender:"পুরুষ",marital:"বিবাহিত",education:"নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি",literacy:"কোনোটিই পারেন না",occupation:"বেসরকারি চাকরি"}
        : {relation:"পুত্র",gender:"পুরুষ",marital:"অবিবাহিত",literacy:"পড়তে ও লিখতে পারেন",education:"৫ম/পিইসি/ইবতেদায়ী"};
      for(const [key,value] of Object.entries(preset)){
        if(m[key]===undefined||m[key]===null||m[key]==="")m[key]=value;
      }
    }
    if(state.selectedMember<0||state.selectedMember>=count)state.selectedMember=0;
    const nav=Array.from({length:count},(_,i)=>'<button type="button" class="step8-member-chip '+(state.selectedMember===i?'primary':'')+'" data-member-switch="'+i+'">'+(i===0?'সদস্য ১ (নিজ)':'সদস্য '+(i+1))+'</button>').join('');
    const active=state.selectedMember,m=state.familyMembers[active]||{};
    const choices=(key,label,items,cls='step8-choice-grid',moreItems=[])=>'<div class="step8-field step8-field-'+key+'"><label>'+label+'</label><div class="'+cls+'">'+items.map(item=>{const v=Array.isArray(item)?item[0]:item,t=Array.isArray(item)?item[1]:item;return '<button type="button" class="step8-choice '+(String(m[key]||"")===v?'primary':'')+'" data-member-choice="'+key+'" data-member-value="'+v+'">'+t+'</button>';}).join('')+(moreItems.length?'<details class="ispmis-inline-details"><summary aria-label="আরও শিক্ষাগত যোগ্যতা">⌄</summary>'+moreItems.map(item=>{const v=Array.isArray(item)?item[0]:item,t=Array.isArray(item)?item[1]:item;return '<button type="button" class="step8-choice '+(String(m[key]||"")===v?'primary':'')+'" data-member-choice="'+key+'" data-member-value="'+v+'">'+t+'</button>';}).join('')+'</details>':'')+'</div></div>';
    const education=[["নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি","নিরক্ষর"],["১ম–৪র্থ শ্রেণি পাশ","১ম-৪র্থ"],["এসএসসি / দাখিল / ও-লেভেল","এসএসসি"],["এইচএসসি / আলিম / এ-লেভেল","এইচএসসি"]];const educationMore=[["প্লে / নার্সারি / কেজি / প্রাক-প্রাথমিক","প্রে/নার্সারি"],["১ম শ্রেণির শিক্ষার্থী","১ম"],["৫ম/পিইসি/ইবতেদায়ী","৫ম/পিইসি"],["৬ষ্ঠ–৭ম","৬ষ্ঠ-৭ম"],["অষ্টম শ্রেণি / জেএসসি / জেডিসি","৮ম/জেএসসি"],["৯ম","৯ম"]];
    const occupation=active===0?[["গৃহিণী","গৃহিণী"],["বেসরকারি চাকরি","বেসরকারি চাকরি"],["গার্মেন্টস কর্মী","গার্মেন্টস শ্রমিক"]]:[["কৃষিকাজ (শস্য/মৎস্য/প্রাণি/বন)","কৃষি"],["দিনমজুর","দিনমজুর"],["ব্যবসা","ব্যবসা"],["বেসরকারি চাকরি","বেসরকারি চাকরি"],["গার্মেন্টস কর্মী","গার্মেন্টস শ্রমিক"],["ছাত্র/ছাত্রী","ছাত্র/ছাত্রী"],["গৃহিণী","গৃহিণী"]];
    const income=[["0","0"],["12000","12k"],["24000","24k"],["36000","36k"],["48000","48k"],["60000","60k"],["120000","120k"],["180000","180k"]];
    host.innerHTML='<div class="step8-member-nav">'+nav+'</div>'+
      (active===0?'':'<div class="step8-ocr-tools"><button type="button" data-copy-member-prompt="'+active+'">Prompt কপি</button><button type="button" data-paste-member-ocr="'+active+'">Paste</button><button type="button" data-clear-member-ocr="'+active+'">Clear</button></div><textarea data-member-ocr="'+active+'" class="step8-ocr-box" placeholder="সদস্য '+(active+1)+'-এর OCR লেখা Paste করুন"></textarea><button type="button" class="step8-ocr-submit" data-member-parse="'+active+'">OCR তথ্য বসাও</button>')+
      '<div class="step8-member-fields">'+
      (active===0?'':'<div class="step8-relation-card">'+choices("relation","সম্পর্ক",["স্বামী","পুত্র","কন্যা","পিতা","মাতা"],"step8-one-row")+choices("gender","লিঙ্গ",["পুরুষ","নারী"])+choices("marital","বৈবাহিক অবস্থা",["বিবাহিত","অবিবাহিত"])+'</div>')+
      (active>=1?choices("student","বর্তমানে শিক্ষার্থী",["হ্যাঁ","না"],"step8-two"):"")+
      choices("education","শিক্ষাগত যোগ্যতা",education,"step8-one-row",educationMore)+
      choices("literacy","পড়তে লিখতে পারেন",[["পড়তে ও লিখতে পারেন","পড়া+লেখা"],["শুধু পড়তে পারেন","শুধু পড়া"],["কোনোটিই পারেন না","কোনোটিই না"]])+
      choices("occupation","জীবিকা / পেশা",occupation,"step8-occupation-grid")+
      '<label>বাৎসরিক আয়</label><div class="step8-income-grid">'+income.map(([v,t])=>'<button type="button" class="step8-choice '+(String(m.annualIncome||"")===v?'primary':'')+'" data-income-value="'+v+'" data-income-member="'+active+'">'+t+'</button>').join('')+'</div>'+
      '<button type="button" class="primary step8-member-fill-top" data-member-fill="'+active+'">সদস্য '+(active+1)+'-এর নির্বাচিত তথ্য বসাও</button></div>';
  }
  async function fillFamilyCards(mode="common", selectedIndex=null) {
    // Open the Family Member accordion before accessing its controls.
    const familyPanel=document.querySelector('[data-family-card-tab="6"]');
    const familyHeader=familyPanel?.querySelector('.v-expansion-panel-header');
    if(familyPanel&&familyHeader?.getAttribute("aria-expanded")==="false"){
      familyHeader.click();
      await new Promise(resolve=>setTimeout(resolve,300));
    }
    // Let Vue/Vuetify activate the member inputs before filling them.
    await new Promise(resolve=>setTimeout(resolve,120));
    const cards=[...document.querySelectorAll('.fm-members-stack .fm-member-card')];
    if(!cards.length) return {ok:0,miss:['Step 8-এর সদস্য ফর্ম পাওয়া যায়নি']};
    if(cards.length>state.familyMembers.length){while(state.familyMembers.length<cards.length)state.familyMembers.push({});renderFamilyMembers();save();}
    if(cards.length!==state.familyMembers.length) return {ok:0,miss:['পোর্টালের '+cards.length+'টি সদস্য ফর্ম, সেভ করা আছে '+state.familyMembers.length+'টি — সদস্য সংখ্যা মিলিয়ে নিন']};
    let ok=0,miss=[];
    for(let i=0;i<cards.length;i++){
      const card=cards[i];
      const member=state.familyMembers[i]||{};
      const targets={
        nameBn:{labels:["সম্পূর্ণ নাম (বাংলা)","সম্পুর্ণ নাম বাংলায় লিখুন","সম্পূর্ণ নাম বাংলায় লিখুন"],value:member.nameBn},nameEn:{labels:["সম্পূর্ণ নাম (ইংরেজি)","সম্পূর্ণ নাম ইংরেজিতে লিখুন"],value:member.nameEn},fatherBn:{labels:["পিতার নাম (বাংলা)"],value:member.fatherBn},motherBn:{labels:["মাতার নাম (বাংলা)"],value:member.motherBn},dob:{labels:["জন্ম তারিখ"],value:member.dob},nid:{labels:["জাতীয় পরিচিতি নম্বর (এনআইডি)","জাতীয় পরিচিতি নম্বর","এনআইডি"],value:member.nid},relation:{labels:["খানাপ্রধানের সাথে সম্পর্ক"],value:member.relation},gender:{labels:["লিঙ্গ"],value:member.gender},marital:{labels:["বৈবাহিক অবস্থা"],value:member.marital},student:{labels:["বর্তমানে শিক্ষার্থী"],value:member.student,yesNo:true},literacy:{labels:["পড়তে লিখতে পারেন"],value:member.literacy},education:{labels:["শিক্ষাগত যোগ্যতা"],value:member.education},occupation:{labels:["জীবিকা/পেশা"],value:member.occupation},healthMember:{labels:["স্বাস্থ্য অবস্থা/কর্মক্ষমতা"],value:member.health},annualIncome:{labels:["বাৎসরিক আয়"],value:member.annualIncome},
        govtJob:{labels:['সরকারি চাকুরিজীবী/MPO ভুক্ত শিক্ষক কি-না'],value:state.values.govtJob,yesNo:true,common:true},
        disability:{labels:['সদস্য প্রতিবন্ধী কিনা'],value:state.values.disability,yesNo:true,common:true},
        socialSecurity:{labels:['সামাজিক নিরাপত্তা কর্মসূচির আওতাভুক্ত?'],value:state.values.socialSecurity,yesNo:true,common:true},
        socialTraining:{labels:['সমাজসেবা অধিদপ্তর থেকে কোনো প্রশিক্ষণ বা আর্থিক সুবিধা গ্রহণ করেছেন কি?'],value:state.values.socialTraining,yesNo:true,common:true},
        health:{labels:['স্বাস্থ্য অবস্থা'],value:state.values.health,common:true},memberReligion:{labels:['ধর্ম'],value:state.values.memberReligion,common:true}
      };
      for(const [key,item] of Object.entries(targets)){
        if(mode==="common"&&!item.common)continue;
        if(mode==="member"&&(item.common||i!==selectedIndex))continue;
        if(item.common&&!state.rules[key])continue;
        if(!String(item.value??'').trim())continue;
        const aliases=item.labels||[item.label];
        const lab=[...card.querySelectorAll('.fm-field-label,label,.v-label')].find(x=>aliases.some(a=>norm(x.textContent).includes(norm(a))));
        const scope=lab?.closest('[class*=col-],.v-input')||lab?.parentElement?.parentElement;
        if(!lab||!scope){miss.push('সদস্য '+(i+1)+': '+aliases[0]);continue;}
        scope.scrollIntoView?.({block:"center",behavior:"instant"});
        await new Promise(resolve=>setTimeout(resolve,90));
        const radios=[...scope.querySelectorAll('input[type=radio]')];
        if(radios.length){
          const wanted=item.yesNo?(/^(হ্যাঁ|হ্যা|yes|true|1)$/i.test(String(item.value))?'হ্যাঁ':'না'):String(item.value);
          const radio=radios.find(x=>{const l=x.id?card.querySelector('label[for="'+CSS.escape(x.id)+'"]'):x.closest('label');return norm(l?.textContent||x.value).includes(norm(wanted));});
          if(radio&&!radio.disabled){if(!radio.checked)radio.click();ok++;}else miss.push('সদস্য '+(i+1)+': '+aliases[0]);
          continue;
        }
        const select=scope.querySelector('select');
        if(select&&!select.disabled&&chooseControl(select,item.value)){ok++;await new Promise(resolve=>setTimeout(resolve,100));continue;}
        const trigger=scope.querySelector('.v-input.v-select [role=button][aria-haspopup=listbox]');
        if(trigger){
          let option=null;
          for(let attempt=0;attempt<3&&!option;attempt++){
            if(attempt===0||trigger.getAttribute("aria-expanded")!=="true")trigger.click();
            const readOptions=()=>[...document.querySelectorAll('.v-menu__content')].filter(visible).flatMap(menu=>[...menu.querySelectorAll('[role=option],.v-list-item,.v-list-item__title')]);
            let options=readOptions();
            if(!options.length)options=await new Promise(resolve=>{
              let done=false;
              const finish=items=>{if(done)return;done=true;observer.disconnect();clearTimeout(timer);resolve(items);};
              const observer=new MutationObserver(()=>{const found=readOptions();if(found.length)finish(found);});
              observer.observe(document.body,{childList:true,subtree:true,attributes:true});
              const timer=setTimeout(()=>finish(readOptions()),850);
              const immediate=readOptions();if(immediate.length)finish(immediate);
            });
            option=options.find(x=>norm(x.innerText||x.textContent)===norm(item.value))||options.find(x=>norm(x.innerText||x.textContent).includes(norm(item.value)));
            if(!option){if(trigger.getAttribute("aria-expanded")==="true")trigger.click();await new Promise(resolve=>setTimeout(resolve,120));}
          }
          if(option){option.click();await new Promise(resolve=>setTimeout(resolve,120));ok++;}else{miss.push('সদস্য '+(i+1)+': '+aliases[0]);}
          continue;
        }
        // Annual income and other free-entry fields are ordinary inputs in
        // the portal, not selects. Set their native value and fire Vue events.
        const input=scope.querySelector('input:not([type=hidden]):not([type=radio]):not([type=checkbox]),textarea');
        if(input&&!input.disabled&&!input.readOnly&&chooseControl(input,item.value)){ok++;await new Promise(resolve=>setTimeout(resolve,70));continue;}
        miss.push('সদস্য '+(i+1)+': '+aliases[0]);
      }
    }
    return {ok,miss};
  }
  function saveFamilyMemberInputs() {
    panel.querySelectorAll("[data-member-index][data-member-field]").forEach(el=>{
      const i=Number(el.dataset.memberIndex), key=el.dataset.memberField;
      if(state.familyMembers[i]) state.familyMembers[i][key]=el.value.trim();
    });
    save();
  }
  renderFamilyMembers();

  function extractOCR(raw) {
    const toEnglishDigits=x=>String(x).replace(/[০-৯]/g,d=>"০১২৩৪৫৬৭৮৯".indexOf(d));
    const p={},normalized=toEnglishDigits(raw);
    const lines=normalized.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    // OCR frequently inserts spaces or hyphens inside NID numbers. Extract
    // labelled NID first, then fall back to any 10/13/17 digit candidate.
    const nidLine=lines.find(line=>/(?:জাতীয়|জাতীয়|national|nid|পরিচিতি)/i.test(line));
    const candidates=(nidLine?[nidLine]:[]).concat(lines).flatMap(line=>[...line.matchAll(/(?:\d[\s-]*){10,17}/g)].map(m=>m[0].replace(/\D/g,"")));
    const nid=candidates.find(x=>[10,13,17].includes(x.length));
    const dateMatch=normalized.match(/(?:^|\D)(\d{1,2}[\/.-]\d{1,2}[\/.-]\d{4})(?=\D|$)/);
    if(nid)p.nid=nid;
    if(dateMatch)p.dob=dateMatch[1].replace(/[.-]/g,"/");
    const labelled=[
      [/^\s*নাম\s*[:：]\s*(.+)\s*$/i,"nameBn"],
      [/^\s*Name\s*[:：]\s*(.+)\s*$/i,"nameEn"],
      [/^\s*পিতা(?:র)?(?:\s+নাম)?\s*[:：]\s*(.+)\s*$/i,"fatherBn"],
      [/^\s*Father(?:'s)?(?:\s+Name)?\s*[:：]\s*(.+)\s*$/i,"fatherEn"],
      [/^\s*মাতা(?:র)?(?:\s+নাম)?\s*[:：]\s*(.+)\s*$/i,"motherBn"],
      [/^\s*Mother(?:'s)?(?:\s+Name)?\s*[:：]\s*(.+)\s*$/i,"motherEn"],
      [/^\s*(?:জাতীয় পরিচিতি নম্বর|জাতীয় পরিচিতি নম্বর|এনআইডি|NID(?:\s*(?:No|Number))?)\s*[:：-]?\s*(.+)\s*$/i,"nid"]
    ];
    for(const line of lines)for(const [re,key] of labelled){const m=line.match(re);if(m){const value=m[1].trim();p[key]=key==="nid"?value.replace(/\D/g,""):value;}}
    if(p.nid&&!([10,13,17].includes(p.nid.length)))delete p.nid;
    // Recover an NID even when OCR places its label and digits on separate lines.
    if(!p.nid){
      const all=normalized.replace(/[^0-9]/g,"");
      const match=all.match(/(?:\d{17}|\d{13}|\d{10})/);
      if(match)p.nid=match[0];
    }
    return p;
  }
  function parseOCR(raw){
    state.profile=extractOCR(raw);save();renderProfile();
    $("#ispmis-af-status").textContent="মূল আবেদনকারীর OCR তথ্য সংরক্ষিত।";
  }
  async function parseMemberOCR(index,raw){
    // Member 1 is already populated by the initial NID/OCR flow. Never touch it here.
    if(index===0){$("#ispmis-af-status").textContent="সদস্য ১-এর তথ্য অপরিবর্তিত রাখা হয়েছে।";return;}
    const p=extractOCR(raw),cards=[...document.querySelectorAll('.fm-members-stack .fm-member-card')],card=cards[index];
    if(!card){$("#ispmis-af-status").textContent="সদস্য "+(index+1)+"-এর আসল পোর্টাল ফর্ম পাওয়া যায়নি।";return;}
    const fields={
      nameBn:['সম্পূর্ণ নাম (বাংলা)','সম্পুর্ণ নাম বাংলায় লিখুন','সম্পূর্ণ নাম বাংলায় লিখুন'],
      nameEn:['সম্পূর্ণ নাম (ইংরেজি)','সম্পূর্ণ নাম ইংরেজিতে লিখুন'],
      fatherBn:['পিতার নাম (বাংলা)'],motherBn:['মাতার নাম (বাংলা)'],
      dob:['জন্ম তারিখ'],
      nid:['জাতীয় পরিচিতি নম্বর (এনআইডি)','জাতীয় পরিচিতি নম্বর','এনআইডি']
    };
    let ok=0,miss=[];
    for(const [key,labels] of Object.entries(fields)){
      if(!p[key])continue;
      let input=null;
      if(key==="nid"){
        // Use only the editable numeric NID input inside this exact member card.
        input=[...card.querySelectorAll('input[inputmode="numeric"][maxlength="17"]')]
          .find(el=>!el.disabled&&!el.readOnly);
      }else{
        const lab=[...card.querySelectorAll('.fm-field-label,label,.v-label')].find(x=>labels.some(t=>norm(x.textContent).includes(norm(t))));
        const scope=lab?.closest('[class*=col-],.v-input')||lab?.parentElement?.parentElement;
        input=scope?.querySelector('input:not([type=hidden]),textarea');
      }
      if(input&&!input.disabled&&!input.readOnly){setNative(input,p[key]);ok++;}
      else miss.push(labels[0]);
    }
    state.familyMembers[index]={...(state.familyMembers[index]||{}),...p};save();
    $("#ispmis-af-status").textContent="সদস্য "+(index+1)+": "+ok+"টি OCR তথ্য বসেছে।"+(p.nid?" NID "+p.nid.length+" ডিজিট শনাক্ত হয়েছে।":" NID শনাক্ত হয়নি—OCR লেখায় ১০/১৩/১৭ ডিজিটের নম্বর আছে কি না দেখুন।")+(miss.length?" পাওয়া যায়নি: "+miss.join(", "):"");
  }

  function norm(s){return (s||"").toLowerCase().normalize("NFC").replace(/[ঃ:：*]/g,"").replace(/য়/g,"য়").replace(/ীয়/g,"ীয়").replace(/\s+/g," ").trim();}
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
    const wanted=norm(label);
    const labs=[...document.querySelectorAll("label,.v-label,[aria-label]")].filter(l=>visible(l)&&norm(l.textContent||l.getAttribute("aria-label")||"").includes(wanted));
    for(const lab of labs){
      const id=lab.getAttribute("for"),linked=id?document.getElementById(id):null;
      if(linked&&!panel.contains(linked)&&visible(linked)&&chooseControl(linked,value))return true;
      const scope=lab.closest(".v-input,[class*=col-],.form-group,.form-field")||lab.parentElement?.parentElement||lab.parentElement;
      const field=scope?.querySelector('input:not([type=hidden]),textarea,select');
      if(field&&!panel.contains(field)&&visible(field)&&chooseControl(field,value))return true;
    }
    const candidates=[...document.querySelectorAll("input:not([type=hidden]),textarea,select")].filter(el=>!panel.contains(el)&&visible(el));
    const found=candidates.find(el=>norm(labelFor(el)).includes(wanted));
    return found?chooseControl(found,value):false;
  }
  let manualStepOverride = null;
  function detectStep() {
    const map=window.ISPMIS_PORTAL_MAP?.steps || [];
    const tabToStep = {"1":2,"9":3,"2":4,"3":5,"4":6,"5":7,"6":8,"10":9,"7":10,"11":11};
    const panels=[...document.querySelectorAll('.v-expansion-panel[data-family-card-tab]')];

    // Only a genuinely OPEN panel can determine the current step.
    // Vuetify leaves headers (and sometimes stale aria-expanded attributes)
    // mounted for collapsed panels, so do not fall back to the first visible
    // header. Require an expanded header AND a visible, non-zero content body.
    const current=panels.find(el=>{
      const header=el.querySelector('.v-expansion-panel-header');
      const body=el.querySelector('.v-expansion-panel-content');
      const expanded=el.getAttribute("aria-expanded")==="true" ||
        header?.getAttribute("aria-expanded")==="true";
      if(!expanded || !header || !body) return false;
      if(!header.getClientRects().length || !body.getClientRects().length) return false;
      if(body.offsetHeight<=0 || getComputedStyle(body).display==="none") return false;
      return true;
    });
    if(!current) return null;
    const tab=current.getAttribute("data-family-card-tab");
    if(tab==="0") {
      const heading=norm(current.querySelector('.v-expansion-panel-header')?.innerText||current.innerText||"");
      if(/যাচাইকরণ/.test(heading) || /যাচাইকরণের ধরন/.test(norm(current.innerText||""))) {
        manualStepOverride=null;
        return {id:1,title:"ধাপ ১ — যাচাইকরণ"};
      }
      return null;
    }
    const id=tabToStep[tab];
    if(id) {
      manualStepOverride=null;
      return map.find(step=>step.id===id)||{id,title:"ধাপ "+id};
    }

    // Fallback to the visible panel heading only; never infer from
    // active classes on hidden/collapsed panels.
    const heading=norm(current.querySelector('.v-expansion-panel-header')?.innerText||current.innerText||"");
    const step=map.find(item=>(item.keywords||[]).some(k=>heading.includes(norm(k))));
    if(step) { manualStepOverride=null; return step; }
    if(manualStepOverride!==null) return map.find(item=>item.id===manualStepOverride)||{id:manualStepOverride,title:"ধাপ "+manualStepOverride};
    return null;
  }
  const stepLabel = () => {const s=detectStep();return s?.title || "ধাপ নিশ্চিত নয় — নিজে মিলিয়ে নিন";};
  // v25 cache-bust release: keep step-1 verification guidance in the current bundle.
  const stepUiInfo = {
    1:{title:"যাচাইকরণ",hint:"ধাপ ১-এ মূল আবেদনকারীর OCR তথ্য থেকে নাম, NID ও জন্মতারিখ AutoFill হবে। CAPTCHA এবং যাচাইকরণ বাটনে AutoFill ক্লিক করবে না。",keys:[],detail:"NID থেকে পাওয়া OCR লেখা Paste করে “তথ্য শনাক্ত” চাপুন, তারপর “বর্তমান ধাপের AutoFill চালান” চাপুন। তথ্য বসার পর মিলিয়ে দেখে CAPTCHA ও যাচাইকরণ বাটন নিজে সম্পন্ন করুন。"},
    2:{title:"ব্যক্তিগত তথ্য",hint:"ধাপ ১-এর মূল আবেদনকারীর সংরক্ষিত তথ্য থেকে ব্যক্তিগত তথ্য পূরণ হবে। এই ধাপে OCR/Paste নেই।",keys:["marital","religion"],detail:"ধাপ ১-এ শনাক্ত করা নাম, পিতা-মাতা ও জন্মতারিখ এখানে বসবে। এই ধাপে কোনো OCR/Paste অপশন থাকবে না। মোবাইল নম্বর হাতে লিখুন; পোর্টাল-লকড তথ্য অপরিবর্তিত থাকবে。"},
    3:{title:"ছবি ও সনাক্তকরণ",hint:"ছবি/স্বাক্ষর নিজে আপলোড করুন।",keys:[],detail:"ছবি, স্বাক্ষর ও পরিচয়-সংক্রান্ত আপলোড ম্যানুয়ালি করুন।"},
    4:{title:"যোগাযোগের তথ্য",hint:"ঠিকানা ও যোগাযোগের তথ্য।",keys:[],detail:"পোস্ট কোড, গ্রাম/বাড়ি নম্বর এবং একই ঠিকানার নির্বাচন প্রয়োগ হবে। বাকি ঠিকানা/এলাকা ড্রপডাউন পোর্টালে নিজে যাচাই করুন।"},
    5:{title:"প্রোগ্রাম অনুযায়ী তথ্য",hint:"পরিবারের সদস্যসংখ্যা, প্রশিক্ষণ/আর্থিক সুবিধা ও বিদেশে থাকা সদস্যের তথ্য।",keys:["maleCount","femaleCount","transgenderCount","foreignMale","foreignFemale","foreignTransgender","trainingBenefit"],detail:"ধাপ ৫-এর আটটি প্রশ্নের উত্তর নির্বাচন করুন। মোবাইল ব্যাংকিংয়ের পছন্দও এখানে সংরক্ষিত থাকবে।"},
    6:{title:"ব্যাংক/এমএফএস তথ্য",hint:"ব্যাংকের নাম, শাখা ও অ্যাকাউন্টের মালিকানা।",keys:["bankName","bankBranch","accountOwner"],detail:"ব্যাংকের নাম ও শাখা পোর্টালের ড্রপডাউন থেকে নির্বাচন হবে।"},
    7:{title:"যোগ্যতার অন্যান্য তথ্য",hint:"পরিবার ও বসতবাড়ি-সংক্রান্ত যোগ্যতার তথ্য।",keys:["ethnic","residenceArea","houseOwnership","householdCount","childrenCount","separateKitchen","separateDining","headEducation","spouseEducation","roof","wall","water","cookingFuel","lpg","toilet","electricity","land","foreignResident","nonAgriWork","diesel","rooms"],detail:"প্রতিটি উত্তর যাচাই করে Settings → AutoFill Rules-এ ON করুন।"},
    8:{title:"ধাপ ৮ - পারিবারিক তথ্য",hint:"",keys:["health","govtJob","disability","socialSecurity","socialTraining","memberReligion"],detail:""},
    9:{title:"অর্থ ব্যবহার",hint:"পরিবারের বাজেট/অর্থ ব্যবহারের তথ্য।",keys:["educationBudget","keepOtherZero"],detail:"খাদ্য, চিকিৎসা, বাসস্থান, পোশাক, আয়বর্ধক ও শিক্ষা বরাদ্দ পোর্টালে প্রয়োগ হবে; মোট ২৫০০৳ যাচাই করুন।"},
    10:{title:"অতিরিক্ত তথ্য",hint:"অতিরিক্ত তথ্যের ধাপ।",keys:[],detail:"এই ধাপের ফিল্ড-ম্যাপিং এখনো যাচাই হয়নি; ম্যানুয়ালি পূরণ করুন।"},
    11:{title:"সম্মতি ও ঘোষণা",hint:"ঘোষণা পড়ে নিজে সম্মতি দিন।",keys:[],detail:"সম্মতি/ঘোষণার checkbox বা Submit স্বয়ংক্রিয়ভাবে করা হবে না।"}
  };
  let lastUiStep=null;
  function updateStepUi(step){
    const id=step?.id||0, info=stepUiInfo[id];
    $("#ispmis-af-step").textContent=step?.title||"ধাপ নিশ্চিত নয় — নিজে মিলিয়ে নিন";
    $("#ispmis-af-step-hint").textContent=info?.hint||"পোর্টালের বর্তমান ধাপ নিশ্চিত করা যায়নি।";
    $("#ispmis-af-step-hint").classList.toggle("hidden",id===8);
    $("#ispmis-af-step-card").classList.toggle("hidden",[1,7].includes(id));
    if(id===5){$("#ispmis-af-step").textContent="বর্তমান ধাপ: প্রোগ্রাম অনুযায়ী তথ্য";$("#ispmis-af-step-hint").classList.add("hidden");}
    const previousStep=Number(panel.dataset.currentStep||0);
    if(previousStep && previousStep!==id){state.stepSizes[previousStep]={width:panel.offsetWidth,height:panel.offsetHeight};save();}
    panel.dataset.currentStep=String(id);
    if(previousStep!==id){const saved=state.stepSizes[id];panel.style.width=(saved?.width|| (id===8?410:390))+"px";panel.style.height=(saved?.height||650)+"px";}
    $("#ispmis-af-step1-tools").classList.toggle("hidden",id!==1);
    const content=$("#ispmis-af-step-content");
    if(!info){content.textContent="ধাপ শনাক্ত না হওয়া পর্যন্ত AutoFill চালানো হবে না।";lastUiStep=0;return;}
    const active=info.keys.filter(k=>state.rules[k]);
    const rows=active.map(k=>'<div class="muted">✓ '+(ruleNames[k]||k)+': '+(String(state.values[k]??"")||"মান সেট করা হয়নি")+'</div>').join("");
    const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
    const chips=(key,label,vals)=>'<div class="muted">'+label+'</div><div class="chips '+(["maleCount","femaleCount","transgenderCount","foreignMale","foreignFemale","foreignTransgender"].includes(key)?"count-chips count-"+key:(key==="mfs"?"step5-mfs":""))+'">'+vals.map(v=>'<button type="button" class="chip '+((Array.isArray(state.quick[key])?state.quick[key].includes(v):state.quick[key]===v)?'selected':'')+'" data-pick="'+key+'" data-value="'+esc(v)+'">'+esc(v)+'</button>').join("")+'</div>';
    const short7={headEducation:["১-৫","৬-১২","১৩+","নিরক্ষর"],spouseEducation:["১-৫","৬-১২","১৩+","নিরক্ষর","প্রযোজ্য নয়"],floor:["ঢালাই","টাইলস","মাটি","কাঠ","বাঁশ/চাটাই"],roof:["টিন","বাঁশ/খড়","সিমেন্ট","ট্যালি"],wall:["টিন","খড়/বাঁশ","মাটি","সিমেন্ট","মিশ্র"],assets:["ফোন","পাখা","খাট","ফ্রিজ","টিভি"]};const chips7=(key,label,vals)=>{const picked=state.quick?.[key]??state.values?.[key]??"";return '<div class="step7-field"><div class="muted">'+label+'</div><div class="step7-chips '+(["rooms","assets"].includes(key)?"step7-round-row step7-round-"+key:(["headEducation","spouseEducation"].includes(key)?"step7-education-row":""))+'">'+vals.map((item,i)=>{const v=Array.isArray(item)?item[0]:item,shown=Array.isArray(item)?item[1]:(short7[key]?.[i]??v);return '<button type="button" title="'+esc(v)+'" aria-label="'+esc(shown)+'" class="chip step7-chip '+((Array.isArray(picked)?picked.includes(v):(["householdCount","childrenCount"].includes(key)?String(picked).replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d)))===String(v).replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d))):String(picked)===String(v)))?'selected':'')+'" data-pick="'+key+'" data-value="'+esc(v)+'">'+esc(shown)+'</button>';}).join("")+'</div></div>';};
    const chips7More=(key,label,mainVals,moreVals,moreLabel)=>{const base=chips7(key,label,mainVals),extra=chips7(key,moreLabel,moreVals);const buttons=x=>{const m=x.match(/<div class="step7-chips[^"]*">([\s\S]*?)<\/div><\/div>$/);return m?m[1]:"";};return '<div class="step7-field ispmis-inline-more"><div class="muted">'+label+'</div><div class="ispmis-inline-options"><div class="step7-chips">'+buttons(base)+'</div></div><details class="ispmis-inline-details"><summary aria-label="'+moreLabel+'">⌄</summary><div class="step7-chips">'+buttons(extra)+'</div></details></div>';};
    const select=(key,label,vals)=>{const current=String(state.quick?.[key]??state.values?.[key]??"");return '<label>'+label+'</label><select data-quick="'+key+'"><option value="">নির্বাচন করুন</option>'+vals.map(v=>'<option value="'+esc(v)+'" '+(current===v?'selected':'')+'>'+esc(v)+'</option>').join("")+'</select>';};
    let controls="";
    // OCR/Paste belongs only to Step 1 and individual member cards in Step 8.
    if(id===3) controls='<div class="notice">ছবি, স্বাক্ষর, বাড়ির ছবি ও পরিচয় যাচাই নিজে সম্পন্ন করুন।</div>';
    if(id===4) controls='<label>পোস্ট কোড</label><input data-quick="postalCode" value="'+esc(state.quick?.postalCode??state.postalCode)+'"><label>গ্রাম/মহল্লা</label><input data-quick="village" value="'+esc(state.quick?.village??state.village)+'">'+chips("addressSame","তথ্য সংগ্রহের ঠিকানা একই",["হ্যাঁ","না"]);
    if(id===5) controls=chips("maleCount","পরিবারে পুরুষ সদস্য সংখ্যা",["0","1","2","3"])+chips("femaleCount","পরিবারে নারী সদস্য সংখ্যা",["1","2","3","4"])+'<details class="step7-rule-details step5-more-count"><summary>＋ আরও</summary>'+chips("transgenderCount","পরিবারে হিজড়া সদস্য সংখ্যা",["1","2","3","4"])+chips("trainingBenefit","সমাজসেবা অধিদপ্তরের প্রশিক্ষণ/আর্থিক সুবিধা",["না","হ্যাঁ"])+"</details>"+chips("mfs","মোবাইল ব্যাংকিং হিসাব",["বিকাশ","নগদ","রকেট","উপায়","নেই"])+'<div class="chips ispmis-inline-more"><div class="muted">বিদেশে থাকা সদস্য সংখ্যা</div><div class="ispmis-inline-options">'+chips("foreignMale","বিদেশে পুরুষ সদস্য সংখ্যা",["0","1","2","3","4","5","6"])+'</div><details class="ispmis-inline-details"><summary aria-label="বিদেশে নারী ও হিজড়া সদস্যের অপশন দেখুন">⌄</summary>'+chips("foreignFemale","বিদেশে নারী সদস্য সংখ্যা",["0","1","2","3","4","5","6"])+chips("foreignTransgender","বিদেশে হিজড়া সদস্য সংখ্যা",["0","1","2","3","4","5","6"])+"</details></div>";
    if(id===6) controls='<div class="notice">ব্যাংকের নাম অপরিবর্তিত থাকবে। ব্যাংক শাখার নাম পোর্টালের dropdown থেকে একটি উপলব্ধ option নির্বাচন হবে।</div>'+chips("accountOwner","অ্যাকাউন্টের মালিকানা",["নিজ","স্বামী/স্ত্রী","অন্য"]);
    if(id===7) controls='<div class="step7-count-grid">'+chips7("householdCount","খানার সদস্য সংখ্যা *",ruleOptions.householdCount.slice(0,6))+chips7("childrenCount","খানার শিশু সংখ্যা *",ruleOptions.childrenCount.slice(0,4))+'</div>'+chips7("headEducation","খানা প্রধানের শিক্ষা (সর্বোচ্চ ডিগ্রি সম্পন্ন)",ruleOptions.headEducation)+chips7("spouseEducation","স্বামীর শিক্ষা (সর্বোচ্চ ডিগ্রি সম্পন্ন)",ruleOptions.spouseEducation)+chips7More("floor","খানার প্রধান বসতঘরের মেঝে/ফ্লোর (একাধিক নির্বাচন)",[["ঢালাই","ঢালাই"],["মাটি","মাটি"]],[["টাইলস","টাইলস/মোজাইক"],["কাঠ","কাঠ"],["বাঁশ/চাটাই","বাঁশ/চাটাই/তালগাছ/সুপারি গাছের গুড়ি"]],"মেঝের অন্যান্য উপকরণ")+chips7More("roof","খানার প্রধান ঘরের ছাদ",[["টিন/কাঠ","টিন/কাঠ"],["ইট/সিমেন্ট","ইট/সিমেন্ট"]],[["বাঁশ/খড়","বাঁশ/খড়"],["ট্যালী","ট্যালী"]],"ছাদের অন্যান্য উপকরণ")+chips7More("wall","খানার প্রধান ঘরের দেয়াল",[["ইট/সিমেন্ট","সিমেন্ট"],["মাটির","মাটি"],["টিন/কাঠের","টিন"]],[["খড়/বাঁশ","খড়/বাঁশ"],["মিশ্র ইট/টিন/বাঁশ/কাঠ/মাটি","মিশ্র"]],"দেয়ালের অন্যান্য উপকরণ")+chips7("assets","খানার মালিকানাধীন পরিসম্পদ (একাধিক নির্বাচন)",["মোবাইল ফোন","বৈদ্যুতিক পাখা","খাট","রেফ্রিজারেটর/ওভেন/ওয়াশিং মেশিন","টেলিভিশন"])+'<button type="button" data-more-assets="1" style="padding:4px 9px;font-size:11px;margin:0 0 6px">'+(state.quick?.moreAssets?"− কম দেখুন":"＋ আরও সম্পদ")+'</button>'+(state.quick?.moreAssets?chips7("assets","অন্যান্য সম্পদ (একাধিক নির্বাচন)",["কম্পিউটার/ল্যাপটপ","গাড়ী","মোটর সাইকেল","ক্যামেরা","কার্পেট","কৃষি সেচের পাওয়ার পাম্প","সোলার প্যানেল","সোফা সেট","ডাইনিং টেবিল","আলমারি/ওয়ারড্রব /শোকেস/ ড্রেসিং টেবিল","পাওয়ার টিলার","টিউবওয়েল","নৌকা","সাইকেল/রিকশা","হিটার/ইনডাকশন চুলা","ভিসিআর/ভিসিপি/ডিশ সংযোগ"]):'')+chips7("rooms","খানায় মোট রুম/কক্ষ সংখ্যা",ruleOptions.rooms.slice(0,3));
    if(id===8) controls=`<div class="card" id="ispmis-af-family-manager"><div id="ispmis-af-member-forms"></div></div>`;
    if(id===9) { const e=state.expense||{food:650,medical:400,housing:550,clothing:400,income:500,education:0,savings:0}; const keys=["food","medical","savings","education","income","housing","clothing"]; const sum=keys.reduce((a,k)=>a+(Number(e[k])||0),0); controls='<div class="row" style="gap:6px;margin:8px 0"><button type="button" data-expense-preset="df">DF</button><button type="button" data-expense-preset="stu">STU</button><button type="button" data-expense-preset="mix">MIX</button></div><div class="notice">মোট লক্ষ্য ২৫০০৳ · বর্তমান যোগফল '+sum+'৳</div>'+[["food","খাদ্য"],["medical","চিকিৎসা"],["savings","সঞ্চয়"],["education","সন্তানের শিক্ষা"],["income","আয়বর্ধক কর্মসূচি"],["housing","বাসস্থান"],["clothing","পোশাক"]].map(x=>'<label>'+x[1]+' (৳)</label><input type="number" min="0" step="50" data-expense="'+x[0]+'" value="'+(Number(e[x[0]])||0)+'">').join("")+'<div class="notice '+(sum===2500?'good':'warn')+'">'+(sum===2500?'হিসাব ঠিক আছে।':'মোট ২৫০০৳ করতে বরাদ্দ সমন্বয় করুন।')+'</div>'; }
    if(id===10) controls='<div class="notice">অতিরিক্ত তথ্য এই সংস্করণে ম্যানুয়ালি পূরণ করুন।</div>';
    if(id===11) controls='<div class="notice">ঘোষণা পড়ে নিজে সম্মতি দিন; AutoFill সম্মতি বা Submit করবে না।</div>';
    content.innerHTML=(id===8?'':'<b>বর্তমান ধাপ: '+info.title+'</b><div class="muted" style="margin-top:5px">'+info.detail+'</div>')+controls+(info.keys.length?'<details class="step7-rule-details"><summary>সংশ্লিষ্ট ON Rules ('+active.length+'/'+info.keys.length+')</summary><div class="step7-rule-list">'+(rows||'<div class="muted">কোনো Rule ON নেই। Settings থেকে প্রয়োজনীয় Rule চালু করুন।</div>')+'</div></details>':"");
    // content.innerHTML recreates the member host on every UI refresh.
    // Always re-render its controls, not only on the first entry to Step 8.
    if(id===8){const count=getHouseholdMemberCount();while(state.familyMembers.length<count)state.familyMembers.push({});state.familyMembers=state.familyMembers.slice(0,count);if(state.selectedMember>=count)state.selectedMember=0;save();renderFamilyMembers();}
    if(lastUiStep!==id) {
      $("#ispmis-af-status").textContent="এখন "+info.title+" ধাপের টুল দেখানো হচ্ছে।";
      lastUiStep=id;
    }
  }
  let lastTickStep=null;
  let workStartedAt=null,workStoppedAt=null;
  function renderWorkTimer(){const el=$("#ispmis-af-work-timer");if(!el)return;if(workStartedAt===null){el.textContent="--:--";el.classList.add("idle");el.classList.remove("over");return;}const elapsed=Math.max(0,Math.floor(((workStoppedAt??Date.now())-workStartedAt)/1000));el.textContent=String(Math.floor(elapsed/60)).padStart(2,"0")+":"+String(elapsed%60).padStart(2,"0");el.classList.remove("idle");el.classList.toggle("over",elapsed>240);}
  function startWorkTimer(){if(workStartedAt===null){workStartedAt=Date.now();workStoppedAt=null;renderWorkTimer();}}
  function stopWorkTimer(){if(workStartedAt!==null&&workStoppedAt===null){workStoppedAt=Date.now();renderWorkTimer();}}
  function tick(){const sec=Math.max(0,Math.floor((Date.now()-state.startedAt)/1000));$("#ispmis-af-timer").textContent=String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");renderWorkTimer();const step=detectStep(),id=step?.id||0;if(id!==lastTickStep){lastTickStep=id;updateStepUi(step);}}
  // Timer-only updates: observing document.body here would observe
  // our own panel text updates and can create a recursive mutation loop.
  tick();
  const timer=setInterval(tick,1000);
  // Steps 7 and 8: refresh immediately after the portal accordion header is clicked.
  // This avoids waiting for the one-second timer or needing a second click.
  document.addEventListener("submit",()=>stopWorkTimer(),true);
  document.addEventListener("click",e=>{const target=e.target.closest?.("button,[role=button],input[type=submit]");const label=(target?.innerText||target?.textContent||target?.value||"").trim();if(target&&(target.type==="submit"||/(জমা|submit|চূড়ান্ত|চূড়ান্ত|আবেদন সম্পন্ন|সংরক্ষণ|save)/i.test(label)))stopWorkTimer();},true);
  document.addEventListener("click",e=>{
    const header=e.target.closest?.('.v-expansion-panel[data-family-card-tab="5"] .v-expansion-panel-header, .v-expansion-panel[data-family-card-tab="6"] .v-expansion-panel-header');
    if(!header || panel.contains(header))return;
    const refresh=()=>{
      const step=detectStep();
      if(step && (step.id===7 || step.id===8))updateStepUi(step);
    };
    setTimeout(refresh,100);
    setTimeout(refresh,240);
  },true);
  const observer=new MutationObserver(records=>{
    if(records.some(record=>!panel.contains(record.target))){const step=detectStep();if((step?.id||0)!==lastUiStep)updateStepUi(step);}
  });
  observer.observe(document.body,{subtree:true,childList:true,attributes:true,characterData:true});
  window.__ISPMIS_AF_CLEANUP__ = () => {
    clearInterval(timer);
    observer.disconnect();
    panel.remove(); style.remove();
    window.__ISPMIS_AF_STARTED__ = false;
    window.__ISPMIS_AF_PANEL__ = null;
    window.__ISPMIS_AF_CLEANUP__ = null;
  };
  window.__ISPMIS_AF_PANEL__ = panel;


  // Portal Step 2 (ব্যক্তিগত তথ্য): copy applicant/parent data from OCR.
  // The ধাপ ১-এর NID verification is a prerequisite before portal step ২ and is NEVER filled here.
  function findLabeledField(label) {
    const labs=[...document.querySelectorAll("label")].filter(l=>visible(l)&&norm(l.textContent)===norm(label));
    for(const lab of labs){
      const scope=lab.closest('[class*="col-"]')||lab.parentElement?.parentElement;
      const field=scope?.querySelector('input:not([type="hidden"]),textarea');
      if(field && !panel.contains(field) && visible(field)) return field;
    }
    return null;
  }
  function findVerificationField(card,labels){
    for(const lab of [...(card?.querySelectorAll("label,.v-label")||[])]){
      const t=norm(lab.textContent||"");if(!labels.some(x=>t===norm(x)||t.includes(norm(x))))continue;
      const id=lab.getAttribute("for"),byId=id?document.getElementById(id):null;
      if(byId&&/^(INPUT|TEXTAREA|SELECT)$/.test(byId.tagName)&&!["radio","checkbox"].includes(byId.type))return byId;
      const scope=lab.closest(".v-text-field,[class*='col-']")||lab.parentElement?.parentElement;
      const field=scope?.querySelector("input:not([type=hidden]):not([type=radio]):not([type=checkbox]),textarea");
      if(field)return field;
    }return null;
  }
  function fillVerification(){
    const cards=[...document.querySelectorAll('[data-family-card-tab="0"]')];
    const card=cards.find(el=>/যাচাইকরণের ধরন/.test(norm(el.innerText||""))&&/জন্ম তারিখ/.test(norm(el.innerText||"")))||document;
    const p=state.profile||{},targets=[
      ["nameBn",["সম্পূর্ণ নাম (বাংলা)","সম্পূর্ণ নাম বাংলায়","সম্পূর্ণ নাম বাংলায়"]],
      ["nameEn",["সম্পূর্ণ নাম (ইংরেজি)","সম্পূর্ণ নাম ইংরেজিতে"]],
      ["nid",["জাতীয় পরিচিতি নম্বর (এনআইডি)","জাতীয় পরিচিতি নম্বর","এনআইডি"]],
      ["dob",["জন্ম তারিখ","জন্মতারিখ"]]
    ];let filled=0,missed=[];
    for(const [key,labels] of targets){const value=String(p[key]||"").trim();if(!value)continue;
      // NID type is selected by a radio; the actual NID number input is the
      // visible text-like field between the English-name field and DOB field.
      // Resolve by rendered form order, never by Vue's changing input-NN IDs.
      let field=null;
      if(key==="nid"){
        const nameEn=findVerificationField(card,["সম্পূর্ণ নাম (ইংরেজি)","সম্পূর্ণ নাম ইংরেজিতে"]);
        const dobField=findVerificationField(card,["জন্ম তারিখ","জন্মতারিখ"]);
        const candidates=[...(card.querySelectorAll('input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]),textarea'))]
          .filter(el=>visible(el)&&!el.disabled&&!el.readOnly&&["text","tel","number",""].includes((el.type||"").toLowerCase()));
        if(nameEn){
          const afterName=candidates.filter(el=>!!(nameEn.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_FOLLOWING));
          field=afterName.find(el=>!dobField||!!(el.compareDocumentPosition(dobField)&Node.DOCUMENT_POSITION_FOLLOWING))||null;
        }
        // Label-based lookup remains a fallback for portal markup variants.
        if(!field)field=findVerificationField(card,labels);
      }else{
        field=findVerificationField(card,labels);
      }
      if(!field){missed.push(labels[0]);continue;}if(field.disabled||field.readOnly){missed.push(labels[0]+" (লকড)");continue;}
      setNative(field,key==="dob"?value.replace(/[.-]/g,"/"):value);filled++;
    }return {filled,missed};
  }
  async function chooseVuetifyByLabel(label,value) {
    if(!value) return false;
    const labs=[...document.querySelectorAll("label")].filter(l=>visible(l)&&norm(l.textContent)===norm(label));
    for(const lab of labs){
      const scope=lab.closest('[class*="col-"]')||lab.parentElement?.parentElement;
      const select=scope?.querySelector('.v-input.v-select [role="button"][aria-haspopup="listbox"]');
      if(!select) continue;
      select.click();
      await new Promise(resolve=>setTimeout(resolve,90));
      const menus=[...document.querySelectorAll('.v-menu__content')].filter(visible);
      const options=menus.flatMap(menu=>[...menu.querySelectorAll('[role="option"],.v-list-item,.v-list-item__title')]);
      const wanted=options.find(o=>norm(o.innerText||o.textContent)===norm(value)) ||
        options.find(o=>norm(o.innerText||o.textContent).includes(norm(value)));
      if(wanted){wanted.click();return true;}
      // Close the menu if the configured value is not an available portal option.
      select.click();
      return false;
    }
    return false;
  }
  async function fillPersonalInfo() {
    const p=state.profile||{};
    const targets=[
      ["nameBn","সম্পূর্ণ নাম (বাংলা)"],
      ["nameEn","সম্পূর্ণ নাম (ইংরেজি)"],
      ["fatherBn","পিতার নাম (বাংলা)"],
      ["fatherEn","পিতার নাম (ইংরেজি)"],
      ["motherBn","মাতার নাম (বাংলা)"],
      ["motherEn","মাতার নাম (ইংরেজি)"],
      ["dob","জন্ম তারিখ"]
    ];
    let filled=0,missed=[];
    for(const [key,label] of targets){
      const value=String(p[key]||"").trim();
      if(!value) continue;
      const field=findLabeledField(label);
      if(!field){missed.push(label+" (ফিল্ড পাওয়া যায়নি)");continue;}
      // DOB is prefilled/locked by the portal after the initial NID verification.
      if(field.disabled||field.readOnly){if(key!=="dob")missed.push(label+" (পোর্টাল লক করেছে)");continue;}
      setNative(field,key==="dob"?value.replace(/[.-]/g,"/"):value);filled++;
    }
    for(const key of ["marital","religion"]){
      if(!state.rules[key]) continue;
      const label=key==="marital"?"বৈবাহিক অবস্থা":"ধর্ম";
      const value=String(state.values[key]||"").trim();
      if(!value){missed.push(label+" (AutoFill Rules-এ মান নির্বাচন করা হয়নি)");continue;}
      if(await chooseVuetifyByLabel(label,value)) filled++;
      else missed.push(label+" (ড্রপডাউন অপশন মেলেনি)");
    }
    // Mobile is intentionally manual. NID, gender, nationality and age are not touched:
    // they are supplied/locked by the initial identity verification flow.
    return {filled,missed};
  }

  const labelMap = {
    marital:["বৈবাহিক অবস্থা"], religion:["ধর্ম"],
    bankBranch:["ব্যাংক শাখা"], bankName:["ব্যাংকের নাম"], accountOwner:["অ্যাকাউন্টের মালিকানা","অ্যাকাউন্টধারীর নাম"],
    maleCount:["পরিবারে পুরুষ সদস্য সংখ্যা"], femaleCount:["পরিবারে নারী সদস্য সংখ্যা"], transgenderCount:["পরিবারে হিজড়া সদস্য সংখ্যা"], socialAllowance:["সমাজসেবা অধিদপ্তর ভাতা","সমাজসেবা ভাতা"],
    foreignMale:["বিদেশে বসবাসরত পরিবারের পুরুষ সদস্য সংখ্যা"], foreignFemale:["বিদেশে বসবাসরত পরিবারের মহিলা সদস্য সংখ্যা"],
    foreignTransgender:["বিদেশে বসবাসরত পরিবারের হিজড়া সদস্য সংখ্যা"], trainingBenefit:["সমাজসেবা অধিদপ্তর থেকে কোন প্রশিক্ষণ বা আর্থিক সুবিধা গ্রহণ করেছেন"],
    ethnic:["খানাটি ক্ষুদ্র নৃগোষ্ঠী কি না"], residenceArea:["খানাটি বা বাসস্থানটি কোথায় অবস্থিত"],
    houseOwnership:["ভূমির বা বসতঘরের মালিকানা ধরণ"], separateKitchen:["খানায় কি পৃথক রান্নাঘর আছে?"],
    separateDining:["খানায় কি পৃথক খাবার ঘর/কক্ষ আছে?"], roof:["খানার প্রধান ঘরের ছাদ কি দিয়ে তৈরী"],
    water:["খানায় খাবার পানির উৎস কি?"], cookingFuel:["রান্নার জ্বালানির প্রধান উপকরণ কি"],
    lpg:["খানায় রান্নার জ্বালানির প্রধান উপকরণ এলপিজি গ্যাস হলে প্রতিমাসে এলপিজি গ্যাস ব্যবহারের পরিমান"], electricity:["খানায় বিদ্যুৎ লাইনের উৎস"],
    land:["খানার সকল সদস্যের মালিকানাধীন মোট জমির পরিমাণ কত?"], foreignResident:["গত ২ বছরে আপনার খানা বিদেশে অবস্থানরত কারো নিকট হতে কোন অর্থ গ্রহণ করেছে কি?"],
    nonAgriWork:["খানার কোন সদস্য কি কৃষি অথবা অকৃষি শ্রমিক হিসেবে নিয়োজিত আছেন?"], diesel:["কৃষি কাজে ডিজেল ব্যবহার হলে তার মাসিক আনুমানিক পরিমাণ"],
    rooms:["খানায় মোট রুম/কক্ষ সংখ্যা"], health:["স্বাস্থ্য অবস্থা"],
    householdCount:["খানার সদস্য সংখ্যা"], childrenCount:["খানার শিশু সংখ্যা"],
    headEducation:["খানা প্রধানের শিক্ষা (সর্বোচ্চ ডিগ্রি সম্পন্ন)"], spouseEducation:["স্বামীর শিক্ষা (সর্বোচ্চ ডিগ্রি সম্পন্ন)"],
    floor:["খানার প্রধান বসতঘরের মেঝে বা ফ্লোর কি দিয়ে তৈরী"], wall:["খানার প্রধান ঘরের দেয়াল কি দিয়ে তৈরী?"], toilet:["খানার সদস্যগণ কি ধরণের পায়খানা/টয়লেট ব্যবহার করে?"],
    govtJob:["সরকারি চাকরি","সরকারি চাকুরিজীবী/MPO"], disability:["প্রতিবন্ধী","প্রতিবন্ধিতা"],
    socialSecurity:["সামাজিক নিরাপত্তা ভাতা"], socialTraining:["সমাজসেবা প্রশিক্ষণ","প্রশিক্ষণ বা আর্থিক সুবিধা"]
  };
  // Step 7 only: wait for Vuetify's async menu via DOM mutations, not long polling.
  async function chooseStep7VuetifyByLabel(labels,value){
    const digitNorm=s=>norm(String(s??"")).replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d)));
    const wanted=digitNorm(value);if(!wanted)return false;
    const stepPanel=document.querySelector('.v-expansion-panel[data-family-card-tab="5"]');
    if(!stepPanel)return false;
    for(const label of labels||[]){
      const lab=[...stepPanel.querySelectorAll("label")].find(l=>visible(l)&&norm(l.textContent).includes(norm(label)));
      if(!lab)continue;
      const col=lab.closest('[class*="col-"]')||lab.parentElement?.parentElement;
      const field=col?.querySelector(".v-input.v-select");
      const trigger=field?.querySelector('[aria-haspopup="listbox"]');
      if(!trigger||field.classList.contains("v-input--is-disabled"))continue;
      const readOptions=()=>{
        const menuId=trigger.getAttribute("aria-owns")||trigger.getAttribute("aria-controls");
        const menu=menuId?document.getElementById(menuId):null;
        return menu?[...menu.querySelectorAll('[role="option"]')]:[];
      };
      for(let attempt=0;attempt<3;attempt++){
        if(trigger.getAttribute("aria-expanded")!=="true")trigger.click();
        let options=readOptions();
        if(!options.length){
          options=await new Promise(resolve=>{
            let done=false;
            const finish=items=>{if(done)return;done=true;observer.disconnect();clearTimeout(timer);resolve(items);};
            const observer=new MutationObserver(()=>{const found=readOptions();if(found.length)finish(found);});
            observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-owns","aria-controls"]});
            const timer=setTimeout(()=>finish(readOptions()),850);
            const immediate=readOptions();if(immediate.length)finish(immediate);
          });
        }
        const option=options.find(o=>digitNorm(o.innerText||o.textContent)===wanted);
        if(option){
          const optionText=digitNorm(option.innerText||option.textContent);
          option.click();
          await new Promise(resolve=>setTimeout(resolve,100));
          const displayed=digitNorm(field.querySelector(".v-select__selections")?.textContent||field.querySelector(".v-select__selections input")?.value||"");
          if(displayed===optionText||displayed.includes(optionText))return true;
        }
        if(trigger.getAttribute("aria-expanded")==="true")trigger.click();
        await new Promise(resolve=>setTimeout(resolve,120));
      }
      return false;
    }
    return false;
  }
  async function applyStep7LabelList(labels,value){return chooseStep7VuetifyByLabel(labels,value);}
  async function applyStep7CheckboxGroup(groupLabel,selectedValues){
    if(!Array.isArray(selectedValues)||selectedValues.length===0)return {ok:0,miss:0,skipped:true};
    const header=[...document.querySelectorAll("label")].find(l=>!panel.contains(l)&&visible(l)&&norm(l.textContent).includes(norm(groupLabel)));
    const col=header?.closest('[class*="col-"]')||header?.parentElement?.parentElement;
    const grid=col?.querySelector(".fc-pmt-multi-grid");
    if(!grid)return {ok:0,miss:selectedValues.length};
    let ok=0,miss=0;const labels=[...grid.querySelectorAll("label[for]")];
    for(const label of labels){
      const input=document.getElementById(label.htmlFor);if(!input||input.type!=="checkbox")continue;
      const labelText=norm(label.textContent);const wanted=selectedValues.some(v=>{const choice=norm(v);return labelText===choice||labelText.startsWith(choice+" ")||labelText.startsWith(choice+"(")||labelText.startsWith(choice+" (");});
      if(input.checked!==wanted)input.click();
      if(input.checked===wanted){if(wanted)ok++;}else if(wanted)miss++;
    }
    for(const value of selectedValues)if(!labels.some(l=>norm(l.textContent)===norm(value)))miss++;
    return {ok,miss};
  }
  function fillExpensePortalField(labelText,value){
    const wanted=norm(labelText);
    const labels=[...document.querySelectorAll(".text-body-2.font-weight-medium")].filter(el=>visible(el)&&norm(el.textContent)===wanted);
    for(const label of labels){
      const row=label.closest(".row.align-center")||label.parentElement?.parentElement?.parentElement;
      const input=row?.querySelector('input[type="number"]:not([type="hidden"])');
      if(input&&!panel.contains(input)&&visible(input)){setNative(input,value);return true;}
    }
    return false;
  }
  async function applyLabelList(labels,value){
    for(const label of labels||[]){
      if(await chooseVuetifyByLabel(label,value))return true;
      if(fillByLabel(label,value))return true;
    }
    return false;
  }
  // Step 5: select only a real Vuetify option from the menu referenced by aria-owns.
  async function applyDropdownLabelList(labels,value){
    const digitNorm=s=>norm(String(s??"")).replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d)));
    const wanted=digitNorm(value);
    if(!wanted)return false;
    for(const label of labels||[]){
      const key=norm(label);
      const labs=[...document.querySelectorAll("label,.v-label")]
        .filter(l=>!panel.contains(l)&&visible(l)&&norm(l.textContent).includes(key));
      for(const lab of labs){
        let scope=lab;
        for(let n=0;n<7&&scope;n++,scope=scope.parentElement){
          const select=scope.matches?.(".v-input.v-select")?scope:scope.querySelector?.(".v-input.v-select");
          const trigger=select?.querySelector('.v-input__slot[role="button"][aria-haspopup="listbox"]');
          if(!trigger)continue;
          if(trigger.getAttribute("aria-expanded")!=="true")trigger.click();
          await new Promise(resolve=>setTimeout(resolve,35));
          const menuId=trigger.getAttribute("aria-owns")||trigger.getAttribute("aria-controls");
          const menu=menuId?document.getElementById(menuId):null;
          const options=menu?[...menu.querySelectorAll('[role="option"]')]:[];
          const option=options.find(o=>digitNorm(o.innerText||o.textContent)===wanted);
          if(option){option.click();return true;}
          if(trigger.getAttribute("aria-expanded")==="true")trigger.click();
          return false;
        }
      }
    }
    return false;
  }
  // Step 6: leave bank name untouched; select the first real bank-branch option.
  async function selectFirstDropdownOptionByLabel(labels){
    // Step 6 branch field is the fourth .v-input: a Vuetify v-autocomplete.
    // Bank name (third .v-input) is disabled and must remain untouched.
    const stepPanel=document.querySelector('.v-expansion-panel[data-family-card-tab="4"]');
    const branchField=stepPanel?.querySelectorAll('.v-input')?.[3];
    const trigger=branchField?.querySelector('[role="combobox"][aria-haspopup="listbox"]');
    if(!trigger||branchField.classList.contains("v-input--is-disabled"))return false;
    if(trigger.getAttribute("aria-expanded")!=="true")trigger.click();
    await new Promise(resolve=>setTimeout(resolve,120));
    const menuId=trigger.getAttribute("aria-owns")||trigger.getAttribute("aria-controls");
    const menu=menuId?document.getElementById(menuId):null;
    const options=menu?[...menu.querySelectorAll('[role="option"]')]:[];
    const option=options.find(o=>{
      const value=norm(o.innerText||o.textContent);
      return value&&value!=="নির্বাচন করুন"&&value!=="select";
    });
    if(!option){
      if(trigger.getAttribute("aria-expanded")==="true")trigger.click();
      return false;
    }
    option.click();
    return true;
  }
  async function runCurrentStep() {
    const step=detectStep(),status=$("#ispmis-af-status");
    if(!step){status.textContent="ধাপ শনাক্ত হয়নি; AutoFill চালানো হয়নি।";return;}
    if(step.id===1){
      const result=fillVerification();
      status.textContent="যাচাইকরণ: "+result.filled+"টি ফিল্ড পূরণ হয়েছে। "+result.missed.length+"টি মেলেনি। "+result.missed.slice(0,5).join(" | ")+"। CAPTCHA বা যাচাইকরণ বাটনে ক্লিক করা হয়নি।";
      return;
    }
    if(step.id===2){
      const result=await fillPersonalInfo();
      status.textContent="ব্যক্তিগত তথ্য: "+result.filled+"টি ফিল্ড পূরণ হয়েছে। "+result.missed.length+"টি বাদ গেছে। "+result.missed.slice(0,6).join(" | ")+"। মোবাইল নম্বর হাতে লিখুন; NID/বয়স/জাতীয়তা আগের যাচাই থেকে থাকবে।";
      return;
    }
    if(step.id===3||step.id===10||step.id===11){
      status.textContent=step.title+" — এই ধাপের আপলোড/ঘোষণা ম্যানুয়ালি সম্পন্ন করুন।";return;
    }
    if(step.id===8){
      saveFamilyMemberInputs();const expected=getHouseholdMemberCount();
      if(state.familyMembers.length!==expected){status.textContent="ধাপ ৭-এ নির্বাচিত সদস্য সংখ্যা "+expected+"; ধাপ ৮-এর ফর্ম সংখ্যা মিলিয়ে নিন।";return;}
      const result=await fillFamilyCards();
      status.textContent="পারিবারিক তথ্য: "+result.ok+"টি ফিল্ড পূরণ হয়েছে। "+result.miss.length+"টি বাদ/মেলেনি। "+result.miss.slice(0,5).join(" | ")+". যাচাই করুন।";return;
    }
    if(step.id===4){
      let ok=0,miss=[];
      const postal=String(state.quick?.postalCode??state.postalCode??"").trim(),village=String(state.quick?.village??state.village??"").trim();
      if(postal){if(await applyLabelList(["পোস্ট কোড"],postal))ok++;else miss.push("পোস্ট কোড");}
      if(village){if(await applyLabelList(["গ্রাম/বাড়ি নং","গ্রাম/বাড়ি নং"],village))ok++;else miss.push("গ্রাম/বাড়ি নং");}
      const same=state.rules.addressSame?state.values.addressSame:state.quick?.addressSame;
      if(same){if(await applyLabelList(["তথ্য সংগ্রহের ঠিকানা একই"],same))ok++;else miss.push("ঠিকানা একই");}
      status.textContent=step.title+": "+ok+"টি ফিল্ড পূরণ হয়েছে, "+miss.length+"টি মেলেনি। "+miss.join(" | ");return;
    }
    if(step.id===9){
      let ok=0,miss=[];const e=state.expense||{};
      const expenseLabels={food:["খাদ্য ও পরিবারের ভরণপোষণ",["খাদ্য","খাদ্য খাতে"]],medical:["চিকিৎসা (নিজের বা পরিবারের সদস্যদের)",["চিকিৎসা","চিকিৎসা খাতে"]],savings:["সঞ্চয়",["সঞ্চয়","সঞ্চয় খাতে"]],education:["সন্তানের শিক্ষা",["সন্তানের শিক্ষা","শিক্ষা","শিক্ষা খাতে"]],income:["আয়বর্ধক কর্মসূচি (ক্ষুদ্র ব্যবসা+ হাঁস-মুরগি/গবাদি পশু পালন + সবজি বাগান + কৃষি উপকরণ ক্রয় ইত্যাদি)",["আয়বর্ধক কর্মসূচি","আয়বর্ধক","আয়বর্ধক খাতে"]],housing:["বাসস্থান নির্মান/মেরামত",["বাসস্থান","বাসস্থান খাতে"]],clothing:["পোশাক/বস্ত্র/কাপড় ক্রয়",["পোশাক","পোশাক খাতে"]]};
      if(!state.expensePreset&&state.rules.educationBudget&&String(state.values.educationBudget??"").trim())e.education=Number(state.values.educationBudget)||0;
      for(const [key,entry] of Object.entries(expenseLabels)){
        const [portalLabel,fallbackLabels]=entry;
        const value=String(Number(e[key])||0);
        if(fillExpensePortalField(portalLabel,value)||await applyLabelList(fallbackLabels,value))ok++;else if(Number(value)>0)miss.push(portalLabel);
      }
      if(state.rules.keepOtherZero){
        for(const label of ["ঋণ","অন্যান্য"]){
          if(await applyLabelList([label],"0"))ok++;else miss.push(label+" (০)");
        }
      }
      status.textContent=step.title+": "+ok+"টি বরাদ্দ পূরণ হয়েছে, "+miss.length+"টি মেলেনি। "+miss.join(" | ")+"। মোট বরাদ্দ "+Object.keys(expenseLabels).reduce((n,k)=>n+(Number(e[k])||0),0)+"৳; পোর্টালে মিলিয়ে নিন।";return;
    }
    let ok=0,miss=[];
    const stepRules={
      5:["maleCount","femaleCount","transgenderCount","foreignMale","foreignFemale","foreignTransgender","trainingBenefit"],
      6:["accountOwner"],
      7:["ethnic","residenceArea","houseOwnership","householdCount","childrenCount","separateKitchen","separateDining","headEducation","spouseEducation","roof","wall","water","cookingFuel","lpg","toilet","electricity","land","foreignResident","nonAgriWork","diesel","rooms"]
    };
    if(step.id===5 && state.quick?.mfs){
      if(!await applyDropdownLabelList(["খানা প্রধানের প্রদত্ত মোবাইল নাম্বারটি নিম্নবর্ণিত মোবাইল ব্যাংকিং-এ কোন হিসাব নম্বর আছে কি?"],state.quick.mfs))miss.push("মোবাইল ব্যাংকিং");
      else ok++;
    }
    if(step.id===7){
            const floor=await applyStep7CheckboxGroup("খানার প্রধান বসতঘরের মেঝে",Array.isArray(state.quick?.floor)?state.quick.floor:[]);
      ok+=floor.ok;if(floor.miss)miss.push("ফ্লোরের "+floor.miss+"টি checkbox মেলেনি");
      const assets=await applyStep7CheckboxGroup("খানার মালিকানাধীন নিম্নের পরিসম্পদ",Array.isArray(state.quick?.assets)?state.quick.assets:[]);
      ok+=assets.ok;if(assets.miss)miss.push("সম্পদের "+assets.miss+"টি checkbox মেলেনি");
    }
    if(step.id===6){
      if(await selectFirstDropdownOptionByLabel(["ব্যাংক শাখার নাম"]))ok++;
      else miss.push("ব্যাংক শাখার নাম");
    }
    const keys=stepRules[step.id]||[];
    for(const key of keys){
      if(!state.rules[key])continue;
      const labels=labelMap[key],value=state.values[key];
      if(!labels||value===undefined||String(value)==="")continue;
      if((step.id===5?await applyDropdownLabelList(labels,value):step.id===7?await applyStep7LabelList(labels,value):await applyLabelList(labels,value)))ok++;
      else miss.push(labels[0]);
    }
    status.textContent=step.title+": "+ok+"টি ফিল্ড পূরণ হয়েছে, "+miss.length+"টি মেলেনি। "+miss.slice(0,6).join(" | ")+"।";
  }
    $("#ispmis-af-run").addEventListener("click", runCurrentStep);
  $("#ispmis-af-parse").onclick=()=>{startWorkTimer();parseOCR($("#ispmis-af-ocr").value);};
  $("#ispmis-af-clear").onclick=()=>{$("#ispmis-af-ocr").value="";};
  panel.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{
    $("#ispmis-af-fill").classList.toggle("hidden",b.dataset.tab!=="fill");
    $("#ispmis-af-settings").classList.toggle("hidden",b.dataset.tab!=="settings");
    panel.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("primary",x===b));
  });
  panel.querySelectorAll("[data-rule]").forEach(el=>el.onchange=()=>{state.rules[el.dataset.rule]=el.checked;save();});
  // Persist every AutoFill Rule value as soon as its dropdown/input changes.
  panel.querySelectorAll("[data-rule-value]").forEach(el=>{
    const persist=()=>{state.values[el.dataset.rule]=el.value;save();};
    el.addEventListener("input",persist);
    el.addEventListener("change",persist);
  });
  $("#ispmis-af-theme").onchange=e=>{state.theme=e.target.value;panel.dataset.theme=state.theme;save();};
  $("#ispmis-af-save-settings").onclick=()=>{
    panel.querySelectorAll("[data-default]").forEach(el=>state[el.dataset.default]=el.value);
    panel.querySelectorAll("[data-rule-value]").forEach(el=>state.values[el.dataset.rule]=el.value);
    save();$("#ispmis-af-save-confirm").textContent="✓ সেটিংস ও AutoFill Rules সংরক্ষণ হয়েছে।";$("#ispmis-af-status").textContent="সেটিংস ও AutoFill Rules-এর মান সংরক্ষণ হয়েছে।";
  };
  $("#ispmis-af-smaller").onclick=()=>{state.scale=Math.max(.75,state.scale-.05);panel.style.transform=`scale(${state.scale})`;save();};
  $("#ispmis-af-bigger").onclick=()=>{state.scale=Math.min(1.3,state.scale+.05);panel.style.transform=`scale(${state.scale})`;save();};
  $("#ispmis-af-reset-scale").onclick=()=>{state.scale=1;panel.style.transform="scale(1)";save();};
  $("#ispmis-af-reset-rules").onclick=()=>{state.rules={...defaults.rules};state.values={...defaults.values};panel.querySelectorAll("[data-rule]").forEach(el=>{el.checked=!!state.rules[el.dataset.rule];const t=panel.querySelector(`[data-rule-state="${el.dataset.rule}"]`);if(t)t.textContent=el.checked?"ON":"OFF";});panel.querySelectorAll("[data-rule-value]").forEach(el=>el.value=state.values[el.dataset.rule]??"");save();$("#ispmis-af-status").textContent="ডিফল্ট Rule ও মান রিসেট হয়েছে।";};
  // Minimize is handled once by the delegated capture-phase panel handler below.
  $("#ispmis-af-close").onclick=()=>{clearInterval(timer);observer.disconnect();panel.remove();style.remove();window.__ISPMIS_AF_STARTED__=false;};
  let drag=null;
  const dragBar=$("#ispmis-af-drag");
  const movePanel=(clientX,clientY)=>{
    if(!drag)return;
    const w=panel.offsetWidth, h=panel.offsetHeight;
    const left=Math.max(0,Math.min(window.innerWidth-w,clientX-drag.dx));
    const top=Math.max(0,Math.min(window.innerHeight-h,clientY-drag.dy));
    panel.style.left=left+"px"; panel.style.right="auto"; panel.style.top=top+"px";
  };
  dragBar.addEventListener("pointerdown",e=>{
    if(e.target.closest("button"))return;
    const r=panel.getBoundingClientRect();
    drag={dx:e.clientX-r.left,dy:e.clientY-r.top};
    try{dragBar.setPointerCapture(e.pointerId);}catch{}
  });
  dragBar.addEventListener("pointermove",e=>movePanel(e.clientX,e.clientY));
  const stopDrag=()=>{
    if(!drag)return;drag=null;
    const r=panel.getBoundingClientRect();state.x=Math.max(0,r.left);state.y=Math.max(0,r.top);save();
  };
  dragBar.addEventListener("pointerup",stopDrag);
  dragBar.addEventListener("pointercancel",stopDrag);
  dragBar.addEventListener("touchstart",e=>{
    if(e.target.closest("button"))return;
    const t=e.touches[0],r=panel.getBoundingClientRect();
    drag={dx:t.clientX-r.left,dy:t.clientY-r.top};
  },{passive:true});
  dragBar.addEventListener("touchmove",e=>{
    if(!drag)return;
    const t=e.touches[0];movePanel(t.clientX,t.clientY);
    if(e.cancelable)e.preventDefault();
  },{passive:false});
  dragBar.addEventListener("touchend",stopDrag);
  dragBar.addEventListener("touchcancel",stopDrag);
  window.addEventListener("pointerup",stopDrag);
  // Capture-phase event delegation: one reliable route for every panel control.
  // It prevents stale/duplicate handlers after the bookmarklet is run more than once.
  panel.addEventListener("click", e => {
    const b=e.target.closest("button");
    if(!b || !panel.contains(b)) return;
    const id=b.id;
    if (!id && !b.dataset.tab && !b.dataset.pick && !b.dataset.expensePreset && !b.dataset.incomeValue && !b.hasAttribute("data-copy-prompt") && !b.hasAttribute("data-paste-ocr") && !b.hasAttribute("data-open-settings") && !b.hasAttribute("data-remove-member") && !b.hasAttribute("data-member-parse") && !b.hasAttribute("data-member-fill") && !b.hasAttribute("data-member-switch") && !b.hasAttribute("data-member-choice") && !b.hasAttribute("data-copy-member-prompt") && !b.hasAttribute("data-paste-member-ocr") && !b.hasAttribute("data-clear-member-ocr") && !b.dataset.moreAssets) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const status=$("#ispmis-af-status");
    if(b.dataset.expensePreset){
      const preset=b.dataset.expensePreset;const keys=["food","medical","savings","education","income","housing","clothing"];let values={food:0,medical:0,savings:0,education:0,income:0,housing:0,clothing:0};
      if(preset==="df")values={food:625,medical:625,savings:625,education:0,income:625,housing:0,clothing:0};
      else if(preset==="stu")values={food:500,medical:500,savings:500,education:500,income:500,housing:0,clothing:0};
      else {for(let i=0;i<50;i++){const k=keys[Math.floor(Math.random()*keys.length)];values[k]+=50;}}
      state.expense={...(state.expense||{}),...values};state.expensePreset=preset;save();updateStepUi(detectStep());status.textContent=(preset==="df"?"DF":preset==="stu"?"STU":"MIX")+" বরাদ্দ সেট হয়েছে — মোট ২৫০০৳।";
    } else if(b.dataset.tab){
      const fill=b.dataset.tab==="fill";
      $("#ispmis-af-fill").classList.toggle("hidden",!fill);
      $("#ispmis-af-settings").classList.toggle("hidden",fill);
      panel.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("primary",x===b));
    } else if(id==="ispmis-af-parse"){
      startWorkTimer();
      parseOCR($("#ispmis-af-ocr").value);
    } else if(b.hasAttribute("data-member-switch")){
      state.selectedMember=Number(b.dataset.memberSwitch)||0;save();renderFamilyMembers();e.stopImmediatePropagation();
    } else if(b.hasAttribute("data-member-choice")){
      const index=state.selectedMember,key=b.dataset.memberChoice,value=b.dataset.memberValue;
      state.familyMembers[index]=state.familyMembers[index]||{};state.familyMembers[index][key]=value;
      if(key==="relation"){
        const pair={"স্বামী":["পুরুষ","বিবাহিত"],"পুত্র":["পুরুষ","অবিবাহিত"],"কন্যা":["নারী","অবিবাহিত"]}[value];
        if(pair){state.familyMembers[index].gender=pair[0];state.familyMembers[index].marital=pair[1];}
      }
      if(key==="education" && value==="নিরক্ষর/কোনো শিক্ষা প্রতিষ্ঠানে যায়নি"){
        state.familyMembers[index].literacy="কোনোটিই পারেন না";
      }
      save();renderFamilyMembers();
    } else if(b.hasAttribute("data-income-value")){
      const index=Number(b.dataset.incomeMember);
      state.familyMembers[index]=state.familyMembers[index]||{};
      state.familyMembers[index].annualIncome=b.dataset.incomeValue;
      save();renderFamilyMembers();
    } else if(b.hasAttribute("data-copy-member-prompt")){
      const prompt="Extract exactly from this NID: Bengali full name, English full name, father's name in Bengali, mother's name in Bengali, date of birth DD/MM/YYYY. Do not guess unclear text. Return each item on a separate labelled line.";
      navigator.clipboard?.writeText(prompt).then(()=>status.textContent="OCR Prompt কপি হয়েছে।").catch(()=>status.textContent="কপি করা যায়নি; ম্যানুয়ালি লিখুন।");
    } else if(b.hasAttribute("data-paste-member-ocr")){
      const index=Number(b.dataset.pasteMemberOcr),area=panel.querySelector('[data-member-ocr="'+index+'"]');
      navigator.clipboard?.readText().then(t=>{if(area)area.value=t;}).catch(()=>status.textContent="Clipboard অনুমতি দিন অথবা ম্যানুয়ালি Paste করুন।");
    } else if(b.hasAttribute("data-clear-member-ocr")){
      const index=Number(b.dataset.clearMemberOcr),area=panel.querySelector('[data-member-ocr="'+index+'"]');if(area)area.value="";
    } else if(b.hasAttribute("data-member-parse")){
      const index=Number(b.dataset.memberParse),area=panel.querySelector('[data-member-ocr="'+index+'"]');
      parseMemberOCR(index,area?.value||"");
    } else if(id==="ispmis-af-clear"){
      $("#ispmis-af-ocr").value="";
      status.textContent="লেখা মুছে ফেলা হয়েছে।";
    } else if(id==="ispmis-af-run"){
      runCurrentStep();
    } else if(id==="ispmis-af-save-settings"){
      panel.querySelectorAll("[data-default]").forEach(el=>state[el.dataset.default]=el.value);
      panel.querySelectorAll("[data-rule-value]").forEach(el=>state.values[el.dataset.rule]=el.value);
      save(); $("#ispmis-af-save-confirm").textContent="✓ সেটিংস ও AutoFill Rules সংরক্ষণ হয়েছে।"; status.textContent="✓ সেভ হয়েছে — সেটিংস ও AutoFill Rules সংরক্ষিত।";
    } else if(id==="ispmis-af-smaller" || id==="ispmis-af-bigger" || id==="ispmis-af-reset-scale"){
      state.scale=id==="ispmis-af-reset-scale"?1:Math.max(.75,Math.min(1.3,state.scale+(id==="ispmis-af-bigger"?.05:-.05)));
      panel.style.transform=`scale(${state.scale})`; save();
    } else if(id==="ispmis-af-reset-rules"){
      state.rules={...defaults.rules};
      panel.querySelectorAll("[data-rule]").forEach(el=>{
        el.checked=!!state.rules[el.dataset.rule];
        const t=panel.querySelector(`[data-rule-state="${el.dataset.rule}"]`);
        if(t)t.textContent=el.checked?"ON":"OFF";
      });
      panel.querySelectorAll("[data-rule-value]").forEach(el=>el.value=defaults.values[el.dataset.rule] ?? "");
      state.values={...defaults.values}; save(); status.textContent="ডিফল্ট রুল ও মান পুনরায় সেট হয়েছে।";
    } else if(id==="ispmis-af-min"){
      panel.classList.toggle("is-minimized");
    } else if(id==="ispmis-af-close"){
      window.__ISPMIS_AF_CLEANUP__?.();
    } else if(id==="ispmis-af-add-member"){
      saveFamilyMemberInputs();state.familyMembers.push({});renderFamilyMembers();save();
    } else if(id==="ispmis-af-fill-members"){
      fillFamilyCards("common").then(result=>{
        status.textContent="Fill All: "+result.ok+"টি ফিল্ড পূরণ হয়েছে। "+result.miss.length+"টি বাদ/মেলেনি। "+result.miss.slice(0,5).join(" | ")+". সব তথ্য যাচাই করুন।";
      });
    } else if(b.hasAttribute("data-member-fill")){
      const idx=Number(b.dataset.memberFill),area=panel.querySelector('[data-member-ocr="'+idx+'"]');
      if(idx===0)state.familyMembers[0]={...(state.familyMembers[0]||{}),...(state.profile||{})};
      saveFamilyMemberInputs();
      (async()=>{
        if(idx>0&&area?.value.trim())await parseMemberOCR(idx,area.value);
        const result=await fillFamilyCards("member",idx);
        status.innerHTML='<div>সদস্য '+(idx+1)+': '+result.ok+'টি ফিল্ড বসেছে। '+result.miss.length+'টি মেলেনি।</div>'+(result.miss.length?'<details class="step8-status-more" style="margin-top:3px"><summary style="cursor:pointer;font-size:11px">আরও দেখুন</summary><div style="font-size:11px;margin-top:4px;line-height:1.45">'+result.miss.map(x=>String(x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")).join("<br>")+'</div></details>':'');
      })();
    } else if(b.dataset.incomeValue){
      const index=Number(b.dataset.incomeMember),value=b.dataset.incomeValue;
      state.familyMembers[index]=state.familyMembers[index]||{};state.familyMembers[index].annualIncome=value;
      const input=panel.querySelector('[data-member-index="'+index+'"][data-member-field="annualIncome"]');if(input)input.value=value;save();
    } else if(b.dataset.moreAssets){
      state.quick.moreAssets=!state.quick.moreAssets;save();updateStepUi(detectStep());
    } else if(b.dataset.pick){
      const key=b.dataset.pick, value=b.dataset.value;
      if(key==="assets"||key==="floor"){const set=new Set(Array.isArray(state.quick[key])?state.quick[key]:[]);set.has(value)?set.delete(value):set.add(value);state.quick[key]=[...set];}
      else state.quick[key]=value;
      // Explicitly selected quick answers are opt-in values for the relevant rules.
      const quickToRule={maleCount:"maleCount",femaleCount:"femaleCount",transgenderCount:"transgenderCount",foreignMale:"foreignMale",foreignFemale:"foreignFemale",foreignTransgender:"foreignTransgender",trainingBenefit:"trainingBenefit"};
      if(quickToRule[key]){state.values[quickToRule[key]]=value;state.rules[quickToRule[key]]=true;}
      if(key==="addressSame"){state.values.addressSame=value;state.rules.addressSame=true;}
      if(key==="accountOwner"){state.values.accountOwner=value;state.rules.accountOwner=true;}
      if(["rooms","wall","roof","spouseEducation","headEducation","householdCount","childrenCount","lpg","houseOwnership","maleCount","femaleCount","bankBranch"].includes(key)){state.values[key]=value;state.rules[key]=true;}
      if(key==="householdCount"){const numeric=String(value).replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d)));const count=Math.max(1,Math.min(6,Number(numeric)||1));while(state.familyMembers.length<count)state.familyMembers.push({});state.familyMembers=state.familyMembers.slice(0,count);state.quick.householdCount=String(count);}
      save();updateStepUi(detectStep());
    } else if(b.hasAttribute("data-copy-prompt")){
      const prompt="Extract exactly from the Bangladeshi NID: Bengali name, English name, father name Bengali and English, mother name Bengali and English, DOB DD/MM/YYYY. Do not guess unreadable text. NID number is not needed again.";
      if(navigator.clipboard?.writeText) navigator.clipboard.writeText(prompt).then(()=>status.textContent="OCR Prompt কপি হয়েছে।").catch(()=>status.textContent="Clipboard অনুমতি নেই; ম্যানুয়ালি কপি করুন।");
      else status.textContent="Clipboard API নেই; ম্যানুয়ালি কপি করুন।";
    } else if(b.hasAttribute("data-paste-ocr")){
      if(navigator.clipboard?.readText) navigator.clipboard.readText().then(t=>{$("#ispmis-af-ocr").value=t;}).catch(()=>status.textContent="Clipboard অনুমতি দিন অথবা ম্যানুয়ালি Paste করুন।");
      else status.textContent="ম্যানুয়ালি Paste করুন।";
    } else if(b.hasAttribute("data-open-settings")){
      $("#ispmis-af-fill").classList.add("hidden");$("#ispmis-af-settings").classList.remove("hidden");
      panel.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("primary",x.dataset.tab==="settings"));
    } else if(b.hasAttribute("data-remove-member")){
      saveFamilyMemberInputs();state.familyMembers.splice(Number(b.dataset.removeMember),1);renderFamilyMembers();save();
    }
  }, true);
  panel.addEventListener("change", e => {
    const el=e.target;
    if(el.matches("[data-rule-value]")){
      state.values[el.dataset.rule]=el.value;
      save();
      e.stopImmediatePropagation();
    } else if(el.matches("[data-rule]")){
      state.rules[el.dataset.rule]=el.checked;
      const stateText=panel.querySelector(`[data-rule-state="${el.dataset.rule}"]`);
      if(stateText) stateText.textContent=el.checked?"ON":"OFF";
      save();
      e.stopImmediatePropagation();
    } else if(el.matches("[data-quick]")){
      state.quick[el.dataset.quick]=el.value;
      if(el.dataset.quick==="postalCode")state.postalCode=el.value;
      if(el.dataset.quick==="village")state.village=el.value;
      if(el.dataset.quick==="bankBranch"){state.bankBranch=el.value;state.values.bankBranch=el.value;state.rules.bankBranch=!!el.value;}
      if(el.dataset.quick==="bankName"){state.bankName=el.value;state.values.bankName=el.value;state.rules.bankName=!!el.value;}
      if(["ethnic","residenceArea","houseOwnership","householdCount","childrenCount","separateKitchen","separateDining","headEducation","spouseEducation","roof","wall","water","cookingFuel","lpg","toilet","electricity","land","foreignResident","nonAgriWork","diesel","rooms"].includes(el.dataset.quick)){state.values[el.dataset.quick]=el.value;state.rules[el.dataset.quick]=!!el.value;}
      if(el.dataset.quick==="houseOwnership"){state.values.houseOwnership=el.value;state.rules.houseOwnership=!!el.value;}if(el.dataset.quick==="householdCount"){const n=Math.max(1,Math.min(10,Number(el.value.replace(/[০-৯]/g,d=>String("০১২৩৪৫৬৭৮৯".indexOf(d))))||1));while(state.familyMembers.length<n)state.familyMembers.push({});state.familyMembers=state.familyMembers.slice(0,n);state.quick.householdCount=String(n);if(detectStep()?.id===8)renderFamilyMembers();}
      save();e.stopImmediatePropagation();
    } else if(el.matches("[data-common]")){
      state.familyCommon[el.dataset.common]=el.value;save();e.stopImmediatePropagation();
    } else if(el.matches("[data-member-select]")){
      state.selectedMember=el.value==="all"?-1:Number(el.value);panel.querySelectorAll("[data-member-card]").forEach(card=>card.style.display=state.selectedMember===-1||Number(card.dataset.memberCard)===state.selectedMember?"":"none");save();e.stopImmediatePropagation();
    } else if(el.matches("[data-member-index][data-member-field]")){
      const idx=Number(el.dataset.memberIndex),key=el.dataset.memberField;
      if(state.familyMembers[idx]&&key==="relation"){
        const map={"স্বামী":["পুরুষ","বিবাহিত"],"পুত্র":["পুরুষ","বিবাহিত"],"কন্যা":["নারী","অবিবাহিত"]};
        state.familyMembers[idx].relation=el.value;
        const pair=map[el.value];
        if(pair){
          state.familyMembers[idx].gender=pair[0];
          state.familyMembers[idx].marital=pair[1];
        }
        saveFamilyMemberInputs();
        renderFamilyMembers();
      } else {
        saveFamilyMemberInputs();
      }
      $("#ispmis-af-member-save-status").textContent="পরিবর্তন স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়েছে।";
      e.stopImmediatePropagation();
    } else if(el.matches("[data-expense]")){
      state.expense=state.expense||{};state.expense[el.dataset.expense]=Math.max(0,Number(el.value)||0);state.expensePreset="";
      save();updateStepUi(detectStep());e.stopImmediatePropagation();
    } else if(el.id==="ispmis-af-theme"){
      state.theme=el.value; panel.dataset.theme=state.theme; save();
      e.stopImmediatePropagation();
    }
  }, true);
  // Keep panel controls above portal overlays and make touch scrolling predictable.
  panel.addEventListener("pointerdown", e => {
    if(e.target.closest("button,input,textarea,select")) e.stopPropagation();
  }, true);
  save();
})();