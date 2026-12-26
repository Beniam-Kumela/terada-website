/* Installation tabs: URL anchors take priority over platform hints. No JS = all instructions visible. */
(function(){
  const root=document.querySelector('[data-help-install]'); if(!root)return;
  const buttons=Array.from(root.querySelectorAll('[data-install-tab]'));
  const panels=Array.from(root.querySelectorAll('[data-install-panel]'));
  if(buttons.length!==3||panels.length!==3)return;
  const keys=buttons.map(b=>b.dataset.installTab);
  function platform(nav){
    const ua=nav.userAgent||'', p=nav.userAgentData?.platform||nav.platform||'';
    if(/Android|iPhone|iPad|iPod|CrOS/i.test(ua)||(/Mac/i.test(p)&&(nav.maxTouchPoints||0)>1))return 'macos';
    if(/Windows|Win32|Win64/i.test(p+' '+ua))return 'windows';
    if(/Mac/i.test(p+' '+ua))return 'macos';
    if(/Linux/i.test(p+' '+ua))return 'linux';
    return 'macos';
  }
  function anchor(){
    let id;try{id=decodeURIComponent(location.hash.slice(1))}catch(e){return null}
    if(['mac-arm','mac-intel','macos'].includes(id))return 'macos';
    const target=document.getElementById(id);
    return panels.find(p=>p===target||p.contains(target))?.dataset.installPanel||null;
  }
  function select(key,focus=false){
    if(!keys.includes(key))return;
    buttons.forEach(b=>{const active=b.dataset.installTab===key;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;if(active&&focus)b.focus()});
    panels.forEach(p=>{p.hidden=p.dataset.installPanel!==key});
  }
  buttons.forEach((b,i)=>{
    b.addEventListener('click',()=>select(b.dataset.installTab));
    b.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%keys.length;else if(e.key==='ArrowLeft')n=(i+keys.length-1)%keys.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=keys.length-1;else return;e.preventDefault();select(keys[n],true)});
  });
  function revealAnchor(){const k=anchor();if(k){select(k);const id=decodeURIComponent(location.hash.slice(1));const el=document.getElementById(id);if(el)el.scrollIntoView({block:'start'})}}
  root.classList.add('help-enhanced');select(anchor()||platform(navigator));
  window.addEventListener('hashchange',revealAnchor);
  if(anchor())requestAnimationFrame(revealAnchor);
})();
