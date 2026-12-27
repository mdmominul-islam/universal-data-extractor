const $=id=>document.getElementById(id);let rows=[],tabId,url;
const run=async(func,args=[])=>(await chrome.scripting.executeScript({target:{tabId},func,args}))[0].result;
function scan(){return[...document.querySelectorAll('input,textarea,select')].filter(e=>!e.disabled&&!e.readOnly&&e.getClientRects().length&&!['hidden','password','file','submit','button','reset','image','checkbox'].includes(e.type)).map((e,i)=>{e.dataset.ude=i;
const hints=[...[...(e.labels||[])].map(l=>l.textContent),e.getAttribute('aria-label'),e.name,e.id,e.placeholder,e.autocomplete,e.previousElementSibling?.textContent,e.type==='radio'?e.closest('fieldset')?.querySelector('legend')?.textContent:''].filter(Boolean);
return{i,hints,type:e.type,current:e.type==='radio'?(e.checked?'selected':''):e.value}})}
function fill(items,url){if(location.href!==url)return -1;let n=0;for(const{i,value}of items){const e=document.querySelector(`[data-ude="${i}"]`);if(!e)continue;const same=s=>s.trim().toLowerCase()===value.trim().toLowerCase();
if(e.type==='radio'){if(![e.value,...[...e.labels].map(l=>l.textContent)].some(same))continue;e.click();n++;continue}
let v=value;if(e.tagName==='SELECT'){const o=[...e.options].find(o=>same(o.text)||same(o.value));if(!o)continue;v=o.value}
const old=e.value;e.value=v;if(e.value!==v){e.value=old;continue}e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));n++}return n}
const clean=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/[_\-*:.]+/g,' ').replace(/\s+/g,' ').trim();
const SYN={'full name':['name','applicant name'],phone:['mobile','mobile number','tel','phone number','contact number'],email:['email address','e mail'],cgpa:['gpa'],institution:['university name','university','institution name'],'date of birth':['dob','bday','birth date'],'first name':['given name'],'last name':['family name','surname'],'postal code':['zip','zip code']};
$('scan').onclick=async()=>{try{const data=JSON.parse($('data').value);const[t]=await chrome.tabs.query({active:true,currentWindow:true});tabId=t.id;const fields=await run(scan);url=await run(()=>location.href);
rows=[];$('list').replaceChildren(...fields.map(f=>{const hs=f.hints.map(clean);
const exact=data.fields.filter(d=>hs.includes(clean(d.key))),loose=data.fields.filter(d=>(SYN[clean(d.key)]||[]).some(s=>hs.includes(s))),found=exact.length?exact:loose;
const label=document.createElement('label'),box=document.createElement('input'),val=document.createElement('input');box.type='checkbox';val.type='text';val.value=found[0]?.value||'';
const sure=exact.length===1&&!f.current&&f.type!=='radio';box.checked=sure;
const note=!found.length?'no match':sure?'matched':f.current?'has a value, tick to overwrite':'uncertain, check';
label.append(box,` ${f.hints[0]||'Unlabelled'} (${note})`,val);rows.push({i:f.i,box,val});return label}));
$('fill').hidden=!rows.length;$('msg').textContent=rows.length+' fields found.'}catch(e){$('msg').textContent='Scan failed: '+e.message}};
$('fill').onclick=async()=>{const items=rows.filter(r=>r.box.checked&&r.val.value).map(r=>({i:r.i,value:r.val.value}));if(!items.length||!confirm('Fill '+items.length+' fields on '+new URL(url).origin+'?'))return;
try{const n=await run(fill,[items,url]);$('msg').textContent=n<0?'The page changed. Scan again.':n+' filled. Review and submit yourself.'}catch(e){$('msg').textContent='Fill failed: '+e.message}};
