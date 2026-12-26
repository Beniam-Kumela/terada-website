(()=>{
'use strict';
for(const details of document.querySelectorAll('.guide-reference')){
 const img=details.querySelector('img[data-reference-src]');
 if(!img)continue;
 function load(){if(details.open&&!img.getAttribute('src'))img.setAttribute('src',img.dataset.referenceSrc)}
 details.addEventListener('toggle',load);load();
}
})();
