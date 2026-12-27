const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { extract } = require('../web/extract.js');

const root = path.join(__dirname, '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const asset of ['style.css', 'extract.js', 'app.js']) {
  assert.ok(fs.existsSync(path.join(root, asset)), 'Missing website asset: ' + asset);
  assert.ok(index.includes('"' + asset + '"'), 'index.html does not load ' + asset);
}
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'extension/manifest.json'), 'utf8'));
assert.equal(manifest.manifest_version, 3);
assert.ok(fs.existsSync(path.join(root, 'extension', manifest.action.default_popup)));
assert.ok(fs.existsSync(path.join(root, 'extension/popup.js')));

const result = extract(
  'পিতা: করিম\nDOB: 12 May 1990\nMobile No: ০১৭১২৩৪৫৬৭৮',
  'test input'
);
assert.deepEqual(
  result.map(field => field.value),
  ['করিম', '1990-05-12', '01712345678']
);
console.log('Website assets, extension manifest, syntax and extraction tests passed.');
