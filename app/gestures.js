// Gestures for the In app screens: drag the Explore windows, swipe the Picks cards,
// tap a seat for its boarding pass. Works on its own page, in the viewer and in play.html.
(()=>{
const d=document,w=window,id=(location.pathname.split('/').pop()||'').replace('.html','');
w.__drag=false;
d.addEventListener('pointerdown',()=>{w.__drag=false},true);
d.addEventListener('click',e=>{if(w.__drag){e.preventDefault();e.stopImmediatePropagation();w.__drag=false}},true);

function explore(){const xs=d.querySelector('.xs');if(!xs)return;const step=264,max=3;let down=false,sx=0,sl=0,vx=0,lx=0,lt=0;
 xs.style.cursor='grab';xs.style.touchAction='pan-y';
 xs.addEventListener('pointerdown',e=>{down=true;sx=lx=e.clientX;sl=xs.scrollLeft;lt=performance.now();vx=0;xs.style.scrollSnapType='none';xs.style.scrollBehavior='auto';xs.style.cursor='grabbing';xs.setPointerCapture(e.pointerId)});
 xs.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;if(Math.abs(dx)>4)w.__drag=true;xs.scrollLeft=sl-dx;const n=performance.now();vx=(e.clientX-lx)/Math.max(1,n-lt);lx=e.clientX;lt=n});
 const end=()=>{if(!down)return;down=false;if(w.__drag)SND('swipe');xs.style.cursor='grab';let i=Math.round((xs.scrollLeft-vx*140)/step);i=Math.max(0,Math.min(max,i));
  const from=xs.scrollLeft,to=i*step,t0=performance.now(),D=420;
  const ease=t=>1-Math.pow(1-t,3);
  const tick=n=>{const k=Math.min(1,(n-t0)/D);xs.scrollLeft=from+(to-from)*ease(k);if(k<1)requestAnimationFrame(tick);else xs.style.scrollSnapType=''};requestAnimationFrame(tick)};
 xs.addEventListener('pointerup',end);xs.addEventListener('pointercancel',end);
}

function picks(){const stack=d.querySelector('.pstack');if(!stack)return;stack.style.userSelect='none';stack.style.webkitUserSelect='none';stack.addEventListener('dragstart',e=>e.preventDefault());
 const cards=[...stack.querySelectorAll('.pcard')];
 // order: [front, middle, back]
 let order=[cards.find(c=>!c.classList.contains('b1')&&!c.classList.contains('b2')),cards.find(c=>c.classList.contains('b1')),cards.find(c=>c.classList.contains('b2'))].filter(Boolean);
 const SP='transform .5s cubic-bezier(.2,.8,.2,1),opacity .4s ease';
 const place=(instant)=>order.forEach((c,i)=>{c.classList.remove('b1','b2');if(i)c.classList.add('b'+i);c.style.zIndex=3-i;c.style.transition=instant?'none':SP;c.style.transform='';c.style.opacity=''});
 place(true);
 let down=false,sx=0,sy=0,card=null,fly=false;
 stack.style.touchAction='pan-y';
 stack.addEventListener('pointerdown',e=>{if(fly)return;card=order[0];if(!card||!card.contains(e.target))return;down=true;sx=e.clientX;sy=e.clientY;card.style.transition='none';stack.setPointerCapture(e.pointerId)});
 stack.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>4)w.__drag=true;
  card.style.transform='translate('+dx+'px,'+dy*.25+'px) rotate('+dx/16+'deg)';
  // the next card leans in as you drag
  const k=Math.min(1,Math.abs(dx)/140),n=order[1];if(n){n.style.transition='none';n.style.transform='translateX('+(26-26*k)+'px) scale('+(.94+.06*k)+')';n.style.opacity=.9+.1*k}});
 const end=e=>{if(!down)return;down=false;const dx=e.clientX-sx;
  if(Math.abs(dx)>90){fly=true;SND('swipe');const dir=Math.sign(dx),c=order[0];c.style.transition='transform .42s cubic-bezier(.3,.6,.2,1),opacity .35s ease';c.style.transform='translate('+dir*480+'px,-30px) rotate('+dir*22+'deg)';c.style.opacity=0;
   order=order.slice(1).concat([c]);order.forEach((x,i)=>{if(x!==c){x.classList.remove('b1','b2');if(i)x.classList.add('b'+i);x.style.zIndex=3-i;x.style.transition=SP;x.style.transform='';x.style.opacity=''}});
   setTimeout(()=>{c.classList.remove('b1','b2');c.classList.add('b'+(order.length-1));c.style.zIndex=1;c.style.transition='none';c.style.transform='translateX(70px) scale(.82)';c.style.opacity=0;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.transition=SP;c.style.transform='';c.style.opacity='';fly=false}))},430)}
  else{place(false)}};
 stack.addEventListener('pointerup',end);stack.addEventListener('pointercancel',end);
}

function passes(){const tabs=[...d.querySelectorAll('.vtab')],tk=d.querySelector('.tk');if(!tk||!tabs.length)return;
 const cells=[...tk.querySelectorAll('.cv')];const INI=['K','S','M','K','M','D'],ZONE=['2','2','2','3','3','3'],BOARD=['12:35 AM','12:35 AM','12:35 AM','12:45 AM','12:45 AM','12:45 AM'];
 const css=d.createElement('style');css.textContent=`.vtab{cursor:pointer;transition:transform .2s cubic-bezier(.2,.8,.2,1)}.vtab:active{transform:scale(.92)}
 .tkload{position:absolute;inset:0;z-index:20;background:#fff;border-radius:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;opacity:0;transition:opacity .18s}
 .tkload.on{opacity:1}.tkload .ap2{display:flex;justify-content:space-between;width:220px;font-family:'Bricolage Grotesque',Figtree,sans-serif;font-size:24px;font-weight:500;color:#1F1F1F}
 .tkload .rt{position:relative;width:190px;height:34px}.tkload .rt::before{content:"";position:absolute;left:0;right:0;top:50%;border-top:1.5px dashed #C7C7CC}
 .tkload .pl{position:absolute;top:50%;left:0;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:15px;background:#1F1F1F;display:flex;align-items:center;justify-content:center;animation:tkfly .95s cubic-bezier(.45,0,.25,1) both}
 @keyframes tkfly{to{left:100%}}.tkload .who{display:flex;align-items:center;gap:8px;font:500 14px Figtree,sans-serif;color:#1F1F1F}.tkload .who img{width:28px;height:28px;border-radius:50%;object-fit:cover}
 .tkload .sk{width:190px;height:8px;border-radius:4px;background:linear-gradient(90deg,#F0F0F2 30%,#FAFAFA 50%,#F0F0F2 70%);background-size:300% 100%;animation:tkskl 1s linear infinite}.tkload .sk.s{width:120px}
 @keyframes tkskl{from{background-position:100% 0}to{background-position:-100% 0}}.tkload .msg{font:13px Figtree,sans-serif;color:#8E8E93}
 .tk.flipin{animation:tkin .5s cubic-bezier(.2,.8,.2,1)}@keyframes tkin{from{transform:perspective(900px) rotateX(-10deg) translateY(10px)}}`;d.head.appendChild(css);
 if(getComputedStyle(tk).position==='static')tk.style.position='relative';
 let busy=false;
 tabs.forEach((t,i)=>t.addEventListener('click',()=>{if(busy||t.classList.contains('on'))return;busy=true;tabs.forEach(x=>x.classList.remove('on'));t.classList.add('on');
  const img=t.querySelector('img'),name=img.alt,seat=t.querySelector('.s').textContent;
  const L=d.createElement('div');L.className='tkload';L.innerHTML='<div class="ap2"><span>BLR</span><span>KIX</span></div><div class="rt"><span class="pl"><svg width="16" height="16" viewBox="0 0 24 24"><path fill="#fff" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)"/></svg></span></div><div class="sk"></div><div class="sk s"></div><div class="who"><img src="'+img.src+'" alt="">Printing '+name+'’s pass…</div>';
  tk.appendChild(L);SND('print');requestAnimationFrame(()=>L.classList.add('on'));
  setTimeout(()=>{cells[0].textContent=name+' '+INI[i]+'.';cells[1].textContent=seat;if(cells[3])cells[3].textContent=BOARD[i];if(cells[4])cells[4].textContent=ZONE[i];
   L.classList.remove('on');tk.classList.remove('flipin');void tk.offsetWidth;tk.classList.add('flipin');setTimeout(()=>{L.remove();busy=false},220)},1000)}));
}
// ---- Arrivals: messages land one by one, In "types" (one morphing diamond) before it speaks ----
const DIA='<span class="dia1" role="img" aria-label="In is typing"><i></i></span>';
const DCSS='.dia1{display:inline-block;width:16px;height:16px;position:relative}.dia1 i{position:absolute;inset:2px;border-radius:3px;transform:rotate(45deg);background:linear-gradient(135deg,#25259A,#8E98F2,#E8642C);background-size:200% 200%;animation:gmorph 1.1s ease-in-out infinite,gdg 2.4s linear infinite}@keyframes gmorph{0%,100%{transform:rotate(45deg) scale(1);border-radius:3px}50%{transform:rotate(135deg) scale(.72);border-radius:50%}}@keyframes gdg{to{background-position:200% 0}}'
 +'.gtyp{display:inline-flex;align-items:center;height:40px;padding:0 16px;border-radius:20px;background:#F2F2F3;align-self:flex-start}'
 +'.gin{opacity:0;transform:translateY(24px) scale(.985);transition:opacity .45s ease,transform .65s cubic-bezier(.16,1,.3,1)}.gtyp.wa{background:#fff;box-shadow:0 1px .5px rgba(0,0,0,.13);border-radius:12px 12px 12px 4px;height:36px}.gin.on{opacity:1;transform:none}'
 +'.gtoast{position:fixed;left:50%;bottom:104px;transform:translate(-50%,12px);opacity:0;background:#1F1F1F;color:#fff;font:500 13px/1.3 Figtree,sans-serif;padding:10px 14px;border-radius:14px;z-index:99;transition:.3s;white-space:nowrap}.gtoast.on{opacity:1;transform:translate(-50%,0)}'
 +'.gcaret{display:inline-block;width:2px;height:17px;background:#1F1F1F;margin-left:1px;vertical-align:-3px;animation:gblink 1s steps(1) infinite}@keyframes gblink{50%{opacity:0}}'
 +'.gsend{width:36px;height:36px;border-radius:18px;background:#1F1F1F;display:flex;align-items:center;justify-content:center;flex:none;cursor:pointer;animation:gpop .3s cubic-bezier(.3,1.6,.5,1)}@keyframes gpop{from{transform:scale(.4)}}';
function css(){if(d.getElementById('gcss'))return;const s=d.createElement('style');s.id='gcss';s.textContent=DCSS;d.head.appendChild(s)}
const col=()=>[...d.querySelectorAll('div[style*="justify-content:flex-end"]')].find(e=>getComputedStyle(e).position==='absolute'&&e.children.length>1);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function stream(el){const full=el.textContent;const nodes=el.innerHTML;el.textContent='';const ws=full.split(' ');for(let j=0;j<ws.length;j++){el.textContent+=(j?' ':'')+ws[j];await wait(45)}el.innerHTML=nodes}
const SND=k=>{try{if(top!==w&&top.__snd){top.__snd(k);return}}catch(e){}FX(k)};
// ---- feel: tiny synthesised sounds and the iPhone selection haptic ----
let _ac=null;const ac=()=>{if(_ac)return _ac;try{const C=w.AudioContext||w.webkitAudioContext;if(C)_ac=new C()}catch(e){}return _ac};
['pointerdown','touchstart','keydown'].forEach(ev=>d.addEventListener(ev,()=>{const a=ac();if(a&&a.state==='suspended')a.resume().catch(()=>{})},{capture:true,passive:true}));
const FX=k=>{const a=ac();if(!a||a.state!=='running')return;const t=a.currentTime+.005,sr=a.sampleRate;
 if(k==='tick'){const n=Math.floor(sr*.012),b=a.createBuffer(1,n,sr),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,6);
  const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='highpass';f.frequency.value=2400;const g=a.createGain();g.gain.value=.22;s.connect(f).connect(g).connect(a.destination);s.start(t);return}
 if(k==='shutter'){const D=1.2,n=Math.floor(sr*D),b=a.createBuffer(1,n,sr),c=b.getChannelData(0);for(let i=0;i<n;i++){const x=i/sr;const rib=Math.max(0,Math.sin(x*2*Math.PI*(24-8*x/D)));c[i]=(Math.random()*2-1)*(.35+.65*Math.pow(rib,6))}
  const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=.9;f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(2600,t+D*.8);
  const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.14,t+.1);g.gain.setValueAtTime(.14,t+D*.7);g.gain.exponentialRampToValueAtTime(.0005,t+D);s.connect(f).connect(g).connect(a.destination);s.start(t);
  const o=a.createOscillator(),og=a.createGain(),tc=t+D-.05;o.type='sine';o.frequency.setValueAtTime(140,tc);o.frequency.exponentialRampToValueAtTime(70,tc+.12);og.gain.setValueAtTime(0,tc);og.gain.linearRampToValueAtTime(.3,tc+.005);og.gain.exponentialRampToValueAtTime(.001,tc+.16);o.connect(og).connect(a.destination);o.start(tc);o.stop(tc+.2);return}
 if(k==='flip'){const D=.32,n=Math.floor(sr*D),b=a.createBuffer(1,n,sr),c=b.getChannelData(0);for(let i=0;i<n;i++){const x=i/n;c[i]=(Math.random()*2-1)*Math.sin(Math.PI*x)*(.6+.4*Math.sin(x*40))}
  const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(1400,t);f.frequency.linearRampToValueAtTime(3800,t+D);
  const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12,t+.06);g.gain.exponentialRampToValueAtTime(.0005,t+D);s.connect(f).connect(g).connect(a.destination);s.start(t)}};
// iOS 18 Safari plays the system selection haptic when a switch control toggles; elsewhere a 6ms vibration
let _hl=null;const HAP=()=>{try{if(navigator.vibrate){navigator.vibrate(6);return}
 if(!_hl){_hl=d.createElement('label');_hl.setAttribute('aria-hidden','true');_hl.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';const i=d.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;_hl.appendChild(i);d.body.appendChild(_hl)}
 _hl.click()}catch(e){}};

const VIDEO=(()=>{try{return !!top.__video}catch(e){return false}})();
const isWA=()=>!!d.querySelector('div[style*="#EFE7DE"]');
const fromIn=k=>k.classList.contains('bb')||k.classList.contains('dmb')||/^\s*(trip planner)/.test((k.innerText||'').replace(/\s+/g,' ').slice(0,60))||/trip planner/.test((k.innerText||'').slice(0,40));
const mine=k=>k.classList.contains('dmo')||k.classList.contains('ub')||getComputedStyle(k).alignSelf==='flex-end';
async function arrive(){const c=col();if(!c){w.__arrived=true;return}css();const kids=[...c.children];kids.forEach(k=>k.classList.add('gin'));await wait(window!==top?(VIDEO?650:800):250);
 const wa=isWA();
 for(const k of kids){
  if(fromIn(k)){const t=d.createElement('div');t.className='gtyp gin'+(wa?' wa':'');t.innerHTML=DIA;c.insertBefore(t,k);requestAnimationFrame(()=>t.classList.add('on'));await wait(wa?1000:850);t.remove();SND('pop');k.classList.add('on');
   if(k.classList.contains('bb')&&!k.children.length)await stream(k);await wait(k.querySelector('.wcard,.tks,img')?1400:500)}
  else{const m=mine(k);SND(m?'send':(k.textContent.trim().length<3?'none':'pop'));k.classList.add('on');await wait(m?650:(k.querySelector('img:not([style*="26px"])')?900:620))}
 }w.__arrived=true}
// ---- Composer: tap it and the message types itself, tap send and it lands, In answers ----
const SAY={V2Trip:['Add Zoya too please','Done. Zoya’s on the list, I’ll ask her with the others.'],
 V2Connect:['Send it to the whole group','Will do. Connect WhatsApp and it goes out in one go.'],
 V2Synced:['Who’s still thinking?','Kabir and Zoya. I’m talking to both privately, nobody gets chased in the group.'],
 V2Visa:['Remind Sana tonight?','Done. I’ll nudge Sana privately at 8 PM.'],
 V2Split:['Can Kabir pay later?','Yes. I’ll hold his seat and split his share over three months.'],
 V2SplitKabir:['Thanks for sorting Kabir','Anytime. Everyone’s seat is safe.'],
 V2Flight:['Any earlier flight?','The 1:15 AM is the only one that lands all six together. I’ll watch for drops.'],
 V2BookedSide:['Send everyone their pass','Sent. Each person got theirs on WhatsApp.'],
 V2ZoyaNo:['Ask Zoya what’s up','On it. I’ll ask her privately and only tell you what she’s OK sharing.'],
 V2ZoyaWhy:['Can you help with her passport?','Yes. I’ll walk her through it, one page at a time.'],
 V2Home:['Plan a weekend in Goa','Love it. Who’s coming? I’ll start a trip and ask them for you.'],
 _:['What’s next?','Next up: everyone’s documents. I’ll let you know the moment one is missing.']};
function composer(){const ph=[...d.querySelectorAll('span')].find(s=>/^(Say something…|Message College gang…|Message In…)$/.test(s.textContent.trim())&&s.closest('div[style*="border-radius:26px"]'));if(!ph||id==='V2Chat'||id==='V2Home')return;
 const box=ph.closest('div[style*="border-radius:26px"]');box.style.cursor='text';let state=0;const [q,a]=SAY[id]||SAY._;
 const mic=box.lastElementChild;
 box.addEventListener('click',async e=>{e.preventDefault();e.stopPropagation();css();
  if(state===0){state=1;ph.dataset.o=ph.textContent;ph.style.color='#1F1F1F';ph.style.whiteSpace='nowrap';ph.style.overflow='hidden';ph.textContent='';const car=d.createElement('span');car.className='gcaret';
   box.style.boxShadow='0 0 0 1.5px #1F1F1F,0 10px 30px -14px rgba(0,0,0,.25)';
   for(let i=1;i<=q.length;i++){SND('key');ph.textContent=q.slice(0,i);ph.appendChild(car);await wait(30+Math.random()*40)}
   const s=d.createElement('span');s.className='gsend';s.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
   if(mic)mic.style.display='none';box.appendChild(s);state=2;return}
  if(state!==2)return;state=3;box.querySelector('.gsend').remove();if(mic)mic.style.display='';ph.textContent=ph.dataset.o;ph.style.color='#A1A1A6';box.style.boxShadow='';
  let c=col();if(!c){c=d.createElement('div');c.style.cssText='position:absolute;left:16px;right:16px;bottom:96px;display:flex;flex-direction:column;gap:8px;justify-content:flex-end;z-index:7';d.querySelector('.ap,body').appendChild(c)}
  SND('send');const me=d.createElement('div');me.className='gin';me.style.cssText='align-self:flex-end;max-width:78%;background:#1F1F1F;color:#fff;font:15px/1.35 Figtree,sans-serif;padding:10px 14px;border-radius:20px 20px 6px 20px';me.textContent=q;c.appendChild(me);requestAnimationFrame(()=>me.classList.add('on'));c.scrollTop=1e5;
  await wait(500);const t=d.createElement('div');t.className='gtyp gin';t.innerHTML=DIA;c.appendChild(t);requestAnimationFrame(()=>t.classList.add('on'));await wait(1000);t.remove();
  const r=d.createElement('div');r.className='gin';r.style.cssText='align-self:flex-start;max-width:82%;background:#F2F2F3;color:#1F1F1F;font:15px/1.4 Figtree,sans-serif;padding:10px 14px;border-radius:20px 20px 20px 6px';SND('pop');r.textContent=a;c.appendChild(r);requestAnimationFrame(()=>r.classList.add('on'));await stream(r);state=0},true)}
// ---- Links that go nowhere get a word instead of silence ----
function deadlinks(){d.addEventListener('click',e=>{const a=e.target.closest('a[href="#"]');if(!a)return;e.preventDefault();e.stopImmediatePropagation();css();let t=d.querySelector('.gtoast');if(!t){t=d.createElement('div');t.className='gtoast';d.body.appendChild(t)}t.textContent='Not in this prototype. Try the highlighted path';t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),1600)},true)}


// ---- Folders: the pocket tips forward, the papers rise, then the folder opens into its screen ----
function folders(){d.querySelectorAll('a.fold').forEach(f=>f.addEventListener('click',e=>{if(w.__drag)return;e.preventDefault();e.stopImmediatePropagation();if(f.classList.contains('opening'))return;
 f.classList.add('opening');SND('tap');const href=f.getAttribute('href');const r=f.querySelector('.fbox').getBoundingClientRect();
 setTimeout(()=>{SND('swipe');let done=false;try{if(top!==window&&top.__go){top.__go(href,'zoom',{top:r.top,left:r.left,right:r.right,bottom:r.bottom});done=true}}catch(_){}
  if(!done)location.href=href;setTimeout(()=>f.classList.remove('opening'),900)},480)},true))}
// ---- Visa form: In fills each field, one after another ----
async function vform(){const fs=[...d.querySelectorAll('.fv[data-v]')];if(!fs.length)return;const tags=[...d.querySelectorAll('.fsrc')];
 fs.forEach(f=>f.textContent='');tags.forEach(t=>{t.style.opacity=0;t.style.transform='scale(.7)';t.style.transition='opacity .25s,transform .35s cubic-bezier(.3,1.6,.5,1)'});
 await wait(window!==top?900:400);
 for(let i=0;i<fs.length;i++){const v=fs[i].dataset.v;for(let j=1;j<=v.length;j++){fs[i].textContent=v.slice(0,j);if(j%2)SND('key');await wait(22)}
  if(tags[i]){tags[i].style.opacity=1;tags[i].style.transform='none';SND('pop')}await wait(180)}
 w.__arrived=true}

// ---- In sorting it privately: each person goes from talking to in, one after another ----
async function privately(){const ps=[...d.querySelectorAll('.pst[data-to]')];if(!ps.length)return;const cards=[...d.querySelectorAll('.pcd')];css();
 cards.forEach(c=>c.classList.add('gin'));await wait(window!==top?700:300);
 for(const c of cards){c.classList.add('on');SND('pop');await wait(450)}
 for(const p of ps){await wait(1100);p.textContent=p.dataset.to;p.classList.remove('t');p.classList.add('ok');SND('card')}
 w.__arrived=true}
// ================= Micro-interactions: Home shutter, glowing CTA, the three cards, Explore drag, add-to-vote =================
const MCSS=`@property --ga{syntax:'<angle>';inherits:false;initial-value:0deg}
.k2.glow{position:relative;isolation:isolate}
.k2.glow::before{content:"";position:absolute;inset:-2px;border-radius:20px;padding:2px;background:conic-gradient(from var(--ga),#25259A,#8E98F2,#FFB27A,#E8642C,#8E98F2,#25259A);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:gspin 2.6s linear infinite;opacity:0;transition:opacity .6s}
.k2.glow::after{content:"";position:absolute;inset:-3px;border-radius:22px;z-index:-1;background:conic-gradient(from var(--ga),#25259A,#8E98F2,#FFB27A,#E8642C,#8E98F2,#25259A);filter:blur(10px);opacity:0;animation:gspin 2.6s linear infinite;transition:opacity .6s}
.k2.glow.on::before{opacity:1}.k2.glow.on::after{opacity:.45}
@keyframes gspin{to{--ga:360deg}}
.dstack .dcard{transition:transform .5s cubic-bezier(.2,.9,.25,1),opacity .3s,box-shadow .3s!important}
.dstack.fan .dcard{transform:translate(calc(var(--x)*1.55),0)!important}
.dstack .dcard.hot{transform:translate(calc(var(--x)*1.55),-18px) scale(1.14)!important;z-index:9!important;box-shadow:0 18px 26px -12px rgba(0,0,0,.45)!important}
.dstack.go .dcard{opacity:0;transform:translate(calc(var(--x)*1.55),18px) scale(.9)!important}
.dstack.go .dcard.hot{opacity:1;transform:translate(calc(var(--x)*1.55),-30px) scale(1.5)!important}
.dtag{position:absolute;right:-8px;bottom:calc(100% + 30px);transform:translateY(6px);opacity:0;white-space:nowrap;background:#1F1F1F;color:#fff;font:500 12px/1 Figtree,sans-serif;padding:7px 10px;border-radius:12px;transition:opacity .25s,transform .35s cubic-bezier(.2,.9,.25,1);pointer-events:none;z-index:10}
.dtag.on{opacity:1;transform:none}
#ghost{position:fixed;left:0;top:0;width:30px;height:30px;z-index:9999;pointer-events:none;opacity:0;transition:opacity .35s;filter:drop-shadow(0 4px 6px rgba(0,0,0,.18))}
#ghost.on{opacity:1}
.gring{position:fixed;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2px solid rgba(37,37,154,.55);pointer-events:none;z-index:9998;animation:gring .6s ease-out forwards}
@keyframes gring{from{transform:scale(.4);opacity:1}to{transform:scale(1.4);opacity:0}}
.xadd{position:relative;overflow:hidden}
.xadd .lbl2{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:8px;font:600 15px/1 Figtree,sans-serif;color:#fff;background:inherit;transform:translateY(100%);transition:transform .38s cubic-bezier(.2,.9,.25,1)}
.xadd.alt .lbl2{transform:none}
.xadd .lbl2 .ck{width:20px;height:20px;border-radius:10px;background:#fff;display:inline-flex;align-items:center;justify-content:center;animation:gpop .35s cubic-bezier(.3,1.6,.5,1)}
.xadd .lbl2 .bar{position:absolute;left:0;bottom:0;height:3px;background:linear-gradient(90deg,#8E98F2,#FFB27A);width:0;transition:width 1s cubic-bezier(.4,0,.2,1)}
.xsheet{position:absolute;left:16px;right:16px;bottom:96px;z-index:30;background:#fff;border-radius:22px;padding:8px;box-shadow:0 0 0 1px #EFEFF1,0 24px 44px -18px rgba(0,0,0,.4);transform:translateY(20px) scale(.98);opacity:0;pointer-events:none;transition:transform .4s cubic-bezier(.2,.9,.25,1),opacity .25s}
.xsheet.on{transform:none;opacity:1;pointer-events:auto}
.xsheet button{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;font:500 15px/1.2 Figtree,sans-serif;color:#1F1F1F;cursor:pointer}
.xsheet button:hover{background:#F7F7F8}.xsheet button small{display:block;font-size:12px;color:#8E8E93;font-weight:400;margin-top:2px}
.xsheet .wa{width:36px;height:36px;border-radius:12px;background:#25D366;display:flex;align-items:center;justify-content:center;flex:none}
.xsheet .kp{width:36px;height:36px;border-radius:12px;background:#F3F3F4;display:flex;align-items:center;justify-content:center;flex:none}`;
function mcss(){css();if(d.getElementById('mcss'))return;const s=d.createElement('style');s.id='mcss';s.textContent=MCSS;d.head.appendChild(s)}
let GP=[0,0];
function ghost(){let g=d.getElementById('ghost');if(!g){g=d.createElement('img');g.id='ghost';g.alt='';g.src='../cursor@2x.png';d.body.appendChild(g)}return g}
function glide(x,y,ms=650){const g=ghost();const a=g.animate([{transform:`translate(${GP[0]}px,${GP[1]}px)`},{transform:`translate(${x}px,${y}px)`}],{duration:ms,easing:'cubic-bezier(.45,0,.2,1)',fill:'forwards'});GP=[x,y];return a.finished}
function ring(x,y){const r=d.createElement('div');r.className='gring';r.style.left=(x+3)+'px';r.style.top=(y+3)+'px';d.body.appendChild(r);setTimeout(()=>r.remove(),700)}
const ctr=el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
const realPointer=()=>w.__touched;
d.addEventListener('pointerdown',e=>{if(e.isTrusted&&!VIDEO)w.__touched=true},{passive:true,capture:true});

// 1 · Home: the blind slides up, the window settles, the CTA lights up
async function homeMotion(){mcss();
 const sh=d.querySelector('.wcard .shade');const cta=d.querySelector('.wcard .k2');if(cta)cta.classList.add('glow');
 if(sh){const win=sh.parentElement;sh.style.transform='translateY(0)';
  win.querySelectorAll('img.air').forEach(i=>i.animate([{transform:'scale(1.16)'},{transform:'scale(1)'}],{duration:2200,delay:(window!==top?900:600)+200,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'}));
  await wait(window!==top?900:600);SND('shutter');
  const a=sh.animate([{transform:'translateY(0)'},{transform:'translateY(-7%)',offset:.14},{transform:'translateY(-3%)',offset:.24},{transform:'translateY(-101%)',offset:.84},{transform:'translateY(-104%)'}],{duration:1600,easing:'cubic-bezier(.55,0,.25,1)',fill:'forwards'});
  await a.finished;sh.style.transform='translateY(-104%)'}
 if(cta)cta.classList.add('on');
 await wait(700);cardsDemo()}
// 2 · The three cards: they fan out and lift as the pointer passes, each says where it is
const DEST={'Kyoto':'Kyoto · 6° and snowy temples','Krabi':'Krabi · 31° and long-tail boats','Ha Long Bay':'Ha Long Bay · a night on the water'};
function stackSetup(){const st=d.querySelector('a.dstack');if(!st||st.__s)return st;st.__s=1;mcss();
 const tag=d.createElement('span');tag.className='dtag';st.appendChild(tag);
 const cards=[...st.querySelectorAll('.dcard')];
 const hot=c=>{st.classList.add('fan');cards.forEach(x=>x.classList.toggle('hot',x===c));const n=c.querySelector('img').alt;tag.textContent=DEST[n]||n;tag.classList.add('on')};
 cards.forEach(c=>c.addEventListener('pointerenter',e=>{if(e.isTrusted)hot(c)}));
 st.addEventListener('pointerleave',e=>{if(!e.isTrusted||st.__demo)return;st.classList.remove('fan');cards.forEach(x=>x.classList.remove('hot'));tag.classList.remove('on')});
 st.__hot=hot;st.__tag=tag;st.__cards=cards;
 // tap: the picked card grows, the others fall away, then the window opens
 st.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();if(st.__going)return;st.__going=1;
  if(!st.querySelector('.dcard.hot'))hot(cards[cards.length-1]);st.classList.add('go');tag.classList.remove('on');SND('tap');
  const r=st.getBoundingClientRect();
  setTimeout(()=>{SND('swipe');let done=false;try{if(top!==window&&top.__go){top.__go('V2Explore.html','zoom',{top:r.top-60,left:r.left-20,right:r.right+20,bottom:r.bottom});done=true}}catch(_){}
   if(!done)location.href=st.getAttribute('href');setTimeout(()=>{st.classList.remove('go','fan');cards.forEach(x=>x.classList.remove('hot'));st.__going=0},900)},360)},true);
 return st}
async function cardsDemo(){const st=stackSetup();if(!st||realPointer())return;st.__demo=1;const g=ghost();
 const sr=st.getBoundingClientRect();GP=[sr.left-120,sr.top-150];g.style.transform=`translate(${GP[0]}px,${GP[1]}px)`;g.classList.add('on');
 const order=[st.__cards[0],st.__cards[2],st.__cards[1]];
 for(const c of order){if(realPointer())break;st.classList.add('fan');await wait(80);const [x,y]=ctr(c);await glide(x-4,y-6,620);st.__hot(c);SND('tap');await wait(950)}
 const [x,y]=ctr(st);await glide(x-4,y-14,500);st.__tag.textContent='Tap to explore';await wait(600);ring(x-4,y-14);await wait(900);
 g.classList.remove('on');await wait(500);if(!st.__going){st.classList.remove('fan');st.__cards.forEach(c=>c.classList.remove('hot'));st.__tag.classList.remove('on')}st.__demo=0}
// 3 · Explore: show the drag once — press, pull to the next place, let the parallax play, settle
async function exploreMotion(){const xs=d.querySelector('.xs');if(!xs)return;mcss();await wait(window!==top?1100:700);if(realPointer())return;
 const g=ghost(),r=xs.getBoundingClientRect();const sx=r.left+r.width*.72,sy=r.top+r.height*.42;GP=[sx+40,sy+30];g.style.transform=`translate(${GP[0]}px,${GP[1]}px)`;g.classList.add('on');
 await glide(sx,sy,500);
 const step=async(to,dx)=>{ring(GP[0],GP[1]);const from=xs.scrollLeft;xs.style.scrollSnapType='none';const t0=performance.now(),D=950;SND('swipe');
  const gx=GP[0];const mv=glide(gx+dx,GP[1],D);
  await new Promise(res=>{const f=t=>{let k=Math.min(1,(t-t0)/D);const e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;xs.scrollLeft=from+(to-from)*e;k<1?requestAnimationFrame(f):res()};requestAnimationFrame(f)});
  await mv;xs.style.scrollSnapType='';};
 await step(264,-150);await wait(1300);
 await glide(sx,sy,450);await step(528,-150);await wait(1300);
 await glide(sx-150,sy,350);await step(0,150);await wait(500);g.classList.remove('on')}
// 4 · Add to the vote → share in the group: the CTA says what just happened
function addFlow(){const b=d.querySelector('a.xadd');if(!b||b.__s)return;b.__s=1;mcss();
 const names=(b.dataset.names||'Kyoto').split('|');
 const l2=d.createElement('span');l2.className='lbl2';b.appendChild(l2);
 const sheet=d.createElement('div');sheet.className='xsheet';sheet.innerHTML=`<button type="button" data-a="share"><span class="wa"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="#fff" d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm4.4 12.4c-.2.5-1.1 1-1.6 1-.4.1-.9.1-1.5-.1-.3-.1-.8-.3-1.4-.5-2.4-1-4-3.5-4.1-3.6-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.3.5-.3.6-.3h.5c.1 0 .4 0 .6.4l.8 1.9c.1.1.1.3 0 .5l-.3.4-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.2 2.3 1.4.3.1.5.1.6-.1l.8-1c.2-.3.4-.2.6-.1l1.8.9c.3.1.4.2.5.3.1.2.1.6-.1 1.1z"/></svg></span><span>Share in the group<small>College gang on WhatsApp · In posts it</small></span></button><button type="button" data-a="keep"><span class="kp"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1F1F1F" stroke-width="2" stroke-linecap="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg></span><span>Keep exploring<small>Add more places first</small></span></button>`;
 const host=d.querySelector('.ap,body');host.appendChild(sheet);
 if(!d.getElementById('xtoastcss')){const st=d.createElement('style');st.id='xtoastcss';st.textContent='.xtoast{position:absolute;left:50%;bottom:104px;z-index:60;display:flex;align-items:center;gap:8px;max-width:310px;padding:11px 16px 11px 12px;border-radius:22px;background:rgba(31,31,31,.94);color:#fff;font:500 14px/1.25 Figtree,sans-serif;box-shadow:0 14px 30px -14px rgba(0,0,0,.55);transform:translate(-50%,24px);opacity:0;transition:transform .42s cubic-bezier(.2,.9,.25,1),opacity .3s;pointer-events:none;white-space:nowrap}.xtoast.on{transform:translate(-50%,0);opacity:1}.xtoast .ck{width:20px;height:20px;border-radius:10px;background:#fff;display:inline-flex;align-items:center;justify-content:center;flex:none}';d.head.appendChild(st)}
 const CK='<span class="ck"><svg width="12" height="12" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" fill="none" stroke="#1F1F1F" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
 let tt=null,tim=0;const toast=(t,ms=2200)=>{if(!tt){tt=d.createElement('div');tt.className='xtoast';tt.setAttribute('role','status');host.appendChild(tt)}tt.innerHTML=CK+t;tt.classList.remove('on');void tt.offsetWidth;tt.classList.add('on');clearTimeout(tim);tim=setTimeout(()=>tt.classList.remove('on'),ms)};
 const xs=d.querySelector('.xs');const idx=()=>Math.max(0,Math.min(names.length-1,Math.round((xs?xs.scrollLeft:0)/264)));
 let added=-1;
 const view=on=>{if(on){l2.innerHTML='View group';b.classList.add('alt')}else{b.classList.remove('alt')}};
 if(xs)xs.addEventListener('scroll',()=>{if(added>=0&&idx()!==added){added=-1;view(false);sheet.classList.remove('on')}},{passive:true});
 const go=()=>{let done=false;try{if(top!==window&&top.__go){top.__go(b.getAttribute('href').replace('.dc.html','.html'),'push');done=true}}catch(_){}if(!done)location.href=b.getAttribute('href')};
 b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();
  if(added>=0&&added===idx()){SND('tap');go();return}
  added=idx();SND('card');view(true);toast(`${names[added]} added to the vote`,1300);
  setTimeout(()=>{if(added>=0){sheet.classList.add('on');SND('pop')}},1550)},true);
 sheet.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;e.stopPropagation();sheet.classList.remove('on');
  if(t.dataset.a==='keep'){SND('tap');return}
  SND('send');toast('Shared in College gang');setTimeout(go,1400)})}

// ---- Passport: tabs move the book. The book closes and slides out left, the eVISA or the stamps book slides in from the right ----
function passportTabs(){const rads=[...d.querySelectorAll('.prad')];if(!rads.length)return;
 const order=['photo','evisa','stamps'],pn=k=>d.getElementById('pnl-'+k),row=d.querySelector('.prow'),book=d.querySelector('.book'),lf=d.getElementById('leaf');
 let cur=(rads.find(r=>r.checked)||rads[0]).id.slice(3);
 order.forEach(k=>{if(k!==cur)pn(k).classList.add(order.indexOf(k)<order.indexOf(cur)?'out-l':'out-r')});
 const dirFor=(a,b)=>((a==='evisa'&&b==='stamps')||(a==='evisa'&&b==='photo')||(a==='stamps'&&b==='photo'))?'rtl':'ltr';
 rads.forEach(r=>r.addEventListener('change',()=>{if(!r.checked)return;const nxt=r.id.slice(3),prv=cur;if(nxt===prv)return;cur=nxt;
  row&&row.classList.toggle('rtl',dirFor(prv,nxt)==='rtl');
  const fwd=order.indexOf(nxt)>order.indexOf(prv),o=pn(prv),n=pn(nxt);
  const go=()=>{o.classList.add(fwd?'out-l':'out-r');n.classList.remove('out-l','out-r');FX('flip');HAP();
   if(nxt==='photo'&&book){book.classList.add('shut');setTimeout(()=>book.classList.remove('shut'),620)}
   if(nxt==='stamps'&&lf){lf.classList.remove('turned');lf.style.transform=''}};
  n.style.transition='none';n.classList.remove('out-l','out-r');n.classList.add(fwd?'out-r':'out-l');void n.offsetWidth;n.style.transition='';
  if(prv==='photo'&&book){book.classList.add('shut');setTimeout(go,420)}else go()}));
 // the stamp pages are thin: the page follows the finger and a short swipe turns it
 const sb=lf&&lf.closest('.sbook');if(lf&&sb){let x0=null,base=0,ang=0;
  const set=a=>{ang=Math.max(0,Math.min(180,a));lf.style.transform='rotateY('+(-ang)+'deg)'};
  sb.addEventListener('pointerdown',e=>{x0=e.clientX;base=lf.classList.contains('turned')?180:0;lf.style.transition='none';sb.style.cursor='grabbing';try{sb.setPointerCapture(e.pointerId)}catch(_){}});
  sb.addEventListener('pointermove',e=>{if(x0===null)return;set(base+(x0-e.clientX)*1.25)});
  const end=e=>{if(x0===null)return;const dx=x0-e.clientX;x0=null;sb.style.cursor='grab';lf.style.transition='';lf.style.transform='';
   const on=Math.abs(dx)<6?!lf.classList.contains('turned'):(base===0?dx>14:dx>-14);if(on!==lf.classList.contains('turned')){FX('flip');HAP()}lf.classList.toggle('turned',on)};
  sb.addEventListener('pointerup',end);sb.addEventListener('pointercancel',end)}}
// ---- Explore: the windows ride a globe — they swing back and drop away as they leave the middle ----
function globe(){const xs=d.querySelector('.xs');if(!xs)return;const wins=[...xs.querySelectorAll('.win')];if(!wins.length)return;
 // places sit on the face of a sphere: each one follows an arc, foreshortens toward the edge and dims as it turns away. No flat 3D planes, so nothing reads as a cube.
 const st=d.createElement('style');st.textContent='.xs .win{animation:none!important;will-change:transform,filter,opacity;transform-origin:50% 50%}.xs .win .halo{transition:none}';d.head.appendChild(st);
 const STEP=264,RAD=250,AL=STEP/RAD;let raf=0;
 const upd=()=>{raf=0;const xr=xs.getBoundingClientRect(),cx=xr.left+xr.width/2;
  wins.forEach(w=>{const off=(w.offsetLeft+w.offsetWidth/2)-(xs.scrollLeft+xs.clientWidth/2);const p=off/STEP;const th=Math.max(-1.55,Math.min(1.55,p*AL));
   const c=Math.cos(th),x=RAD*Math.sin(th);const tx=x-off;const sx=Math.max(.06,c),sy=.86+.14*c;const lift=(1-c)*26;
   w.style.transform=`translate(${tx.toFixed(1)}px,${lift.toFixed(1)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
   w.style.filter=`brightness(${(.72+.28*c).toFixed(3)}) saturate(${(.8+.2*c).toFixed(3)})`;
   w.style.opacity=Math.max(0,Math.min(1,c*1.6)).toFixed(3);w.style.zIndex=Math.round(c*10);
   const h=w.querySelector('.halo');if(h)h.style.opacity=Math.max(0,c*c*c).toFixed(3)})};
 let det=Math.round(xs.scrollLeft/STEP);xs.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(upd);const k=Math.round(xs.scrollLeft/STEP);if(k!==det){det=k;HAP();FX('tick')}},{passive:true});upd()}

// ---- Vote: tap a place, your ring fills and the bars re-balance ----
function voteTap(){const rows=[...d.querySelectorAll('.vrw')];if(!rows.length)return;const base=[4,2,0];let pick=-1;
 rows.forEach((r,i)=>r.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(pick===i)return;pick=i;SND('pop');
  const tot=base.reduce((a,b)=>a+b,0)+1;rows.forEach((x,j)=>{const c=base[j]+(j===i?1:0),p=Math.round(c/tot*100);x.classList.toggle('on',j===i);x.querySelector('.bar span').style.width=Math.max(p,2)+'%';x.querySelector('.pc').textContent=p+'%'});
  const cta=[...d.querySelectorAll('a.wbtn')].find(a=>/Close the poll/.test(a.textContent));if(cta){cta.animate([{transform:'scale(1)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})}
 }))}
function kabirPay(){const ch=[...d.querySelectorAll('.kch .chipz')];const amt=d.querySelector('.kamt'),note=d.querySelector('.knote');if(!ch.length||!amt)return;
 ch.forEach(c=>c.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(c.classList.contains('on'))return;SND('tap');
  ch.forEach(x=>{const on=x===c;x.classList.toggle('on',on);x.setAttribute('aria-checked',on)});
  amt.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-6px)'}],{duration:140}).onfinish=()=>{amt.textContent=c.dataset.amt;amt.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:180})};
  if(note)note.textContent=c.dataset.note}))}
function tripFolders(){const st=d.querySelector('.fstart'),fw=d.querySelector('.fwrap.later');if(!st||!fw)return;
 setTimeout(()=>{st.classList.add('gone');fw.classList.add('on');SND('swipe')},VIDEO?1800:1400)}
const run=()=>{deadlinks();if(id==='V2Home'){stackSetup();homeMotion();}if(id==='V2Explore'){globe();addFlow();exploreMotion();}if(id==='V2Passport'){passportTabs();}folders();if(id==='V2VisaForm'){vform();}if(id==='V2AppPrivate'){privately();}composer();const AV=['V2Connect','V2Synced','V2Trip','V2WhatsApp','V2WAAsk','V2WAWhere','V2WAChat','V2WAInfer','V2WAPoll','V2WAConflict','V2WAKabir','V2WAResolved','V2WAMissed','V2WADM','V2WADM2','V2WAVisa','V2WAArjun','V2WADev','V2WAArjunWhy','V2WAWallet','V2WAWalletOpen','V2WADevCard','V2WABookedGroup','V2Cards','V2AppPoll','V2AppClash','V2AppResolved','V2AppDev'];const IAV=['V2Trip','V2KabirPaid','V2WAChat','V2WAInfer','V2WAPoll','V2WAAsk','V2WAMissed','V2WADM','V2WADM2','V2AppPoll','V2AppClash','V2AppResolved','V2AppDev','V2Cards','V2SplitKabir'];if((VIDEO?AV:AV.slice(0,3).concat(IAV)).includes(id))arrive();else if(id!=='V2VisaForm'&&id!=='V2AppPrivate')w.__arrived=true;if(id==='V2Explore')explore();if(id==='V2Picks')picks();if(id==='V2WAPoll')voteTap();if(id==='V2SplitKabir')kabirPay();if(id==='V2Trip')tripFolders();if(id==='V2BookedSide')passes()};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',run);else run();
})();
