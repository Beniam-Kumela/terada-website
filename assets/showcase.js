/* Scroll-linked product showcase; no wheel/touch interception or forced scroll. */
(()=>{
'use strict';
const root=document.querySelector('.showcase');if(!root)return;
const panels=[...root.querySelectorAll('[data-showcase-panel]')],tabs=[...root.querySelectorAll('[data-showcase-tab]')];
if(!panels.length||panels.length!==tabs.length)return;
const stage=root.querySelector('.showcase-stage'),track=root.querySelector('.showcase-track');
const desktop=window.matchMedia('(min-width: 900px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)');
let pinned=false,active=-1,frame=0;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function geometry(){const start=root.getBoundingClientRect().top+window.scrollY-16;const step=(track.getBoundingClientRect().height-stage.getBoundingClientRect().height)/3.45;return {start,step};}
function indexAt(y,start,step){return clamp(Math.round((y-start)/Math.max(1,step)),0,panels.length-1);}
function announce(){root.dispatchEvent(new CustomEvent('showcasechange',{bubbles:true,detail:{index:active,pinned}}));}
function select(i){i=clamp(i,0,panels.length-1);const changed=i!==active;active=i;
 const focused=document.activeElement;
 for(let j=0;j<panels.length;j++){
  const chosen=j===i;tabs[j].toggleAttribute('data-active',chosen);
  if(chosen)tabs[j].setAttribute('aria-current','true');else tabs[j].removeAttribute('aria-current');
  if(pinned&&!chosen&&panels[j].contains(focused))tabs[i].focus({preventScroll:true});
  panels[j].hidden=pinned&&!chosen;
  if(changed)panels[j].classList.toggle('is-entering',pinned&&chosen);
 }
 if(changed)announce();
}
function update(){frame=0;if(pinned){const {start,step}=geometry();select(indexAt(window.scrollY,start,step));}else{
 const target=window.innerHeight*.42;let best=0,dist=Infinity;
 panels.forEach((p,i)=>{const r=p.getBoundingClientRect();const d=target<r.top?r.top-target:target>r.bottom?target-r.bottom:0;if(d<dist){dist=d;best=i;}});select(best);
 }}
function schedule(){if(!frame)frame=window.requestAnimationFrame(update);}
function mode(){pinned=desktop.matches;root.classList.toggle('is-pinned',pinned);active=-1;if(!pinned)panels.forEach(p=>{p.hidden=false;});update();announce();}
function go(i){if(!pinned)return;const {start,step}=geometry();window.scrollTo({top:Math.max(0,start+i*step),behavior:'instant'});select(i);schedule();}
tabs.forEach((tab,i)=>{tab.addEventListener('click',e=>{if(!pinned||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();go(i);});tab.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();tabs[n].focus({preventScroll:true});tabs[n].click();});});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
if(desktop.addEventListener)desktop.addEventListener('change',mode);else desktop.addListener(mode);
mode();
// Direct fragment links still work when their panel is not in normal flow.
function hash(){const i=panels.findIndex(p=>'#'+p.id===window.location.hash);if(i>=0&&pinned)go(i);}
window.addEventListener('hashchange',hash);if(window.location.hash)window.requestAnimationFrame(hash);
})();
