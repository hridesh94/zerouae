/* Emirates, industries, bio helper, calendar files and pop-up closing. Loaded before backend.js. */
const EMIRATES=['Abu Dhabi','Dubai','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'];
const INDUSTRIES=['Business consultancy and advisory','Commercial strategy','Brand strategy','Community and partnerships','Creative and media','Fintech and product','Health and wellness','Hospitality design','Legal and finance','Private equity','Real estate','Technology'];
const OUT='Outside the UAE';
const choices={};
// a select whose last option reveals a text box; the typed value becomes that option's value
function makeChoice(id,list,otherLabel,prompt,prefix){
 const sel=document.getElementById(id);if(!sel)return;
 sel.innerHTML='<option value="">Choose one</option>'+list.map(v=>`<option>${v}</option>`).join('')+`<option value="">${otherLabel}</option>`;
 const other=sel.options[sel.options.length-1],box=document.createElement('input');
 box.type='text';box.maxLength=60-prefix.length;box.placeholder=prompt;box.setAttribute('aria-label',prompt);box.hidden=true;box.className=sel.className+' mt-2';
 sel.after(box);
 const sync=()=>{const on=sel.selectedOptions[0]===other;box.hidden=!on;box.required=on;other.value=on&&box.value.trim()?prefix+box.value.trim():''};
 sel.addEventListener('change',sync);box.addEventListener('input',sync);sel.form?.addEventListener('reset',()=>setTimeout(sync));
 choices[id]=value=>{if(!value)return;if(list.includes(value)){sel.value=value}else{sel.selectedIndex=sel.options.length-1;box.value=value.startsWith(prefix)?value.slice(prefix.length):value}sync()};
}
function setChoice(id,value){const d=document.createElement('textarea');d.innerHTML=value||'';choices[id]?.(d.value)}
for(const x of['ap','pf']){
 const area=document.getElementById(x+'Area');
 if(area){const label=document.querySelector(`label[for="${x}Area"]`);label.textContent=x==='ap'?'Emirate *':'Emirate';
  makeChoice(x+'Area',EMIRATES,OUT,'Which country?',OUT+': ')}
 makeChoice(x+'Specialism',INDUSTRIES,'Other','Your industry','');
 const bio=document.getElementById(x+'Bio');
 if(bio){const row=document.createElement('div');row.className='bio-help';row.innerHTML='<button type="button">Copy a ChatGPT prompt</button><span></span>';bio.after(row);
  const count=row.lastChild,paint=()=>count.textContent=`${bio.value.length} of 600 characters`;
  bio.addEventListener('input',paint);bio.addEventListener('focus',paint);paint();
  const btn=row.firstChild;btn.onclick=async()=>{const text='Write my member profile for 0% Club, a private social club in the UAE that combines social life, sport and networking. Keep it under 600 characters, in the first person, plain and friendly. Ask me first for: my role and business, what I am looking for in business, the sports I enjoy, and one line about me personally.';
   try{await navigator.clipboard.writeText(text);btn.textContent='Prompt copied. Paste it into ChatGPT'}catch{window.prompt('Copy this prompt',text)}}}
}
function fillFilter(id,values,all){const s=document.getElementById(id);if(!s)return;const d=document.createElement('textarea');
 s.innerHTML=`<option value="all">${all}</option>`;[...new Set(values.filter(Boolean))].map(v=>(d.innerHTML=v,d.value)).sort().forEach(v=>s.add(new Option(v,v)))}
function addToCalendar(id){
 const ev=EVENTS.find(e=>e.id===id);if(!ev)return;
 const d=document.createElement('textarea'),plain=v=>(d.innerHTML=v||'',d.value),safe=v=>plain(v).replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n');
 const time=/(\d{1,2}):(\d{2})/.exec(ev.at_time)||[0,'18','00'],start=new Date(`${ev.starts_on}T${time[1].padStart(2,'0')}:${time[2]}:00+04:00`);
 const stamp=x=>x.toISOString().replace(/[-:]|\.\d{3}/g,'');
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//0% Club//EN','BEGIN:VEVENT',`UID:${ev.id}@0club`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${stamp(start)}`,`DTEND:${stamp(new Date(+start+72e5))}`,`SUMMARY:${safe(ev.title)}`,`LOCATION:${safe(ev.venue)}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));a.download='0club-gathering.ics';a.click();
}
// close pop-ups with Escape or a click outside
const shut=m=>{m.classList.add('hidden');m.classList.remove('flex');document.body.style.overflow=''};
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal-backdrop.flex').forEach(shut)});
document.addEventListener('mousedown',e=>{if(e.target.classList?.contains('modal-backdrop'))shut(e.target)});
if(location.search==='?partner'&&typeof openModal==='function')openModal('partnerModal');
