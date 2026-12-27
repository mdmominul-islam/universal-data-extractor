const ALIASES={'Full Name':'name|full name|নাম|পূর্ণ নাম','First Name':'first name|given name','Middle Name':'middle name','Last Name':'last name|surname|family name',
'Date of Birth':'date of birth|dob|birth date|জন্ম তারিখ','Gender':'gender|sex|লিঙ্গ','Nationality':'nationality|জাতীয়তা','Religion':'religion|ধর্ম','Marital Status':'marital status|বৈবাহিক অবস্থা',
'Passport Number':'passport|passport no|passport number','National ID':'nid|nid no|id no|national id|national id number','Father Name':"father|father's name|father name|পিতা|পিতার নাম",'Mother Name':"mother|mother's name|mother name|মাতা|মাতার নাম",
'Email':'email|e-mail|email address|ইমেইল','Phone':'phone|phone no|mobile|mobile no|mobile number|phone number|মোবাইল|ফোন','Present Address':'address|present address|current address|বর্তমান ঠিকানা','Permanent Address':'permanent address|স্থায়ী ঠিকানা',
'Country':'country','City':'city','Postal Code':'postal code|post code|zip|zip code','Institution':'institution|institution name|university|university name|college',
'Degree':'degree','Major':'major|subject','Department':'department','CGPA':'cgpa|gpa','Organization':'organization|company|employer','Job Title':'job title|designation|position'};
const norm=s=>s.normalize('NFC').replace(/[’‘]/g,"'").toLowerCase().replace(/[.*]/g,'').replace(/\s+/g,' ').trim();
const LOOKUP=new Map(Object.entries(ALIASES).flatMap(([k,v])=>v.split('|').map(a=>[norm(a),k])));
function toISO(v){const M='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');let x,y,m,d;
if(x=v.match(/^(\d{4})[-\/.](\d\d?)[-\/.](\d\d?)$/))[,y,m,d]=x;else if(x=v.match(/^(\d\d?)[-\/.](\d\d?)[-\/.](\d{4})$/))[,d,m,y]=x;
else if(x=v.match(/^(\d\d?)[ -]([a-z]{3,9})[ ,-]+(\d{4})$/i)){d=x[1];m=M.indexOf(x[2].slice(0,3).toLowerCase())+1;y=x[3]}else return v;
const t=new Date(Date.UTC(y,m-1,d));return t.getUTCMonth()==m-1&&t.getUTCDate()==d?t.toISOString().slice(0,10):v}
function extract(text,source){const out=[];
const add=(key,value,confidence,line)=>{if(!out.some(f=>f.key===key&&f.value===value))out.push({key,value,confidence,source,line})};
for(const line of text.split(/\r?\n/)){const m=line.match(/^\s*([^:：=]{2,40})[:：=](?!\/\/)\s*(.+)$/);if(!m)continue;
const known=LOOKUP.get(norm(m[1]));let v=m[2].trim();
if(['Phone','National ID','Date of Birth'].includes(known))v=v.replace(/[০-৯]/g,c=>'০১২৩৪৫৬৭৮৯'.indexOf(c));
if(known==='Date of Birth')v=toISO(v);add(known||m[1].trim(),v,known?'label match':'custom, check',line.trim())}
if(!out.some(f=>f.key==='Email'))for(const e of text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi)||[])add('Email',e,'pattern only, check',e);
return out}
if(typeof module!=='undefined')module.exports={extract};
