# ISPMIS Family Card AutoFill — Starter

This is an independent, user-controlled starter for `https://fc.bhata.gov.bd/online-application`.

## What is included
- Floating panel with drag, minimize, timer and step indicator.
- Settings for defaults and theme/scale.
- Local profile storage in the current browser origin.
- Configurable ON/OFF autofill rules; new installations start with autofill disabled so unverified defaults are not written.
- Partial label-based fill for ordinary controls. Vuetify autocomplete/dropdowns and dependent fields are not yet reliably mapped.
- Manual review only. No CAPTCHA solving, NID verification clicking, file upload, or final submission.

## Important limitation
The checked-in HTML files are snapshots, not a live authenticated portal session. The current code is incomplete: Step 1 handles editable applicant names only; Steps 2, 6 and 7 use partial label matching; Step 8 handles only a limited set of member fields; Steps 3, 4, 5 and 9 are intentionally not autofilled. The `portal-map.js` field list remains empty. Vuetify autocomplete/dropdowns and dependent controls need live DOM inspection and real interaction tests before being enabled. Do not treat a displayed default as verified applicant data.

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
Next: inspect each step in an authenticated live portal session, record exact labels, input types, option values and dependencies, then implement and test each adapter. Until then, unsupported steps must remain manual. CAPTCHA, NID verification, uploads and final submission remain manual.
