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
 const end=()=>{if(!down)return;down=false;xs.style.cursor='grab';let i=Math.round((xs.scrollLeft-vx*140)/step);i=Math.max(0,Math.min(max,i));
  const from=xs.scrollLeft,to=i*step,t0=performance.now(),D=420;
  const ease=t=>1-Math.pow(1-t,3);
  const tick=n=>{const k=Math.min(1,(n-t0)/D);xs.scrollLeft=from+(to-from)*ease(k);if(k<1)requestAnimationFrame(tick);else xs.style.scrollSnapType=''};requestAnimationFrame(tick)};
 xs.addEventListener('pointerup',end);xs.addEventListener('pointercancel',end);
}

function picks(){const stack=d.querySelector('.pstack');if(!stack)return;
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
  if(Math.abs(dx)>90){fly=true;const dir=Math.sign(dx),c=order[0];c.style.transition='transform .42s cubic-bezier(.3,.6,.2,1),opacity .35s ease';c.style.transform='translate('+dir*480+'px,-30px) rotate('+dir*22+'deg)';c.style.opacity=0;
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
  tk.appendChild(L);requestAnimationFrame(()=>L.classList.add('on'));
  setTimeout(()=>{cells[0].textContent=name+' '+INI[i]+'.';cells[1].textContent=seat;if(cells[3])cells[3].textContent=BOARD[i];if(cells[4])cells[4].textContent=ZONE[i];
   L.classList.remove('on');tk.classList.remove('flipin');void tk.offsetWidth;tk.classList.add('flipin');setTimeout(()=>{L.remove();busy=false},220)},1000)}));
}
const run=()=>{if(id==='V2Explore')explore();if(id==='V2Picks')picks();if(id==='V2BookedSide')passes()};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',run);else run();
})();
