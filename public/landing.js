(()=>{const cards=[0,1,2].map(i=>document.getElementById('acc-body-'+i).parentElement);
cards[0].parentElement.className='xrow';
const on=c=>cards.forEach(x=>{x.classList.toggle('on',x===c);x.setAttribute('aria-expanded',x===c)});
cards.forEach((c,i)=>{c.classList.add('xc');c.tabIndex=0;c.setAttribute('role','button');c.querySelector('button').tabIndex=-1;
c.style.setProperty('--img',`url("assets/venues/${['clap-hero','sexy-fish-1','els-golf-2'][i]}.jpg")`);
['pointerenter','click','focus'].forEach(e=>c.addEventListener(e,()=>on(c)))});on(cards[0])})();
