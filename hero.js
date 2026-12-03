(()=>{
const T=[["V2Home","Plan a trip",4400,[261,320]],["V2WAAsk","Asks who’s in",3300,[111,701]],["V2WAInfer","Reads the chat",3300,[114,701]],["V2Picks","Picks for the group",3300,[115,730]],["V2WAPoll","Runs the vote",3000,[122,423]],["V2WAKabir","Sorts money in private",3500,[71,566]],["V2WADM","Catches Zoya up",3300,[69,658]],["V2Visa","Tracks every visa",3300,[195,715]],["V2ZoyaScan","Scans a passport",3500,[154,720]],["V2SplitKabir","Splits the flights",3300,[195,686]],["V2BookedSide","Passes for everyone",4600,null]];
const scr=document.getElementById('scr');if(!scr)return;
const cap=document.getElementById('tcap'),dots=document.getElementById('tdots'),tap=document.getElementById('tap'),btn=document.getElementById('tplay');
const isl=document.querySelector('.island'),n1=document.querySelector('.n1'),n2=document.querySelector('.n2');
const S=()=>parseFloat(getComputedStyle(document.querySelector('.iphone')).getPropertyValue('--s'))||.74;
T.forEach((t,i)=>{const d=document.createElement('i');dots.appendChild(d)});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let i=-1,cur=null,timer=0,playing=!reduce,visible=true,busy=false;
const NOTCH='span[style*="width:162px;height:32px"]{display:none!important}html,body{overflow:hidden!important}';
function frame(n){return new Promise(res=>{const f=document.createElement('iframe');f.src='app/'+n+'.html';f.title='In app screen';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.className='in';f.style.pointerEvents='none';
 f.onload=()=>{try{const st=f.contentDocument.createElement('style');st.textContent=NOTCH;f.contentDocument.head.appendChild(st)}catch(e){}setTimeout(()=>res(f),120)};scr.insertBefore(f,tap)})}
function press(f,x,y){try{const d=f.contentDocument;let el=d.elementFromPoint(x,y);el=el&&(el.closest('a,button,.pill2')||el);if(!el)return;el.style.transition='transform .14s cubic-bezier(.2,.8,.2,1)';el.style.transform='scale(.95)';setTimeout(()=>{el.style.transform=''},170)}catch(e){}}
function ripple(x,y){const s=S();tap.style.left=x*s+'px';tap.style.top=y*s+'px';tap.classList.remove('go');void tap.offsetWidth;tap.classList.add('go')}
async function go(k){if(busy)return;busy=true;clearTimeout(timer);
 const prev=T[i];if(cur&&prev&&prev[3]&&k===(i+1)%T.length){ripple(...prev[3]);press(cur,...prev[3]);await new Promise(r=>setTimeout(r,320))}
 i=k;const t=T[i];cap.style.opacity=0;
 const f=await frame(t[0]);if(!cur)f.style.transition='none';requestAnimationFrame(()=>{f.classList.remove('in');if(cur){const old=cur;old.classList.add('out');setTimeout(()=>old.remove(),700)}cur=f;const p=scr.querySelector('.poster');if(p)setTimeout(()=>p.remove(),700)});
 setTimeout(()=>{cap.textContent=t[1];cap.style.opacity=1},200);
 [...dots.children].forEach((d,j)=>d.classList.toggle('on',j===i));
 n1.classList.toggle('on',i>=5&&i<=6);n2.classList.toggle('on',i===7||i===8);
 if(i===5||i===7||i===10){isl.classList.add('wide');setTimeout(()=>isl.classList.remove('wide'),1300)}
 busy=false;schedule()}
function schedule(){clearTimeout(timer);if(playing&&visible)timer=setTimeout(()=>go((i+1)%T.length),T[i][2])}
btn.onclick=()=>{playing=!playing;btn.textContent=playing?'❚❚':'▶';btn.setAttribute('aria-label',playing?'Pause the tour':'Play the tour');if(playing)go((i+1)%T.length);else clearTimeout(timer)};
dots.addEventListener('click',e=>{const k=[...dots.children].indexOf(e.target);if(k>=0)go(k)});
if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)schedule();else clearTimeout(timer)}).observe(scr);
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;visible?schedule():clearTimeout(timer)});
if(reduce){btn.textContent='▶';btn.setAttribute('aria-label','Play the tour')}
go(0);
})();
