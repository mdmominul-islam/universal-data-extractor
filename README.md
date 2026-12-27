# Universal Data Extractor & Form Autofill
Static website plus an optional Manifest V3 extension. No backend or paid API.

## Run locally
`python3 -m http.server 8000`, then open http://localhost:8000.

## Deploy on GitHub Pages
Upload these files to a repository, then Settings → Pages → Deploy from a branch → main, root.

## Install the extension
chrome://extensions → Developer mode → Load unpacked → choose `extension`.

## Privacy
Documents are processed in the browser and not uploaded. Libraries and OCR language data download from CDNs, so first use needs internet. Profiles sit unencrypted in IndexedDB. No analytics.

## Browsers and limits
Website: current Chrome, Edge, Firefox. Extension: Chromium browsers. Extraction reads `Label: value` lines, not tables or free prose. Autofill skips checkboxes, iframes, shadow DOM and custom widgets. The extension receives data by copy and paste.

## Test
`node test.js`, then by hand: each file type, profile save and reload, export and import, scan and fill on a test form, narrow screen.
