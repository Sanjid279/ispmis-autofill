/* Portal mapping: initial NID verification is portal step 1; the application panels are portal steps 2–11.
 * Portal tab IDs are mapped in detectStep(); field selectors remain conservative.
 * Do not infer selectors from screenshots alone.
 */
window.ISPMIS_PORTAL_MAP = {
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
  ],
  // Add entries after DOM inspection, e.g.
  // fields: [{ step: 2, label: "পিতার নাম (বাংলা)", key: "fatherBn", type: "text" }]
  fields: []
};
