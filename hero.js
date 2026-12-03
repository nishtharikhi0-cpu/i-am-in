(()=>{
const R=document.documentElement,intro=document.getElementById('intro'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seen=false;try{seen=sessionStorage.getItem('inIntro')==='1'}catch(e){}
function ready(){R.classList.add('ready');startPhone()}
function finish(){if(R.classList.contains('introdone'))return;R.classList.add('introdone');R.classList.remove('intro');try{sessionStorage.setItem('inIntro','1')}catch(e){}
  setTimeout(ready,120);setTimeout(()=>intro&&intro.remove(),1200)}
if(!intro||reduce||seen){intro&&intro.remove();R.classList.add('introdone');ready()}
else{
  R.classList.add('intro');
  // zoom far enough that the glass covers the whole viewport
  const g=()=>{const w=296*.634,h=400*.654;return Math.max(innerWidth/w,innerHeight/h)*1.25};
  intro.style.setProperty('--z',g().toFixed(2));
  const t=[setTimeout(()=>intro.classList.add('open'),800),setTimeout(()=>intro.classList.add('zoom'),3300),setTimeout(finish,4900)];
  const skip=()=>{t.forEach(clearTimeout);finish()};
  document.getElementById('iskip').onclick=skip;
  addEventListener('keydown',e=>{if(e.key==='Escape')skip()},{once:true});
  setTimeout(finish,8000);
}
// the one screen: live home screen of the app inside the iPhone
function startPhone(){const scr=document.getElementById('scr');if(!scr||scr.dataset.on)return;scr.dataset.on=1;
  const f=document.createElement('iframe');f.src='app/V2Home.html';f.title='In app home screen';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.pointerEvents='none';f.style.opacity=0;f.style.transition='opacity .4s';
  f.onload=()=>{try{const st=f.contentDocument.createElement('style');st.textContent='span[style*="width:162px;height:32px"]{display:none!important}html,body{overflow:hidden!important}';f.contentDocument.head.appendChild(st)}catch(e){}f.style.opacity=1};
  scr.appendChild(f)}
// gentle parallax: UI pieces drift with the pointer, each at its own depth
const stage=document.getElementById('stage');
if(stage&&!reduce&&matchMedia('(pointer:fine)').matches){const els=[...stage.querySelectorAll('.fl')];let raf=0;
  stage.closest('.hero').addEventListener('pointermove',e=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    els.forEach(el=>{const d=+el.dataset.d||10;el.style.transform=`translate(${(-x*d).toFixed(1)}px,${(-y*d).toFixed(1)}px)`})})});
  stage.closest('.hero').addEventListener('pointerleave',()=>els.forEach(el=>el.style.transform=''))}
})();
