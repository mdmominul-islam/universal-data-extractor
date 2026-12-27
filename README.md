# Universal Data Extractor

A browser-based document data extractor with an optional Chromium Manifest V3 form-autofill extension. It runs without a backend or paid API.

## Project structure

```text
.
├── index.html                 # GitHub Pages entry point
├── web/
│   ├── app.js                 # Website UI, profiles and file processing
│   ├── extract.js             # Label/value extraction and field aliases
│   └── style.css              # Website styles
├── extension/
│   ├── manifest.json          # Chromium extension manifest
│   ├── popup.html             # Extension popup
│   └── popup.js               # Form scan and autofill logic
├── tests/
│   └── test.js                # Extraction tests
├── .github/
│   └── workflows/
│       └── test.yml           # Automated test workflow
├── package.json
├── LICENSE
└── .gitignore
```

## Run locally

From the repository root:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Deploy the website with GitHub Pages

1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then save.

The root `index.html` intentionally remains in place so GitHub Pages can serve the website directly.

## Install the browser extension

1. Open `chrome://extensions` in Chrome or another Chromium browser.
2. Turn on **Developer mode**.
3. Select **Load unpacked** and choose the repository's `extension` folder.
4. In the website, select **Copy for extension** on a profile.
5. Open a form, open the extension, paste the profile JSON, and select **Scan form**.
6. Review the suggested matches, select the fields to fill, and press **Fill selected**. Review the form and submit it yourself.

## Run tests

Requires Node.js:

```bash
npm test
```

The same test command runs automatically in GitHub Actions for pushes and pull requests.

## Privacy and limitations

- Documents are processed in the browser; this project does not upload them to a backend.
- PDF/OCR and DOCX libraries, plus OCR language data, are downloaded from CDNs and therefore require internet access on first use.
- Profile data is stored unencrypted in browser IndexedDB. Export a JSON backup and avoid saving highly sensitive information on shared devices.
- Extraction currently focuses on `Label: value` lines; it does not reliably parse tables or unstructured prose.
- The extension skips password fields, checkboxes, iframes, shadow DOM and custom widgets. Always review autofilled values before submitting a form.
