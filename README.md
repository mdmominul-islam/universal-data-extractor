# Universal Data Extractor

A browser-based document data extractor with an optional Chromium Manifest V3 form-autofill extension. It runs without a backend or paid API.

## Project structure

```text
.
├── index.html                 # Website entry point
├── app.js / extract.js / style.css  # Root compatibility files
├── web/                       # Organized website source copies
├── extension/                 # Chrome/Edge extension (load this folder)
├── manifest.json / popup.*    # Root compatibility copies
├── tests/test.js              # Asset, syntax and extraction smoke tests
├── package.json
└── .github/workflows/test.yml # GitHub Actions checks
```

Root-level copies are intentionally retained for compatibility with earlier downloads and local workflows. The organized copies remain in `web/` and `extension/`.

## Run locally

Do not open `index.html` by double-clicking it. Start a local web server from the repository root:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Install the browser extension

1. Open `chrome://extensions` in Chrome or Edge.
2. Turn on **Developer mode**.
3. Select **Load unpacked** and choose the repository's `extension` folder.
4. In the website, select **Copy for extension** on a profile.
5. Open a form, open the extension, paste the profile JSON, and select **Scan form**.
6. Review the suggested matches, select the fields to fill, and press **Fill selected**. Review the form and submit it yourself.

## Tests

Requires Node.js:

```bash
npm test
```

The tests check JavaScript syntax, website asset paths, extension manifest paths, and a sample extraction. GitHub Actions runs the same checks on pushes and pull requests.

## Privacy and limitations

- Documents are processed in the browser; this project does not upload them to a backend.
- PDF/OCR and DOCX libraries, plus OCR language data, are downloaded from CDNs and therefore require internet access.
- Profile data is stored unencrypted in this browser. Export a JSON backup and avoid saving highly sensitive information on shared devices.
- Extraction currently focuses on `Label: value` lines; it does not reliably parse tables or unstructured prose.
- Always review autofilled values before submitting a form.
