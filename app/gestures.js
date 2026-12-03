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
const SND=k=>{try{top.__snd&&top.__snd(k)}catch(e){}};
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
const run=()=>{deadlinks();folders();if(id==='V2VisaForm'){vform();}composer();const AV=['V2Connect','V2Synced','V2Trip','V2WhatsApp','V2WAAsk','V2WAWhere','V2WAChat','V2WAInfer','V2WAPoll','V2WAConflict','V2WAKabir','V2WAResolved','V2WAMissed','V2WADM','V2WADM2','V2WAVisa','V2WAArjun','V2WADev','V2WAArjunWhy','V2WAWallet','V2WAWalletOpen','V2WADevCard','V2WABookedGroup','V2Cards'];if((VIDEO?AV:AV.slice(0,3)).includes(id))arrive();else if(id!=='V2VisaForm')w.__arrived=true;if(id==='V2Explore')explore();if(id==='V2Picks')picks();if(id==='V2BookedSide')passes()};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',run);else run();
})();
