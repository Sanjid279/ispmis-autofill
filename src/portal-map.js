/* Portal mapping placeholder.
 * Add exact mappings only after inspecting the live portal DOM.
 * Do not infer selectors from screenshots alone.
 */
window.ISPMIS_PORTAL_MAP = {
  steps: [
    { id: 1, title: "ধাপ ১ - যাচাইকরণ", keywords: ["যাচাইকরণ", "জাতীয় পরিচিতি নম্বর"] },
    { id: 2, title: "ধাপ ২ - ব্যক্তিগত", keywords: ["ব্যক্তিগত তথ্য", "পিতার নাম", "মাতার নাম"] },
    { id: 3, title: "ধাপ ৩ - ছবি (ম্যানুয়াল)", keywords: ["ছবি", "স্বাক্ষর", "বাড়ির ছবি"] },
    { id: 4, title: "ধাপ ৪ - যোগাযোগ", keywords: ["যোগাযোগ", "ঠিকানা"] },
    { id: 5, title: "ধাপ ৫ - প্রোগ্রাম", keywords: ["প্রোগ্রাম অনুযায়ী তথ্য"] },
    { id: 6, title: "ধাপ ৬ - ব্যাংক/এমএফএস", keywords: ["ব্যাংক", "এমএফএস"] },
    { id: 7, title: "ধাপ ৭ - যোগ্যতা", keywords: ["যোগ্যতার অন্যান্য তথ্য"] },
    { id: 8, title: "ধাপ ৮ - পারিবারিক", keywords: ["পারিবারিক", "ফ্যামিলি সদস্য"] },
    { id: 9, title: "ধাপ ৯ - অর্থ ব্যবহার", keywords: ["অর্থ ব্যবহার"] }
  ],
  // Add entries after DOM inspection, e.g.
  // fields: [{ step: 2, label: "পিতার নাম (বাংলা)", key: "fatherBn", type: "text" }]
  fields: []
};
