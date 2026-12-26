/* Silent, viewport-aware product demos. No eager MP4 requests or native player chrome. */
(()=>{
'use strict';
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
const states=[];
const am=document.documentElement?.lang==='am';
const canObserve=typeof IntersectionObserver==='function';
const mediaPath=s=>{if(typeof s!=='string')return '';const rel=am&&s.startsWith('../')?s.slice(3):s;return /^assets\/(demos|screenshots)\/[\w./-]+$/.test(rel)&&!rel.includes('..')?(am?'../':'')+rel:'';};
function isVisible(s){return s.visible&&!document.hidden&&!s.slot.closest('[hidden]');}
function sync(s,selected){
 const shouldPlay=s===selected&&isVisible(s)&&!s.failed&&s.choice!=='pause'&&(!motion.matches||s.choice==='play');
 if(!shouldPlay){s.ticket++;s.pending=false;s.video.pause();update(s);return;}
 if(!s.video.getAttribute('src')){s.video.src=s.source;}
 if(!s.video.paused||s.pending){update(s);return;}
 s.video.muted=true;
 const ticket=++s.ticket;s.pending=true;
 try{Promise.resolve(s.video.play()).then(()=>{if(ticket===s.ticket){s.pending=false;update(s);}else if(s!==current||!isVisible(s)||s.choice==='pause'||(motion.matches&&s.choice!=='play'))s.video.pause();},()=>{if(ticket===s.ticket){s.pending=false;s.choice='pause';update(s);}});}catch{if(ticket===s.ticket){s.pending=false;s.choice='pause';update(s);}}
 update(s);
}
function update(s){
 const playing=!s.video.paused||s.pending;
 s.button.textContent=am?(playing?'ማሳያውን አቁም':'ማሳያውን አጫውት'):(playing?'Pause demo':'Play demo');
 s.button.setAttribute('aria-label',am?`${s.button.textContent}፦ ${s.label}`:`${playing?'Pause':'Play'} ${s.label} demonstration`);
 s.button.toggleAttribute('data-paused',!playing);
}
function fail(s){s.failed=true;s.ticket++;s.pending=false;s.video.pause();s.fallback.src=s.video.poster;s.fallback.hidden=false;s.video.hidden=true;s.button.hidden=true;}
let current=null;
const observer=canObserve?new IntersectionObserver(entries=>{for(const e of entries){const s=states.find(x=>x.slot===e.target);if(s){s.ratio=e.intersectionRatio;s.visible=e.isIntersecting&&s.ratio>=0.35;}}refresh();},{threshold:[0,0.35,0.5,0.75,1]}):null;
for(const slot of document.querySelectorAll('[data-demo]')){
 const video=slot.querySelector('video[data-src]'),button=slot.querySelector('.demo-motion'),fallback=slot.querySelector('.demo-fallback');if(!video||!button||!fallback)continue;
 const config=am?{}:(window.TERADA_SITE?.demos?.[slot.dataset.demo]||{});
 const source=mediaPath(config.video)||mediaPath(video.dataset.src);if(!source)continue;
 const poster=mediaPath(config.image);if(poster&&poster!==video.getAttribute('poster'))video.poster=poster;
 const label=(video.getAttribute('aria-label')||'Product').replace(/^(Terada desktop demonstration: |የተረዳ ማሳያ፦ )/,'');
 const s={slot,video,button,fallback,source,label,visible:!canObserve,ratio:0,choice:canObserve?'auto':'pause',ticket:0,pending:false,failed:false};states.push(s);
 video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;
 video.addEventListener('error',()=>fail(s));video.addEventListener('play',()=>update(s));video.addEventListener('pause',()=>update(s));
 button.addEventListener('click',()=>{if(s.failed)return;s.choice=(!video.paused||s.pending)?'pause':'play';refresh(s);});
 button.hidden=false;update(s);observer?.observe(slot);
}
function refresh(preferred){
 const eligible=states.filter(s=>isVisible(s)&&!s.failed);
 // On stacked mobile layouts, only the most visible video is eligible to play.
 // An explicit play click can select a different visible clip.
 current=eligible.includes(preferred)?preferred:eligible.reduce((best,s)=>!best||s.ratio>best.ratio?s:best,null);
 for(const s of states)if(s!==current)sync(s,current);
 if(current){sync(current,current);
  // Warm the next clip's metadata only after a visible clip has started loading.
  // Never prefetch for reduced motion, data saver, or blocked/manual pause.
  if(!motion.matches&&current.choice!=='pause'&&current.video.getAttribute('src')&&!window.navigator?.connection?.saveData){
   const next=states[states.indexOf(current)+1];
   if(next&&!next.failed&&!next.video.getAttribute('src')){next.video.preload='metadata';next.video.src=next.source;}
  }
 }
}
// Showcase changes hidden panels; pause the old clip immediately.
for(const tab of document.querySelectorAll('[role=tab]')){tab.addEventListener('click',refresh);tab.addEventListener('keydown',refresh);}
document.addEventListener('visibilitychange',refresh);
document.addEventListener('showcasechange',refresh);
function motionChanged(){for(const s of states)s.choice=canObserve?'auto':'pause';refresh();}
if(motion.addEventListener)motion.addEventListener('change',motionChanged);else motion.addListener?.(motionChanged);
})();
