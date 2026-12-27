const assert=require('assert'),{extract}=require('./extract.js');
const r=extract('পিতা: করিম\nDOB: 12 May 1990\nMobile No: ০১৭১২৩৪৫৬৭৮','t');
assert.deepStrictEqual(r.map(f=>f.value),['করিম','1990-05-12','01712345678']);console.log('Extraction tests passed.');
