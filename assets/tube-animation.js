/* Original Terada SVG animation: no network, microphone, or inference. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else api.mount(root.document);})(typeof window==='undefined'?globalThis:window,function(){
'use strict';
const pairs=[['ቋንቋ ሰዎችን ያገናኛል።','Language connects people.'],['ቋንቋ ድንበር የለውም።','Language has no borders.'],['ድምፅዎ አስፈላጊ ነው።','Your voice matters.'],['እርስ በርሳችን እንግባባ።','Let us understand each other.'],['እውቀት ለሁሉም ነው።','Knowledge is for everyone.']];
const mod=(x,n)=>((x%n)+n)%n;
const geometry=(mobile)=>mobile?{w:420,h:210,cx:210,cy:105,cap:118,capH:44,font:17,stroke:31,speed:46,gap:32,delay:12,input:'M-460 47 C-265 47 -240 178 -100 160 S45 62 104 85 S155 105 210 105',output:'M210 105 C270 105 274 65 331 75 S430 166 510 139 S680 48 880 120'}:{w:1040,h:250,cx:520,cy:125,cap:176,capH:56,font:24,stroke:44,speed:66,gap:65,delay:18,input:'M-510 45 C-300 45 -190 202 -35 169 S140 66 248 85 S380 125 520 125',output:'M520 125 C650 125 656 74 749 83 S915 204 1030 162 S1250 40 1540 106'};
// D is distance traveled, not elapsed animation cycles. The same index identifies
// both sides. Input tail reaches the center at n*slot; output leading edge starts
// at center at n*slot+delay. The central capsule hides both ends.
function frame(distance,slot,inLength,outLength,widths,delay){
 const base=Math.floor(distance/slot),r=[];
 const lo=base-Math.ceil((outLength+Math.max(...widths.map(w=>w[1]))+delay)/slot)-1;
 const hi=base+Math.ceil(inLength/slot)+2;
 for(let n=lo;n<=hi;n++){const index=mod(n,pairs.length),[a,b]=widths[index],x=distance-n*slot;
  const input=inLength+x,output=x-delay-b;
  r.push({index,input,output,showIn:input<inLength&&input+a>0,showOut:output<outLength&&output+b>0});
 }return r;
}
const ns='http://www.w3.org/2000/svg';
function mount(doc){for(const host of doc.querySelectorAll('[data-terada-tube]')) init(host,doc);}
function init(host,doc){
 const win=doc.defaultView,stage=host.querySelector('.terada-tube-stage'),fallback=host.querySelector('.terada-tube-static'),button=host.querySelector('button'),control=host.querySelector('.terada-tube-control'),am=doc.documentElement.lang==='am';
 if(!stage||!fallback||!button||!control||!win.requestAnimationFrame)return;
 const motion=win.matchMedia('(prefers-reduced-motion: reduce)');let paused=motion.matches,visible=true,raf=0,last=null,distance=0,scene=null,resizeTimer=0,ready=false;
 const node=(tag,attrs={},parent)=>{const e=doc.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(parent)parent.append(e);return e;};
 const prefix='terada-tube-'+Array.from(doc.querySelectorAll('[data-terada-tube]')).indexOf(host);
 function build(){
  if(!ready)return;const g=geometry(stage.clientWidth<600),old=scene;
  if(old&&old.g.w===g.w)return;
  if(old){distance=distance/old.slot;old.svg.remove();scene=null;fallback.hidden=false;control.hidden=true;}
  const svg=node('svg',{class:'terada-tube-svg',viewBox:`0 0 ${g.w} ${g.h}`,'aria-hidden':'true',focusable:'false',preserveAspectRatio:'xMidYMid meet'},stage);
  const defs=node('defs',{},svg),idIn=prefix+'-in',idOut=prefix+'-out';
  const pi=node('path',{id:idIn,d:g.input},defs),po=node('path',{id:idOut,d:g.output},defs);
  const left=g.cx-g.cap/2+3,right=g.cx+g.cap/2-3;
  for(const [key,x,width] of [['left',0,left],['right',right,g.w-right]]){const clip=node('clipPath',{id:prefix+'-'+key},defs);node('rect',{x,y:0,width,height:g.h},clip);}
  const l=node('g',{'clip-path':`url(#${prefix}-left)`},svg),r=node('g',{'clip-path':`url(#${prefix}-right)`},svg);
  node('path',{d:g.input,class:'tube-line','stroke-width':1.3},l);
  node('path',{d:g.output,class:'tube-ribbon','stroke-width':g.stroke,'stroke-linecap':'round','stroke-linejoin':'round'},r);
  const measure=node('g',{visibility:'hidden'},svg);
  const widths=pairs.map(pair=>pair.map((value,i)=>{const el=node('text',{class:i?'tube-en':'tube-am','font-size':g.font,lang:i?'en':'am'},measure);el.textContent=value;return el.getComputedTextLength();}));measure.remove();
  const slot=Math.max(...widths.flat())+g.gap,period=slot*pairs.length;
  if(old)distance*=slot;else distance=slot*2.35;
  const il=pi.getTotalLength(),ol=po.getTotalLength();
  if(!Number.isFinite(slot)||slot<=g.gap||!il||!ol){svg.remove();throw new Error('SVG text/path measurement unavailable');}
  const count=frame(0,slot,il,ol,widths,g.delay).length+2;
  const make=(parent,id,cls,lang)=>Array.from({length:count},()=>{const text=node('text',{class:cls,'font-size':g.font,dy:'.34em',lang},parent),path=node('textPath',{href:'#'+id,startOffset:0},text);return {text,path,index:-1};});
  const ins=make(l,idIn,'tube-am','am'),outs=make(r,idOut,'tube-en','en');
  // Central capsule is deliberately drawn last to occlude both streams.
  node('rect',{x:g.cx-g.cap/2-5,y:g.cy-g.capH/2-5,width:g.cap+10,height:g.capH+10,rx:g.capH/2+5,fill:'var(--bg)'},svg);
  node('rect',{x:g.cx-g.cap/2,y:g.cy-g.capH/2,width:g.cap,height:g.capH,rx:g.capH/2,class:'tube-capsule'},svg);
  const bars=[],n=g.w===420?21:31,spacing=(g.cap-30)/n;
  for(let i=0;i<n;i++)bars.push(node('rect',{x:g.cx-(g.cap-30)/2+i*spacing+spacing*.25,y:g.cy-4,width:spacing*.52,height:8,rx:spacing*.26,class:'tube-wave'},svg));
  scene={svg,g,widths,slot,period,il,ol,ins,outs,bars};fallback.hidden=true;control.hidden=false;draw();
 }
 function draw(){if(!scene)return;const {g,widths,slot,period,il,ol,ins,outs,bars}=scene;distance=mod(distance,period);const f=frame(distance,slot,il,ol,widths,g.delay);
  const drawSide=(pool,which,show,lang)=>{pool.forEach((item,i)=>{const v=f[i];if(!v||!v[show]){item.text.setAttribute('visibility','hidden');return;}item.text.setAttribute('visibility','visible');if(item.index!==v.index){item.path.textContent=pairs[v.index][lang];item.index=v.index;}item.path.setAttribute('startOffset',v[which].toFixed(2));});};
  drawSide(ins,'input','showIn',0);drawSide(outs,'output','showOut',1);
  const phase=2*Math.PI*distance/period;
  bars.forEach((b,i)=>{const x=i/(bars.length-1),env=.24+.76*Math.sin(Math.PI*x),v=.26+.74*Math.abs(Math.sin(i*.71+phase*16)*Math.cos(i*.31-phase*11)),h=4+g.capH*.52*env*v;b.setAttribute('height',h.toFixed(2));b.setAttribute('y',(g.cy-h/2).toFixed(2));});
 }
 function active(){return ready&&scene&&!paused&&visible&&!doc.hidden;}
 function tick(ts){raf=0;if(!active()){last=null;return;}if(last!==null){distance+=Math.min(50,ts-last)*scene.g.speed/1000;draw();}last=ts;raf=win.requestAnimationFrame(tick);}
 function sync(){button.setAttribute('aria-label',paused?(am?'እነማውን አጫውት':'Play animation'):(am?'እነማውን አቁም':'Pause animation'));button.setAttribute('title',button.getAttribute('aria-label'));button.querySelector('[data-play]').hidden=!paused;button.querySelector('[data-pause]').hidden=paused; // SVG hidden is not universally styled
  button.querySelector('[data-play]').style.display=paused?'':'none';button.querySelector('[data-pause]').style.display=paused?'none':'';
  if(active()&&!raf){last=null;raf=win.requestAnimationFrame(tick);}else if(!active()&&raf){win.cancelAnimationFrame(raf);raf=0;last=null;}}
 button.addEventListener('click',()=>{paused=!paused;sync();});
 const reduced=()=>{paused=motion.matches;sync();};if(motion.addEventListener)motion.addEventListener('change',reduced);else if(motion.addListener)motion.addListener(reduced);
 doc.addEventListener('visibilitychange',sync);
 if(win.IntersectionObserver){new win.IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{threshold:0}).observe(host);}
 const resize=()=>{win.clearTimeout(resizeTimer);resizeTimer=win.setTimeout(()=>{try{build();sync();}catch(e){console.warn('Terada tube fallback',e);}},100);};if(win.ResizeObserver)new win.ResizeObserver(resize).observe(stage);else win.addEventListener('resize',resize);
 const start=()=>{try{ready=true;build();sync();}catch(e){console.warn('Terada tube fallback',e);}};
 if(doc.fonts){Promise.all([doc.fonts.load('550 24px "Terada Ethiopic"',pairs[0][0]),doc.fonts.ready]).then(start,start);}else start();
}
return {pairs,mod,geometry,frame,mount};
});
