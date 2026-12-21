# ISPMIS Family Card AutoFill — Starter

This is an independent, user-controlled starter for `https://fc.bhata.gov.bd/online-application`.

## What is included
- Floating panel with drag, minimize, timer and step indicator.
- Settings for defaults and theme/scale.
- Local profile storage in the current browser origin.
- Configurable ON/OFF autofill rules.
- Label-based best-effort fill for ordinary text, number, date, select, radio and checkbox fields.
- Manual review only. No CAPTCHA solving, NID verification clicking, file upload, or final submission.

## Important limitation
The portal's exact DOM structure and all nine steps have not yet been inspected. The starter deliberately does not guess selectors or claim all 34 rules are mapped. It uses visible labels and exact/partial text matching as a safe first pass. Dependent/custom dropdowns may need portal-specific adapters after inspecting the real form.

## Quick use
1. Extract this ZIP.
2. Open `fc.bhata.gov.bd/online-application` in Chrome.
3. For a first test, open Chrome DevTools on a desktop and paste the contents of `src/ispmis-autofill.js` into the Console. Press Enter.
4. On a tablet without DevTools, host `src/ispmis-autofill.js` as a plain HTTPS file under your own control, then create a Chrome bookmark with this URL (replace `YOUR_HTTPS_SCRIPT_URL`):

   `javascript:(()=>{if(location.hostname!=="fc.bhata.gov.bd")return alert("Open fc.bhata.gov.bd first");let s=document.createElement("script");s.src="YOUR_HTTPS_SCRIPT_URL";document.documentElement.appendChild(s)})()`

   Some sites may block remote script loading through CSP. If that happens, use a permitted local userscript-capable browser or desktop-assisted testing; do not attempt to bypass the portal's security policy.

## Data and privacy
- Profile and settings are stored in `localStorage` for the portal origin.
- Do not store another person's NID or personal data without their permission.
- The tool never sends profile data to an external server.
- Always verify every populated field yourself before moving on or submitting.

## Next development step
Inspect the actual portal DOM for Steps 1–2 (field labels, input types, select options, and how the next-step navigation works). Then add exact, tested field adapters in `src/portal-map.js`. Repeat for Steps 3–9. CAPTCHA, NID verification, uploads and final submission remain manual.
