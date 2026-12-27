// Turns every file input into a tap-or-drop tile with a preview. The input keeps working as before.
document.querySelectorAll('input[type=file]').forEach(input=>{
 const tile=document.createElement('label');tile.className='up';
 const pic=document.createElement('span');pic.className='up-pic';pic.textContent='+';
 const text=document.createElement('span');
 const idle='<b>Choose a photo</b><small>JPG, PNG or WebP</small>';text.innerHTML=idle;
 const old=input.closest('label');
 if(old&&old.querySelector('img')){tile.classList.add('up-has');old.replaceWith(tile);const img=old.querySelector('img');pic.replaceChildren(img)}else input.before(tile);
 input.className='sr-only';tile.append(pic,text,input);
 const paint=()=>{const f=input.files[0];if(!f){text.innerHTML=idle;if(!tile.classList.contains('up-has'))pic.textContent='+';return}
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)){input.value='';text.innerHTML='<b>That file type does not work</b><small>Use a JPG, PNG or WebP photo</small>';return}
  const img=pic.querySelector('img')||document.createElement('img');img.src=URL.createObjectURL(f);img.alt='';pic.replaceChildren(img);
  text.innerHTML='<b>Change photo</b><small></small>';text.lastChild.textContent=f.name};
 input.addEventListener('change',paint);
 input.form?.addEventListener('reset',()=>setTimeout(paint));
 ['dragover','dragleave','drop'].forEach(t=>tile.addEventListener(t,e=>{e.preventDefault();tile.classList.toggle('over',t==='dragover');
  if(t==='drop'&&e.dataTransfer.files[0]){input.files=e.dataTransfer.files;input.dispatchEvent(new Event('change',{bubbles:true}))}}));
});
