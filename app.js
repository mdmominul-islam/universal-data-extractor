const $=id=>document.getElementById(id),say=t=>$('status').textContent=t;
let db,profiles=[],cur;
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=()=>db.transaction('p','readwrite').objectStore('p');
const save=()=>req(store().put(cur)).catch(e=>say('Not saved: '+e.message));
const make=(name,fields=[])=>({id:crypto.randomUUID(),name,fields});
function el(tag,props){return Object.assign(document.createElement(tag),props)}
function render(){$('list').replaceChildren(...profiles.map(p=>el('option',{value:p.id,textContent:p.name,selected:p===cur})));
$('stats').textContent=`${profiles.length} profiles, ${cur.fields.length} fields in this one`;
const q=$('search').value.toLowerCase();
$('fields').replaceChildren(...cur.fields.filter(f=>(f.key+f.value).toLowerCase().includes(q)).map(f=>{
const row=el('div',{className:'field'});
const bind=p=>{const i=el('input',{value:f[p],ariaLabel:p});i.onchange=()=>{f[p]=i.value;save()};return i};
const c=el('button',{textContent:'Copy',onclick:()=>navigator.clipboard.writeText(f.value).then(()=>say('Copied.'))});
const x=el('button',{textContent:'Delete',onclick:()=>{cur.fields.splice(cur.fields.indexOf(f),1);save();render()}});
row.append(bind('key'),bind('value'),c,x,el('small',{textContent:f.source?`${f.confidence} · ${f.source}: ${f.line}`:'added by you'}));return row}))}
function download(name,text,type){const a=el('a',{href:URL.createObjectURL(new Blob([text],{type})),download:name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('list').onchange=e=>{cur=profiles.find(p=>p.id===e.target.value);render()};
$('new').onclick=()=>{const n=prompt('Profile name','Academic');if(!n)return;cur=make(n);profiles.push(cur);save();render()};
$('del').onclick=async()=>{if(!confirm('Delete '+cur.name+'?'))return;await req(store().delete(cur.id));profiles=profiles.filter(p=>p!==cur);if(!profiles.length){profiles=[make('Personal')];cur=profiles[0];await save()}cur=profiles[0];render()};
$('add').onclick=()=>{cur.fields.push({key:'New field',value:''});$('search').value='';save();render()};
$('search').oninput=render;
$('run').onclick=()=>{const found=extract($('text').value,$('files').files.length?[...$('files').files].map(f=>f.name).join(', '):'pasted text');
const fresh=found.filter(n=>!cur.fields.some(f=>f.key===n.key&&f.value===n.value));cur.fields.push(...fresh);save();render();say(`Added ${fresh.length} fields to ${cur.name}. Check them.`);location.hash='profile'};
async function read(f,ocr){const ext=f.name.split('.').pop().toLowerCase();
if(ext==='txt')return f.text();
if(ext==='docx')return(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value;
if(['jpg','jpeg','png'].includes(ext))return ocr(f);
if(ext!=='pdf')throw Error('unsupported file type');
const base='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/',lib=await import(base+'pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc=base+'pdf.worker.min.mjs';
const doc=await lib.getDocument({data:await f.arrayBuffer(),isEvalSupported:false}).promise,pages=[];
for(let i=1;i<=Math.min(doc.numPages,30);i++){const page=await doc.getPage(i);let t=(await page.getTextContent()).items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('');
if($('force').checked||!t.trim()){const viewport=page.getViewport({scale:2}),c=el('canvas',{width:viewport.width,height:viewport.height});await page.render({canvasContext:c.getContext('2d'),viewport}).promise;t=await ocr(c)}pages.push(t)}
if(doc.numPages>30)say('Only the first 30 pages were read.');await doc.destroy();return pages.join('\n')}
$('files').onchange=async()=>{let worker;const ocr=async s=>{worker??=await Tesseract.createWorker(['eng','ben']);return(await worker.recognize(s)).data.text};
$('run').disabled=$('files').disabled=true;$('text').value='';const texts=[],errors=[];
for(const f of $('files').files){say('Reading '+f.name+'…');try{if(f.size>20e6)throw Error('over 20 MB');texts.push(await read(f,ocr))}catch(e){errors.push(f.name+': '+e.message)}}
await worker?.terminate();$('text').value=texts.join('\n\n');$('run').disabled=$('files').disabled=false;say(errors.length?'Could not read '+errors.join('; '):'Done. Check the text, then add details.')};
$('copy').onclick=()=>navigator.clipboard.writeText(JSON.stringify(cur)).then(()=>say('Profile copied. Paste it into the extension.'));
$('json').onclick=()=>download('profiles.json',JSON.stringify(profiles,null,2),'application/json');
$('csv').onclick=()=>{const q=s=>'"'+String(s).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';download('profile.csv','\ufeff'+[['Field','Value'],...cur.fields.map(f=>[f.key,f.value])].map(r=>r.map(q).join(',')).join('\n'),'text/csv')};
$('imp').onchange=async e=>{try{const data=[JSON.parse(await e.target.files[0].text())].flat();
if(!data.every(p=>typeof p.name==='string'&&Array.isArray(p.fields)&&p.fields.every(f=>typeof f.key==='string'&&typeof f.value==='string')))throw Error('wrong format');
for(const p of data){cur=make(p.name,p.fields);profiles.push(cur);await save()}render();say('Imported.')}catch(x){say('Import failed: '+x.message)}e.target.value=''};
(async()=>{const o=indexedDB.open('ude',1);o.onupgradeneeded=()=>o.result.createObjectStore('p',{keyPath:'id'});db=await req(o);profiles=await req(store().getAll());
if(!profiles.length){profiles=[make('Personal')];cur=profiles[0];await save()}cur=profiles[0];render()})().catch(e=>say('Storage unavailable: '+e.message));
