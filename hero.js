(()=>{
const R=document.documentElement,intro=document.getElementById('intro'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seen=false;try{seen=sessionStorage.getItem('inIntro')==='1'}catch(e){}
function ready(){R.classList.add('ready');startPhone()}
function finish(){if(R.classList.contains('introdone'))return;R.classList.add('introdone');R.classList.remove('intro');try{sessionStorage.setItem('inIntro','1')}catch(e){}
  setTimeout(ready,120);setTimeout(()=>intro&&intro.remove(),1200)}

// shutter sound: a plastic window blind sliding up, then settling. Browsers only allow it once the page may play audio.
function shutterSound(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ac=new C();
  const play=()=>{const t0=ac.currentTime+.02,dur=1.75,sr=ac.sampleRate;
   const buf=ac.createBuffer(1,Math.floor(sr*dur),sr),ch=buf.getChannelData(0);
   for(let i=0;i<ch.length;i++){const t=i/sr;const rib=Math.max(0,Math.sin(t*2*Math.PI*(22-8*t/dur)));ch[i]=(Math.random()*2-1)*(.35+.65*Math.pow(rib,6))}
   const n=ac.createBufferSource();n.buffer=buf;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.Q.value=.9;
   bp.frequency.setValueAtTime(900,t0);bp.frequency.exponentialRampToValueAtTime(2600,t0+dur*.8);
   const g=ac.createGain();g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.16,t0+.12);g.gain.setValueAtTime(.16,t0+dur*.7);g.gain.exponentialRampToValueAtTime(.0005,t0+dur);
   n.connect(bp).connect(g).connect(ac.destination);n.start(t0);
   const o=ac.createOscillator(),og=ac.createGain(),tc=t0+dur-.05;o.type='sine';o.frequency.setValueAtTime(140,tc);o.frequency.exponentialRampToValueAtTime(70,tc+.12);
   og.gain.setValueAtTime(0,tc);og.gain.linearRampToValueAtTime(.35,tc+.005);og.gain.exponentialRampToValueAtTime(.001,tc+.16);o.connect(og).connect(ac.destination);o.start(tc);o.stop(tc+.2);
   setTimeout(()=>ac.close(),(dur+.6)*1000)};
  if(ac.state==='running')play();else ac.resume().then(()=>{if(ac.state==='running')play();else ac.close()}).catch(()=>ac.close());
  setTimeout(()=>{if(ac.state==='suspended')ac.close()},120)}catch(e){}}
if(!intro||reduce||seen){intro&&intro.remove();R.classList.add('introdone');ready()}
else{
  R.classList.add('intro');
  // zoom far enough that the glass covers the whole viewport
  const g=()=>{const w=296*.634,h=400*.654;return Math.max(innerWidth/w,innerHeight/h)*1.25};
  intro.style.setProperty('--z',g().toFixed(2));
  // the shade lifts on the first tap or key so the browser lets the shutter sound play; it lifts by itself after a few seconds
  const t=[];let opened=false;
  const open=()=>{if(opened)return;opened=true;intro.classList.add('open');shutterSound();t.push(setTimeout(()=>intro.classList.add('zoom'),2500),setTimeout(finish,4100))};
  const hint=document.createElement('div');hint.className='ihint';hint.textContent='Tap to open the window';intro.appendChild(hint);
  const go=e=>{if(e&&e.target&&e.target.id==='iskip')return;open()};
  ['pointerdown','touchend','keydown'].forEach(ev=>intro.ownerDocument.addEventListener(ev,go,{once:true,capture:true}));
  t.push(setTimeout(open,4200));
  const skip=()=>{t.forEach(clearTimeout);finish()};
  document.getElementById('iskip').onclick=skip;
  addEventListener('keydown',e=>{if(e.key==='Escape')skip()},{once:true});
  setTimeout(finish,12000);
}
// the phone's home screen asks the page for its shutter sound: the page is the one the visitor tapped, so the browser lets it play
window.__snd=k=>{if(k==='shutter')shutterSound()};
// the one screen: live home screen of the app inside the iPhone
function startPhone(){const scr=document.getElementById('scr');if(!scr||scr.dataset.on)return;scr.dataset.on=1;
  const f=document.createElement('iframe');f.src='app/V2Home.html';f.title='In app home screen';f.tabIndex=-1;f.setAttribute('aria-hidden','true');f.style.pointerEvents='none';f.style.opacity=0;f.style.transition='opacity .4s';
  f.onload=()=>{try{const st=f.contentDocument.createElement('style');st.textContent='span[style*="width:162px;height:32px"]{display:none!important}html,body{overflow:hidden!important}';f.contentDocument.head.appendChild(st)}catch(e){}f.style.opacity=1};
  scr.appendChild(f)}
// hero pieces stay still: no pointer parallax
})();
