/* Explicit locale links work without JavaScript. Remember the choice on future root visits. */
(()=>{
'use strict';
const links=[...document.querySelectorAll('[data-site-language]')];
for(const link of links)link.addEventListener('click',()=>{try{localStorage.setItem('terada-site-language',link.dataset.siteLanguage)}catch{}});
const menu=document.querySelector('.language-switch');
if(menu){document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});menu.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.open=false;menu.querySelector('summary').focus()}})}
try{if(document.documentElement.lang==='en'&&location.pathname.endsWith('/')&&localStorage.getItem('terada-site-language')==='am'&&!location.hash){location.replace(new URL('am/',location.href));}}catch{}
})();
