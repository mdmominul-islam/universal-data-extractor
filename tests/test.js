const assert = require('node:assert/strict');
const { extract } = require('../web/extract.js');

const result = extract(
  'পিতা: করিম\nDOB: 12 May 1990\nMobile No: ০১৭১২৩৪৫৬৭৮',
  'test input'
);

assert.deepEqual(
  result.map(field => field.value),
  ['করিম', '1990-05-12', '01712345678']
);

console.log('Extraction tests passed.');
