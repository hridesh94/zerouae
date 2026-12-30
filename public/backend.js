(()=>{
const db=supabase.createClient('https://whbdqcotjgamiioboewn.supabase.co','sb_publishable_uBI4Qfb5B-zNBRLuPNn2Fg_Mx1YUFOc');
const esc=v=>v===null?'':typeof v==='string'?v.replace(/[&<>"'`\\]/g,c=>'&#'+c.charCodeAt(0)+';'):v;
const rows=async q=>{const{data,error}=await q;if(error){alert(error.message);return[]}return data.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,esc(v)])))};
const run=async q=>{const{error}=await q;if(error)alert(error.message);return!error};
const fill=(a,b)=>a.splice(0,a.length,...b);
// birthdays are stored as MM-DD (no year); returns null when both boxes are empty, false when the date is impossible
const birthday=x=>{const d=document.getElementById(x+'Day').value,m=document.getElementById(x+'Month').value;if(!d&&!m)return null;return d&&m&&new Date(2000,m-1,+d).getDate()===+d?`${m}-${d}`:false};
const mon=d=>new Date(d+'T12:00').toLocaleString('en-GB',{month:'short'});
const page=document.getElementById('adminEventsList')?'admin':document.getElementById('directoryGrid')?'member':'public';
const hasStoredSession=(()=>{try{return Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k)&&(localStorage.getItem(k)||'').includes('access_token'))}catch{return false}})();

if(page==='public'){
 if(location.hash==='#apply'&&typeof openModal==='function'){openModal('registerModal')}
 const send=(sel,modal,table,map,msg)=>{const f=document.querySelector(sel);if(!f)return;f.onsubmit=async e=>{e.preventDefault();
  const v=[...f.querySelectorAll('input,select,textarea')].map(i=>i.value.trim());
  const{error}=await db.from(table).insert(map(v,f));
  if(error){
   if(/23505|duplicate|join_requests_one_pending_per_email/i.test(error.code+' '+error.message)){
    alert('An application with this email is already under review.');return;
   }
   alert(error.message);return;
  }
  f.reset();closeModal(modal);alert(msg)}};
 const q=(f,s)=>f.querySelector(s)?.value.trim()||null;
 const apply=document.getElementById('formApply');
 if(apply)apply.onsubmit=async e=>{e.preventDefault();
  const $=id=>document.getElementById(id),val=id=>$(id).value.trim(),say=t=>$('apStatus').textContent=t,btn=apply.querySelector('[type=submit]');
  let link=val('apLinkedin');if(!/^https?:\/\//i.test(link))link='https://'+link;link=link.replace(/^http:/i,'https:');
  if(!/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/in\/[^\s/]+/i.test(link))return say('Enter your LinkedIn profile link, like linkedin.com/in/your-name.');
  if(!apply.reportValidity())return;
  if(!$('apPhoto').files[0])return say('Add a profile photo.');
  const born=birthday('ap');if(born===false)return say('Check your birthday: choose a real day and month.');
  btn.disabled=true;btn.textContent='Sending…';say('');
  try{let photo=null;const file=$('apPhoto').files[0];
   if(file){const bmp=await createImageBitmap(file),side=Math.min(bmp.width,bmp.height),c=document.createElement('canvas');c.width=c.height=320;
    c.getContext('2d').drawImage(bmp,(bmp.width-side)/2,(bmp.height-side)/2,side,side,0,0,320,320);photo=c.toDataURL('image/jpeg',.8)}
   const texts=apply.querySelectorAll('input[type=text]');
   const{error}=await db.from('join_requests').insert({name:apply.querySelector('input[type=text]').value.trim(),email:apply.querySelector('[type=email]').value.trim(),mobile:apply.querySelector('[type=tel]').value.trim(),heard_from:apply.querySelector('select').value,linkedin:link,role:val('apRole'),company:val('apCompany'),bio:val('apBio'),birthday:born,birthday_offers:!!born&&$('apOffers').checked,specialism:val('apSpecialism'),area:val('apArea'),photo,referred_by:texts[texts.length-1].value.trim()||null});
   if(error)throw new Error(error.code==='23505'?'An application with this email is already under review.':error.message);
   apply.innerHTML='<h3 class="font-display text-xl font-semibold">Application sent</h3><p class="text-base text-slate-600">Our team will review your details. If you are approved, we will email you a welcome with how to sign in. Check your spam folder too.</p><a href="index.html" class="mt-2 inline-block rounded-full bg-[#205180] px-6 py-3 text-sm font-medium text-white">Back to home</a>'}
  catch(err){say(err.message);btn.disabled=false;btn.textContent='Submit application'}};
 // one sign-in screen: every "Sign in" goes straight to it
 document.querySelectorAll('[onclick*="signInModal"]').forEach(el=>{el.onclick=e=>{e.preventDefault();e.stopImmediatePropagation();location.href='members-area.html'}});
 const authVisTargets=hasStoredSession?[...document.querySelectorAll('header > div > div:last-child > button:not([aria-label]), #tab-landing section:first-of-type [onclick*="registerModal"], #tab-landing section:first-of-type [onclick*="signInModal"]:not(.rounded-full)')]:[];
 authVisTargets.forEach(el=>{el.style.visibility='hidden'});
 db.auth.getSession().then(async({data:{session}})=>{
  try{
   if(!session)return;
   const{data:a}=await db.rpc('my_access');if(!a?.member)return;
   const go=(el,url)=>{el.onclick=e=>{e.preventDefault();e.stopImmediatePropagation();location.href=url}};
   document.querySelectorAll('[onclick*="signInModal"]').forEach(el=>{
    go(el,'members-area.html');
    if(!/^\+\d+/.test(el.textContent.trim()))el.textContent='Open members area';
   });
   document.querySelectorAll('[onclick*="registerModal"]').forEach(el=>el.style.display='none');
   document.querySelectorAll('[onclick*="showTab(\'directory\')"],[onclick*="showTab(\\"directory\\")"]').forEach(el=>go(el,'members-area.html#directory'));
   document.querySelectorAll('[onclick*="showTab(\'perks\')"],[onclick*="showTab(\\"perks\\")"]').forEach(el=>go(el,'members-area.html#perks'));
   const hdrActions=document.querySelector('header > div > div:last-child');
   if(hdrActions&&!hdrActions.querySelector('[data-public-signout]')){
    const out=document.createElement('button');
    out.type='button';out.dataset.publicSignout='1';
    out.className='hidden h-9 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-lg px-2.5 text-sm font-medium text-slate-500 hover:text-[#0E1A2B] lg:inline-flex';
    out.textContent='Sign out';
    out.onclick=async()=>{await db.auth.signOut({scope:'local'}).catch(()=>{});location.reload()};
    hdrActions.insertBefore(out,hdrActions.lastElementChild);
   }
   const mobActions=document.querySelector('#mobileMenu .grid');
   if(mobActions&&!mobActions.querySelector('[data-public-signout]')){
    const out=document.createElement('button');
    out.type='button';out.dataset.publicSignout='1';
    out.className='h-10 cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-700';
    out.textContent='Sign out';
    out.onclick=async()=>{await db.auth.signOut({scope:'local'}).catch(()=>{});location.reload()};
    mobActions.append(out);
   }
  }finally{
   authVisTargets.forEach(el=>{el.style.visibility=''});
  }
 });
 send('form[onsubmit*="partnerModal"]','partnerModal','partner_enquiries',v=>({name:v[0],venue:v[1],email:v[2],details:v.slice(3).join(', ')}),'Thank you. Your enquiry has been sent.');
 const inv=document.getElementById('formInvite');if(inv)inv.onsubmit=e=>{e.preventDefault();alert('Invite codes are not active yet. Please use the application form.')};
 document.querySelectorAll('#formSignIn, form[onsubmit*="6-digit"]').forEach(f=>f.onsubmit=e=>{
  e.preventDefault();
  const email=(f.querySelector('input[type=email],input')?.value||'').trim().toLowerCase();
  if(!email)return;
  location.href='members-area.html?email='+encodeURIComponent(email);
 });
 return;
}

// Hide admin links on Members Area until admin access is verified
const adminLinks=page==='member'?[...document.querySelectorAll('a[href*="admin-console"]')]:[];
adminLinks.forEach(a=>{a.style.display='none'});

// Wire all Sign out links to actually end the Supabase session
[...document.querySelectorAll('a')].filter(a=>/^sign out$/i.test(a.textContent.trim())).forEach(a=>{
 a.addEventListener('click',async e=>{
  e.preventDefault();
  await db.auth.signOut({scope:'local'}).catch(()=>{});
  location.href='index.html';
 });
});

const initialTab=page==='member'&&/^#(directory|perks|gatherings)$/.test(location.hash)?location.hash.slice(1):null;
if(initialTab&&typeof showTab==='function')showTab(initialTab);

const gate=document.createElement('div');
gate.className=hasStoredSession?'gate gate-soft':'gate';
gate.innerHTML=`<form novalidate${hasStoredSession?' hidden':''}>
 <a href="index.html"><img src="assets/wordmark-navy.png" alt="0% Club"></a>
 <h1>${page==='admin'?'Admin':'Member'} sign in</h1>
 <div class="gate-step" data-step="email">
  <label for="gateEmail">Email</label><input id="gateEmail" type="email" autocomplete="username" inputmode="email">
  <label for="gatePass">Password</label><div class="pw"><input id="gatePass" type="password" autocomplete="current-password"><button type="button" aria-controls="gatePass">Show</button></div>
  <button type="submit">Sign in</button>
  <button type="button" id="gateCodeBtn" class="gate-alt">Email me a sign-in code</button>
  <button type="button" id="gateForgot" class="gate-link">Forgot password?</button>
 </div>
 <div class="gate-step" data-step="code" hidden>
  <label for="gateCode" id="gateCodeLabel">6-digit code</label>
  <div class="otp"><input id="gateCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6">${'<span aria-hidden="true"></span>'.repeat(6)}</div>
  <button type="submit">Verify code</button>
  <div class="gate-links"><button type="button" id="gateResend" class="gate-link">Resend code</button><button type="button" id="gateBack" class="gate-link">Change email</button></div>
 </div>
 <div class="gate-step" data-step="password" hidden>
  <label for="gateNew">New password (8 characters or more)</label><div class="pw"><input id="gateNew" type="password" autocomplete="new-password" minlength="8"><button type="button" aria-controls="gateNew">Show</button></div>
  <button type="submit">Save password</button>
  <button type="button" id="gateSkip" class="gate-link">Skip for now</button>
 </div>
 <p role="status"></p>
 <a class="gate-join" href="index.html#apply">Not a member yet? Register your interest</a>
</form>`;
document.body.append(gate);
gate.querySelectorAll('.pw button').forEach(b=>b.onclick=()=>{const i=b.previousElementSibling,show=i.type==='password';i.type=show?'text':'password';b.textContent=show?'Hide':'Show'});
const form=gate.firstChild,$g=q=>form.querySelector(q),em=$g('#gateEmail'),pw=$g('#gatePass'),codeInput=$g('#gateCode'),resend=$g('#gateResend'),boxes=form.querySelectorAll('.otp span');
let step='email',forgot=false,timer=null,busy=false,entering=false;
const say=t=>{$g('p').textContent=t||''};
const show=name=>{step=name;gate.classList.remove('gate-soft');form.hidden=false;form.querySelectorAll('[data-step]').forEach(d=>d.hidden=d.dataset.step!==name);say('')};
const mail=()=>em.value.trim().toLowerCase();
const friendly=m=>/database|not approved|signups not allowed/i.test(m)?'This email has not been approved yet.':/invalid login/i.test(m)?'Wrong email or password. No password yet? Use a sign-in code.':/failed to fetch|network/i.test(m)?'No connection. Check your internet and try again.':m;
const paint=()=>boxes.forEach((b,i)=>{b.textContent=codeInput.value[i]||'';b.classList.toggle('on',i===Math.min(codeInput.value.length,5))});
const cooldown=n=>{clearTimeout(timer);resend.disabled=n>0;resend.textContent=n>0?`Resend in ${n}s`:'Resend code';if(n>0)timer=setTimeout(cooldown,1000,n-1)};
const during=async(btn,label,fn)=>{if(busy)return;busy=true;const old=btn.textContent;btn.disabled=true;btn.textContent=label;say('');try{await fn()}catch(err){say(friendly(err.message||String(err)))}finally{busy=false;btn.textContent=old;btn.disabled=false}};
const must=({data,error})=>{if(error)throw error;return data};
const sendCode=btn=>during(btn,'Sending…',async()=>{
 if(!/^\S+@\S+\.\S+$/.test(mail()))return say('Enter your email address first.');
 must(await db.auth.signInWithOtp({email:mail()}));
 $g('#gateCodeLabel').textContent=`Enter the code sent to ${mail()}`;show('code');codeInput.value='';paint();codeInput.focus();setTimeout(cooldown,0,60)});
$g('#gateCodeBtn').onclick=e=>{forgot=false;sendCode(e.target)};
$g('#gateForgot').onclick=e=>{forgot=true;sendCode(e.target)};
resend.onclick=()=>sendCode(resend);
$g('#gateBack').onclick=()=>show('email');
$g('#gateSkip').onclick=()=>enter();
codeInput.oninput=()=>{codeInput.value=codeInput.value.replace(/\D/g,'').slice(0,6);paint();if(codeInput.value.length===6)form.requestSubmit()};
codeInput.onfocus=paint;
form.onsubmit=e=>{e.preventDefault();const btn=$g(`[data-step="${step}"] [type=submit]`);
 if(step==='email')during(btn,'Signing in…',async()=>{if(!mail()||!pw.value)return say('Enter your email and password, or ask for a sign-in code.');must(await db.auth.signInWithPassword({email:mail(),password:pw.value}));await enter()});
 else if(step==='code')during(btn,'Checking…',async()=>{if(codeInput.value.length!==6)return say('Enter all 6 digits.');
  const{user}=must(await db.auth.verifyOtp({email:mail(),token:codeInput.value,type:'email'}));
  if(forgot||!user.user_metadata?.has_password){show('password');$g('#gateSkip').hidden=forgot;$g('#gateNew').focus()}else await enter()});
 else during(btn,'Saving…',async()=>{const v=$g('#gateNew').value;if(v.length<8)return say('Use at least 8 characters.');must(await db.auth.updateUser({password:v,data:{has_password:true}}));await enter()})};
em.value=(new URLSearchParams(location.search).get('email')||'').trim().toLowerCase();

let access={};
async function enter(){
 if(entering)return;entering=true;
 try{
  const{data:{session}}=await db.auth.getSession();
  if(!session){show('email');return}
  const{data:a,error}=await db.rpc('my_access');
  // a network or server hiccup must never end the session
  if(error){show('email');say('Could not check your access. Refresh the page to try again.');return}
  if(!a[page]){
   if(a.member){location.replace('members-area.html');return}
   await db.auth.signOut({scope:'local'});show('email');say('This email does not have access.');return}
  access=a;
  if(a.admin)adminLinks.forEach(link=>{link.style.display=''});
  await(page==='admin'?admin():member());
  if(initialTab&&typeof showTab==='function')showTab(initialTab);
  gate.remove();
  if(location.search||location.hash)history.replaceState(null,'',location.pathname);
 }catch(err){show('email');say(friendly(err.message||String(err)))}
 finally{entering=false}
}

async function member(){
 const{data:{user}}=await db.auth.getUser();
 const myEmail=(user?.email||'').toLowerCase();
 const{data:own}=await db.rpc('my_profile');
 const[m,p,ev,mine,rsvps]=await Promise.all([
  rows(db.from('members').select('id,name,role,company,specialism,area,bio,img,open_to_intros,featured,linkedin,complete')),
  rows(db.from('partners').select('*')),
  rows(db.from('events').select('*').order('starts_on')),
  rows(db.from('intro_requests').select('to_member,status,created_at').eq('from_email',myEmail)),
  rows(db.from('event_rsvps').select('event_id,status').eq('member_email',myEmail))
 ]);
 const rsvpByEvent=Object.fromEntries(rsvps.map(r=>[r.event_id,r.status]));
 fillFilter('specialismFilter',m.filter(x=>x.complete).map(x=>x.specialism),'All industries');fillFilter('areaFilter',m.filter(x=>x.complete).map(x=>x.area),'All emirates');
 fill(MEMBERS,m.filter(x=>x.complete).map(x=>{x={...x,isSelf:x.id===own?.id};
  const reqs=mine.filter(i=>i.to_member===x.id);
  const status=reqs.some(i=>i.status==='intro_made'||i.status==='introduced')?'intro_made':reqs.length?'requested':undefined;
  return{...x,openToIntros:x.open_to_intros,status};
 }));
 fill(PERKS,p.map(x=>({...x,desc:x.description})));
 fill(EVENTS,ev.map(x=>({...x,month:mon(x.starts_on),day:String(+x.starts_on.slice(8)),time:x.at_time,desc:x.description,img:x.img||'',rsvp:rsvpByEvent[x.id]||null})));
 const start=new Date();start.setDate(1);start.setHours(0,0,0,0);
 remainingIntros=Math.max(0,5-mine.filter(i=>new Date(i.created_at)>=start).length);
 document.getElementById('introQuotaText').textContent=`${remainingIntros} of 5 warm intros remaining this month`;
 window.submitIntro=async e=>{e.preventDefault();const t=activeIntroTarget;if(!t)return;
  if(await run(db.from('intro_requests').insert({to_member:t.id,reason:document.getElementById('introReason').value}))){t.status='requested';remainingIntros--;document.getElementById('introQuotaText').textContent=`${remainingIntros} of 5 warm intros remaining this month`;closeModal('introModal');renderDirectory()}};
 window.setRsvp=async(eventId,status)=>{
  const evObj=EVENTS.find(e=>e.id===eventId);if(!evObj)return;
  const prev=evObj.rsvp,next=prev===status?null:status;
  evObj.rsvp=next;renderGatherings();
  const ok=await run(next
   ?db.from('event_rsvps').upsert({event_id:eventId,member_email:myEmail,status:next,updated_at:new Date().toISOString()},{onConflict:'event_id,member_email'})
   :db.from('event_rsvps').delete().eq('event_id',eventId).eq('member_email',myEmail));
  if(!ok){evObj.rsvp=prev;renderGatherings()}
 };
 renderDirectory();renderPerks();renderGatherings();
 await profile();
 qrCodes();
}

function qrCodes(){
 const open=window.openPerkModal;
 window.openPerkModal=i=>{open(i);const box=document.getElementById('perkQr');box.textContent='';
  if(typeof qrcode!=='function'){box.textContent='QR could not load. Show the code below.';return}
  const q=qrcode(0,'M');q.addData(PERKS[i].code.replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c)));q.make();
  box.innerHTML=q.createSvgTag({scalable:true,margin:2})};
}

async function profile(){
 const $=id=>document.getElementById(id),form=$('profileForm');if(!form)return;
 const{data:me}=await db.rpc('my_profile');
 let photo=null;
 const headerImg=document.querySelector('header [onclick*="profileModal"] img');
 const show=src=>{$('pfPreview').src=src;if(headerImg){headerImg.src=src;headerImg.style.cssText='width:28px;height:28px;border-radius:99px;object-fit:cover'}};
 if(me?.id){$('pfName').value=me.name||'';$('pfRole').value=me.role||'';$('pfCompany').value=me.company||'';$('pfBio').value=me.bio||'';setChoice('pfSpecialism',me.specialism);setChoice('pfArea',me.area);$('pfLinkedin').value=me.linkedin||'';if(me.birthday){[$('pfMonth').value,$('pfDay').value]=me.birthday.split('-')}$('pfOffers').checked=!!me.birthday_offers;show(me.img||'assets/palm-icon.png')}
 if(me?.id&&!me.complete){$('pfStatus').textContent='Complete your profile to appear in the directory.';openModal('profileModal')}
 $('pfPhoto').onchange=async e=>{const file=e.target.files[0];if(!file)return;
  try{const bmp=await createImageBitmap(file),side=Math.min(bmp.width,bmp.height),c=document.createElement('canvas');c.width=c.height=512;
   c.getContext('2d').drawImage(bmp,(bmp.width-side)/2,(bmp.height-side)/2,side,side,0,0,512,512);
   photo=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));$('pfPreview').src=URL.createObjectURL(photo);$('pfStatus').textContent=''}
  catch{$('pfStatus').textContent='That image could not be read. Use a JPG or PNG.'}};
 form.onsubmit=async e=>{e.preventDefault();const btn=form.querySelector('[type=submit]');btn.disabled=true;btn.textContent='Saving…';$('pfStatus').textContent='';
  const need=[...form.querySelectorAll('[required]')].find(i=>!i.value.trim());
  const hasPhoto=photo||(me?.img&&me.img!=='assets/palm-icon.png');
  let link=$('pfLinkedin').value.trim();if(link&&!/^https?:/i.test(link))link='https://'+link;link=link.replace(/^http:/i,'https:');
  if(need||!hasPhoto){$('pfStatus').textContent=!hasPhoto?'Add a profile photo.':'Fill in every field.';btn.disabled=false;btn.textContent='Save profile';need?.focus();return}
  const born=birthday('pf');if(born===false){$('pfStatus').textContent='Choose a real day and month for your birthday.';btn.disabled=false;btn.textContent='Save profile';return}
  try{let url=null;
   if(photo){const{data:{user}}=await db.auth.getUser(),path=`${user.id}/${Date.now()}.jpg`,bucket=db.storage.from('avatars');
    const{data:old}=await bucket.list(user.id);
    const{error}=await bucket.upload(path,photo,{contentType:'image/jpeg'});if(error)throw error;
    url=bucket.getPublicUrl(path).data.publicUrl;
    var stale=(old||[]).map(f=>`${user.id}/${f.name}`)}
   const{error}=await db.rpc('save_my_profile',{p_name:$('pfName').value,p_role:$('pfRole').value,p_company:$('pfCompany').value,p_bio:$('pfBio').value,p_img:url,p_specialism:$('pfSpecialism').value,p_area:$('pfArea').value,p_linkedin:link});if(error)throw error;
   const bd=await db.rpc('save_my_birthday',{p_birthday:born,p_offers:$('pfOffers').checked});if(bd.error)throw bd.error;
   if(stale?.length)await db.storage.from('avatars').remove(stale);
   location.reload()}
  catch(err){$('pfStatus').textContent=err.message;btn.disabled=false;btn.textContent='Save profile'}};
}

async function admin(){
 const unesc=s=>String(s??'').replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c));
 const $=id=>document.getElementById(id);
 const prepareVenueBlob=async file=>{
  const bmp=await createImageBitmap(file);
  const scale=Math.min(1,1200/Math.max(bmp.width,bmp.height));
  const c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(bmp.width*scale));
  c.height=Math.max(1,Math.round(bmp.height*scale));
  c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
  return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('Could not process image')),'image/jpeg',.85));
 };
 const uploadVenuePhoto=async(blob,folder)=>{
  const path=`${folder}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.jpg`;
  const bucket=db.storage.from('venues');
  const{error}=await bucket.upload(path,blob,{contentType:'image/jpeg'});
  if(error)throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
 };
 let evPhotoBlob=null,paPhotoBlob=null;
 const bindPhoto=(fileId,selectId,previewId,statusId,setBlob)=>{
  const fi=$(fileId),sel=$(selectId),prev=$(previewId),st=$(statusId);
  if(sel&&prev)sel.onchange=()=>{if(!fi?.files?.length)prev.src=sel.value};
  if(fi)fi.onchange=async e=>{
   const file=e.target.files[0];
   if(!file){setBlob(null);if(prev&&sel)prev.src=sel.value;if(st)st.textContent='';return}
   try{const b=await prepareVenueBlob(file);setBlob(b);if(prev)prev.src=URL.createObjectURL(b);if(st)st.textContent=''}
   catch{setBlob(null);fi.value='';if(st)st.textContent='Could not read that image. Use a JPG, PNG, or WebP.'}
  };
 };
 bindPhoto('evPhotoFile','evImg','evPhotoPreview','evPhotoStatus',b=>{evPhotoBlob=b});
 bindPhoto('paPhotoFile','paImg','paPhotoPreview','paPhotoStatus',b=>{paPhotoBlob=b});

 let members=[];
 const load=async()=>{
  const[ap,it,me,ad,ev,rv,pa,eq]=await Promise.all([
   rows(db.from('join_requests').select('*').order('created_at',{ascending:false})),
   rows(db.from('intro_requests').select('*')),
   rows(db.rpc('admin_members')),
   rows(db.from('admins').select('email,role')),
   rows(db.from('events').select('*').order('starts_on')),
   rows(db.from('event_rsvps').select('event_id,member_email,status')),
   rows(db.from('partners').select('*').order('sponsor',{ascending:false}).order('name')),
   rows(db.from('partner_enquiries').select('*').order('created_at',{ascending:false}))
  ]);
  const adminByEmail=Object.fromEntries(ad.map(a=>[unesc(a.email).toLowerCase(),a.role]));
  const nameByEmail=Object.fromEntries(me.map(m=>[unesc(m.email).toLowerCase(),m.name]));
  members=me;
  APPLICATIONS=ap.map(a=>({...a,heardFrom:a.heard_from||''}));
  INTROS=it.map(i=>({...i,from:i.from_email,to:me.find(m=>m.id===i.to_member)?.name||'Member'}));
  MEMBERS=me.map(m=>({...m,openToIntros:m.open_to_intros,adminRole:adminByEmail[unesc(m.email).toLowerCase()]||null}));
  EVENTS=ev.map(e=>{
   const mine=rv.filter(r=>r.event_id===e.id);
   const who=s=>mine.filter(r=>r.status===s).map(r=>nameByEmail[unesc(r.member_email).toLowerCase()]||r.member_email);
   return{...e,date:e.starts_on,time:e.at_time,img:e.img||'',going:who('going'),interested:who('interested')};
  });
  PARTNERS=pa.map(p=>({...p,claims:0}));
  ENQUIRIES=eq;
  renderBirthdays();renderAdmins(ad);renderSummary();renderNotifications();renderApps();renderIntros();renderMembers();renderCalendar();renderEvents();renderPartners();
 };
 const save=async q=>{await run(q);await load()};
 // next 30 days, counted in Dubai time; only people who opted in
 const renderBirthdays=async()=>{
  const panel=$('panel-members');if(!panel)return;
  const list=await rows(db.rpc('admin_members'));
  const now=new Date(new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Dubai'})+'T00:00');
  const soon=list.filter(m=>m.birthday&&m.birthday_offers).map(m=>{const[mm,dd]=m.birthday.split('-').map(Number);let on=new Date(now.getFullYear(),mm-1,dd);if(on<now)on=new Date(now.getFullYear()+1,mm-1,dd);return{...m,on,days:Math.round((on-now)/864e5)}}).filter(m=>m.days<=30).sort((a,b)=>a.days-b.days);
  let box=$('birthdays');if(!box){box=document.createElement('div');box.id='birthdays';box.className='admins mb-8';panel.prepend(box)}
  box.innerHTML=`<h2 class="font-display text-lg font-semibold">Birthdays in the next 30 days</h2>`+(soon.map(m=>{const text=`Happy birthday, ${unesc(m.name).split(' ')[0]}!\n\nWarm wishes from everyone at 0% Club.`;
   return `<div class="ev"><div class="min-w-0 flex-1"><div class="font-semibold">${m.name}</div><div class="text-sm text-slate-500">${m.days===0?'Today':m.on.toLocaleDateString('en-GB',{day:'numeric',month:'long'})}</div></div><a class="rounded-full border border-slate-200 px-4 py-2 text-sm" href="mailto:${m.email}?subject=${encodeURIComponent('Happy birthday from 0% Club')}&body=${encodeURIComponent(text)}">Email wishes</a></div>`}).join('')||'<p class="mt-2 text-sm text-slate-500">None coming up.</p>');
 };
 const renderAdmins=list=>{
  const panel=$('panel-settings');if(!panel)return;
  const can=access.super_admin,people=list.filter(a=>a.role!=='developer'),field='h-11 w-full rounded-lg border border-slate-300 px-3';
  panel.innerHTML=`<div class="admins"><h2 class="font-display text-lg font-semibold">Admins</h2>
  ${people.map(a=>`<div class="ev"><div class="min-w-0 flex-1"><div class="truncate font-semibold">${a.email}</div><div class="text-sm text-slate-500">${a.role==='super_admin'?'Super admin':'Admin'}</div></div>${can?`<button type="button" data-remove="${a.email}" class="h-10 rounded-lg border border-slate-200 px-4 text-sm">Remove access</button>`:''}</div>`).join('')||'<p class="text-sm text-slate-500">No admins yet.</p>'}
  ${can?`<form id="adminForm" class="mt-6 space-y-3"><label class="block text-sm">Name<input id="adName" class="${field}" required></label><label class="block text-sm">Email<input id="adEmail" type="email" class="${field}" required></label><label class="block text-sm">Role<select id="adRole" class="${field}"><option value="admin">Admin</option><option value="super_admin">Super admin</option></select></label><button class="h-11 rounded-lg bg-[#205180] px-6 text-sm font-medium text-white">Add admin</button></form>`:''}</div>`;
  panel.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const email=unesc(b.closest('.ev').querySelector('.truncate').textContent);if(confirm(`Remove admin access for ${email}?`))save(db.from('admins').delete().eq('email',email))});
  const f=$('adminForm');if(f)f.onsubmit=async e=>{e.preventDefault();const email=$('adEmail').value.trim();
   if(await run(db.rpc('add_admin',{p_email:email,p_name:$('adName').value,p_role:$('adRole').value}))){alert(`Added. Ask them to open ${location.origin}/admin-console, enter ${email} and choose "Email me a sign-in code".`);await load()}};
 };
 let deciding=false;
 window.decideApp=async(id,status)=>{
  if(deciding)return;deciding=true;
  const buttons=[...document.querySelectorAll('[onclick^="decideApp"]')];buttons.forEach(b=>{b.disabled=true;b.style.opacity=.5});
  const{data,error}=await db.functions.invoke('admin-approve',{body:{action:'decide_application',id,status}});
  if(error||data?.error){
   alert(data?.error||error?.message||'Could not update application.');
  }else if(status==='approved'&&data?.email_error){
   alert('Member approved, but the welcome email could not be sent yet: '+data.email_error);
  }
  await load();
  deciding=false;
 };
 window.markIntro=(id,noteId)=>save(db.from('intro_requests').update({status:'intro_made',note:document.getElementById(noteId||('note-'+id))?.value||''}).eq('id',id));
 window.dismissEnquiry=id=>{if(confirm('Dismiss this partner enquiry?'))save(db.from('partner_enquiries').delete().eq('id',id))};
 window.toggleMember=(id,f)=>{const m=members.find(x=>x.id===id),k=f==='openToIntros'?'open_to_intros':f;save(db.from('members').update({[k]:!m[k]}).eq('id',id))};
 window.removeMember=async id=>{
  const m=members.find(x=>x.id===id);if(!m)return;
  if(!confirm(`Remove ${unesc(m.name)} from 0% Club? They will lose access immediately.`))return;
  const{data,error}=await db.functions.invoke('admin-approve',{body:{action:'revoke_member',member_id:id}});
  if(error||data?.error)alert(data?.error||error?.message||'Could not remove member.');
  await load();
 };
 window.addEvent=async e=>{
  e.preventDefault();
  const btn=$('evSaveBtn'),st=$('evPhotoStatus');
  if(btn){btn.disabled=true;btn.textContent='Saving…'}
  if(st)st.textContent='';
  try{
   const img=evPhotoBlob?await uploadVenuePhoto(evPhotoBlob,'events'):($('evImg')?.value||'');
   const ok=await run(db.from('events').insert({
    title:$('evTitle').value.trim(),
    venue:$('evVenue').value.trim(),
    starts_on:$('evDate').value,
    at_time:$('evTime').value.trim(),
    description:($('evDesc')?.value||'').trim(),
    img
   }));
   if(ok){
    e.target.reset();evPhotoBlob=null;
    if($('evPhotoPreview')&&$('evImg'))$('evPhotoPreview').src=$('evImg').value;
    await load();
   }
  }catch(err){if(st)st.textContent=err.message||'Could not upload photo.'}
  finally{if(btn){btn.disabled=false;btn.textContent='Save gathering'}}
 };
 window.deleteEvent=id=>{if(confirm('Remove this gathering?'))save(db.from('events').delete().eq('id',id))};
 window.toggleSponsor=id=>save(db.from('partners').update({sponsor:!PARTNERS.find(p=>p.id===id).sponsor}).eq('id',id));
 window.cancelPartnerEdit=()=>{
  const f=$('partnerForm');if(f)f.reset();
  paPhotoBlob=null;
  if($('paId'))$('paId').value='';
  if($('paPhotoPreview')&&$('paImg'))$('paPhotoPreview').src=$('paImg').value;
  if($('paPhotoStatus'))$('paPhotoStatus').textContent='';
  if($('partnerFormTitle'))$('partnerFormTitle').textContent='Add partner';
  if($('paSaveBtn'))$('paSaveBtn').textContent='Add partner';
  if($('paCancelBtn'))$('paCancelBtn').classList.add('hidden');
 };
 window.editPartner=id=>{
  const p=PARTNERS.find(x=>x.id===id);if(!p)return;
  paPhotoBlob=null;
  if($('paPhotoFile'))$('paPhotoFile').value='';
  if($('paPhotoStatus'))$('paPhotoStatus').textContent='';
  $('paId').value=p.id;
  $('paName').value=unesc(p.name);
  $('paCategory').value=unesc(p.category);
  $('paDiscount').value=unesc(p.discount);
  $('paCode').value=unesc(p.code);
  $('paDesc').value=unesc(p.description);
  $('paSponsor').checked=!!p.sponsor;
  const imgVal=unesc(p.img);
  if(imgVal&&![...$('paImg').options].some(o=>o.value===imgVal)){
   const opt=document.createElement('option');opt.value=imgVal;opt.textContent='Uploaded photo';
   $('paImg').append(opt);
  }
  if(imgVal){$('paImg').value=imgVal;if($('paPhotoPreview'))$('paPhotoPreview').src=imgVal}
  $('partnerFormTitle').textContent='Edit partner';
  $('paSaveBtn').textContent='Save changes';
  $('paCancelBtn').classList.remove('hidden');
  $('partnerForm').scrollIntoView({behavior:'smooth',block:'nearest'});
 };
 window.savePartner=async e=>{
  e.preventDefault();
  const btn=$('paSaveBtn'),st=$('paPhotoStatus'),id=$('paId').value.trim();
  const prevLabel=btn?btn.textContent:'Save';
  if(btn){btn.disabled=true;btn.textContent='Saving…'}
  if(st)st.textContent='';
  try{
   const img=paPhotoBlob?await uploadVenuePhoto(paPhotoBlob,'partners'):$('paImg').value;
   const payload={
    name:$('paName').value.trim(),
    category:$('paCategory').value.trim(),
    discount:$('paDiscount').value.trim(),
    code:$('paCode').value.trim().toUpperCase(),
    description:$('paDesc').value.trim(),
    img,
    sponsor:$('paSponsor').checked
   };
   if(!payload.name||!payload.discount||!payload.code)return;
   const ok=await run(id?db.from('partners').update(payload).eq('id',id):db.from('partners').insert(payload));
   if(ok){cancelPartnerEdit();await load()}
  }catch(err){if(st)st.textContent=err.message||'Could not upload photo.'}
  finally{if(btn){btn.disabled=false;btn.textContent=$('paId')?.value?'Save changes':'Add partner'}}
 };
 window.deletePartner=async id=>{
  const p=PARTNERS.find(x=>x.id===id);
  if(!confirm(`Remove ${unesc(p?.name||'this partner')}?`))return;
  if($('paId')?.value===id)cancelPartnerEdit();
  await save(db.from('partners').delete().eq('id',id));
 };
 await load();
}

enter();
})();
