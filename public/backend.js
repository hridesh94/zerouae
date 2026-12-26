(()=>{
const db=supabase.createClient('https://whbdqcotjgamiioboewn.supabase.co','sb_publishable_uBI4Qfb5B-zNBRLuPNn2Fg_Mx1YUFOc');
const esc=v=>v===null?'':typeof v==='string'?v.replace(/[&<>"'`\\]/g,c=>'&#'+c.charCodeAt(0)+';'):v;
const rows=async q=>{const{data,error}=await q;if(error){alert(error.message);return[]}return data.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,esc(v)])))};
const run=async q=>{const{error}=await q;if(error)alert(error.message);return!error};
const fill=(a,b)=>a.splice(0,a.length,...b);
const mon=d=>new Date(d+'T12:00').toLocaleString('en-GB',{month:'short'});
const page=document.getElementById('adminEventsList')?'admin':document.getElementById('directoryGrid')?'member':'public';

if(page==='public'){
 const send=(sel,modal,table,map,msg)=>{const f=document.querySelector(sel);if(!f)return;f.onsubmit=async e=>{e.preventDefault();
  const v=[...f.querySelectorAll('input,select,textarea')].map(i=>i.value.trim());
  if(await run(db.from(table).insert(map(v,f)))){f.reset();closeModal(modal);alert(msg)}}};
 const q=(f,s)=>f.querySelector(s)?.value.trim()||null;
 send('#formApply','registerModal','join_requests',(v,f)=>({name:v[0],email:q(f,'[type=email]'),mobile:q(f,'[type=tel]'),linkedin:q(f,'[type=url]'),referred_by:f.querySelectorAll('[type=text]')[1]?.value||null,heard_from:q(f,'select')}),'Thank you. Your application has been sent.');
 send('form[onsubmit*="partnerModal"]','partnerModal','partner_enquiries',v=>({name:v[0],venue:v[1],email:v[2],details:v.slice(3).join(', ')}),'Thank you. Your enquiry has been sent.');
 const inv=document.getElementById('formInvite');if(inv)inv.onsubmit=e=>{e.preventDefault();alert('Invite codes are not active yet. Please use the application form.')};
 document.querySelectorAll('form[onsubmit*="6-digit"]').forEach(f=>f.onsubmit=e=>{e.preventDefault();location.href='members-area.html?email='+encodeURIComponent(f.querySelector('input').value)});
 return;
}

const gate=document.createElement('div');
gate.style.cssText='position:fixed;inset:0;z-index:999;background:#F6F8FA;display:grid;place-items:center;padding:20px';
gate.innerHTML=`<form style="width:min(360px,100%);display:grid;gap:12px;text-align:center"><h2 style="font:600 24px Merriweather,serif">${page==='admin'?'Admin':'Member'} sign-in</h2><input type="email" required placeholder="Email" style="padding:12px;border:1px solid #ccd"><input inputmode="numeric" placeholder="Code, if your email has one" hidden style="padding:12px;border:1px solid #ccd"><button style="padding:12px;background:#205180;color:#fff">Send code</button><p role="status"></p><a href="index.html">Back to site</a></form>`;
document.body.append(gate);
const form=gate.firstChild,[em,code]=form.querySelectorAll('input'),btn=form.querySelector('button'),say=t=>form.querySelector('p').textContent=t;
em.value=new URLSearchParams(location.search).get('email')||'';
form.onsubmit=async e=>{e.preventDefault();btn.disabled=true;
 const{error}=code.hidden?await db.auth.signInWithOtp({email:em.value,options:{emailRedirectTo:location.origin+location.pathname}}):await db.auth.verifyOtp({email:em.value,token:code.value.trim(),type:'email'});
 btn.disabled=false;if(error)return say(error.message);
 if(code.hidden){code.hidden=false;btn.textContent='Sign in';say('Open the link in your email, or enter the code.')}else enter()};

async function enter(){
 const{data:{session}}=await db.auth.getSession();if(!session)return;
 const{data:a}=await db.rpc('my_access');
 if(!a?.[page]){await db.auth.signOut();return say('This email does not have access yet.')}
 await(page==='admin'?admin():member());gate.remove();
}

async function member(){
 const[m,p,ev,mine]=await Promise.all([rows(db.from('members').select('id,name,role,company,specialism,area,bio,img,open_to_intros,featured')),rows(db.from('partners').select('*')),rows(db.from('events').select('*').order('starts_on')),rows(db.from('intro_requests').select('to_member,created_at').eq('from_email',(await db.auth.getUser()).data.user.email))]);
 fill(MEMBERS,m.map(x=>({...x,openToIntros:x.open_to_intros,status:mine.some(i=>i.to_member===x.id)?'requested':undefined})));
 fill(PERKS,p.map(x=>({...x,desc:x.description})));
 fill(EVENTS,ev.map(x=>({...x,month:mon(x.starts_on),day:String(+x.starts_on.slice(8)),time:x.at_time,desc:x.description})));
 const start=new Date();start.setDate(1);start.setHours(0,0,0,0);
 remainingIntros=Math.max(0,5-mine.filter(i=>new Date(i.created_at)>=start).length);
 document.getElementById('introQuotaText').textContent=`${remainingIntros} of 5 warm intros remaining this month`;
 window.submitIntro=async e=>{e.preventDefault();const t=activeIntroTarget;if(!t)return;
  if(await run(db.from('intro_requests').insert({to_member:t.id,reason:document.getElementById('introReason').value}))){t.status='requested';remainingIntros--;document.getElementById('introQuotaText').textContent=`${remainingIntros} of 5 warm intros remaining this month`;closeModal('introModal');renderDirectory()}};
 renderDirectory();renderPerks();renderGatherings();
}

async function admin(){
 let members=[];
 const load=async()=>{
  const[ap,it,me,ev,pa]=await Promise.all([rows(db.from('join_requests').select('*').order('created_at',{ascending:false})),rows(db.from('intro_requests').select('*')),rows(db.from('members').select('id,name,company,area,open_to_intros,featured')),rows(db.from('events').select('*').order('starts_on')),rows(db.from('partners').select('*'))]);
  members=me;
  APPLICATIONS=ap.map(a=>({...a,heardFrom:a.heard_from||''}));
  INTROS=it.map(i=>({...i,from:i.from_email,to:me.find(m=>m.id===i.to_member)?.name||'Member'}));
  MEMBERS=me.map(m=>({...m,openToIntros:m.open_to_intros}));
  EVENTS=ev.map(e=>({...e,date:e.starts_on,time:e.at_time}));
  PARTNERS=pa.map(p=>({...p,claims:0}));
  renderApps();renderIntros();renderMembers();renderCalendar();renderEvents();renderPartners();
 };
 const save=async q=>{await run(q);await load()};
 window.decideApp=(id,status)=>save(db.from('join_requests').update({status}).eq('id',id));
 window.markIntro=id=>save(db.from('intro_requests').update({status:'introduced',note:document.getElementById('note-'+id)?.value||''}).eq('id',id));
 window.toggleMember=(id,f)=>{const m=members.find(x=>x.id===id),k=f==='openToIntros'?'open_to_intros':f;save(db.from('members').update({[k]:!m[k]}).eq('id',id))};
 window.addEvent=e=>{e.preventDefault();const v=i=>document.getElementById(i).value;save(db.from('events').insert({title:v('evTitle'),venue:v('evVenue'),starts_on:v('evDate'),at_time:v('evTime')}));e.target.reset()};
 window.deleteEvent=id=>{if(confirm('Remove this gathering?'))save(db.from('events').delete().eq('id',id))};
 window.toggleSponsor=id=>save(db.from('partners').update({sponsor:!PARTNERS.find(p=>p.id===id).sponsor}).eq('id',id));
 await load();
}
enter();
})();
