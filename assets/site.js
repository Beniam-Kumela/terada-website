(()=>{
'use strict';
const cfg=window.TERADA_SITE||{};
const am=document.documentElement?.lang==='am';
const t=(en,localized)=>am?localized:en;
const detailAm={
 'mac-arm':'Apple Silicon · M1 እና ከዚያ በኋላ',
 'mac-intel':'Intel ፕሮሰሰር ያላቸው Mac ኮምፒውተሮች',
 windows:'64-ቢት · x86-64',linux:'Ubuntu 22.04 (Jammy) እና ከዚያ በኋላ · x86-64'
};
const q=(s,el=document)=>el.querySelector(s), qa=(s,el=document)=>[...el.querySelectorAll(s)];
function https(value){try{const u=new URL(value);return u.protocol==='https:'?u.href:''}catch{return ''}}
function localMedia(s){return typeof s==='string' && /^assets\/(demos|screenshots)\/[\w./-]+$/.test(s)&&!s.includes('..')?s:''}
function osFromHints(nav, hints={}){const ua=nav.userAgent||'',plat=hints.platform||nav.platform||'';if(/Android|iPhone|iPad|iPod/i.test(ua)||(/Mac/i.test(plat)&&(nav.maxTouchPoints||0)>1))return 'mobile';if(/Windows|Win32|Win64/i.test(plat+' '+ua))return /^(arm|arm64|aarch64)$/i.test(hints.architecture||'')?'unknown':'windows';if(/Mac/i.test(plat+' '+ua)){if(/^(arm|arm64|aarch64)$/i.test(hints.architecture||''))return 'mac-arm';if(/^x86$/i.test(hints.architecture||''))return 'mac-intel';return 'mac'}if(/Linux/i.test(plat+' '+ua)&&!/CrOS/i.test(ua))return /^(arm|arm64|aarch64)$/i.test(hints.architecture||'')?'unknown':'linux';return 'unknown'}
function ready(r){return !!(r&&https(r.url)&&r.version&&Number.isSafeInteger(r.sizeBytes)&&r.sizeBytes>0&&/^\d{4}-\d{2}-\d{2}$/.test(r.releaseDate||'')&&!Number.isNaN(Date.parse(r.releaseDate)))}
function size(n){return `${Math.round(n/1000000)} MB`}
let releases=Array.isArray(cfg.releases)?cfg.releases:[];
let detectedOS=osFromHints(navigator);
function renderCta(os){
 compactHighlight(os);
 const r=releases.find(x=>x.id===os);
 for(const el of qa('[data-os-cta]')){
  if(ready(r)){
   const platform=r.id==='mac-arm'?'Apple Silicon':r.id==='mac-intel'?'Intel Mac':r.name;
   el.href=`downloads.html#${r.id}`;el.textContent=t(`Download for ${platform} ↓`,`ለ${platform} ያውርዱ ↓`);
  }else{
   el.href=os==='mac'?'downloads.html#mac-arm':r?`downloads.html#${r.id}`:'downloads.html';
   el.textContent=os==='mac'?t('Choose your Mac version ↓','የMac ስሪትዎን ይምረጡ ↓'):r?t(`View ${r.name} download ↓`,`የ${r.name} ማውረጃ ይመልከቱ ↓`):t('Get Terada ↓','ተረዳን ያውርዱ ↓');
  }
 }
 for(const el of qa('[data-os-meta]'))el.textContent=ready(r)?`${r.version} · ${size(r.sizeBytes)} · ${r.releaseDate} · ${r.format}`:os==='mac'?t('Apple Silicon and Intel installers','የApple Silicon እና Intel መጫኛዎች'):r?t(`${r.detail} · Release details on Downloads`,`${r.detailAm||detailAm[r.id]||r.name} · የስሪት ዝርዝሮች በማውረጃ ገጽ ላይ`):'macOS · Windows · Linux';
}
if(!window.TERADA_RELEASE_FEED)renderCta(detectedOS);
// User agent strings on macOS can say Intel even on Apple Silicon. Only use
// architecture when explicitly provided by UA Client Hints; otherwise show both.
if(navigator.userAgentData?.getHighEntropyValues){navigator.userAgentData.getHighEntropyValues(['architecture','platform']).then(h=>{detectedOS=osFromHints(navigator,h);renderCta(detectedOS)}).catch(()=>{})}
const create=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
function link(url,text,cls){const e=create('a',text,cls);e.href=url;return e}
/* TERADA COMPACT DOWNLOADS START */
const compactReleasePage='https://github.com/Beniam-Kumela/terada-releases/releases';
function compactHighlight(os){
 for(const row of qa('[data-compact-downloads] [data-release]')){
  const match=os===row.id||(os==='mac'&&row.id.startsWith('mac-'));
  row.classList.toggle('is-platform-match',match);
  const note=q('[data-platform-match]',row);
  if(note){note.hidden=!match;note.textContent=os==='mac'?t('For your Mac','ለMacዎ'):t('For your OS','ለስርዓተ ክወናዎ')}
 }
}
function renderCompactDownloads(){
 const page=q('[data-compact-downloads]');if(!page)return false;
 const cards=qa('[data-release]',page);
 const available=cards.map(row=>releases.find(r=>r.id===row.id)).filter(ready);
 const all=available.length===cards.length&&cards.length>0;
 const shared=all&&available.every(r=>r.version===available[0].version&&r.releaseDate===available[0].releaseDate);
 const version=q('[data-compact-version]',page),notes=q('[data-compact-notes]',page);
 version.textContent=shared?t(`Version ${available[0].version} · ${available[0].releaseDate}`,`ስሪት ${available[0].version} · ${available[0].releaseDate}`):t('Desktop releases','የኮምፒውተር ስሪቶች');
 notes.href=shared&&https(available[0].notesUrl)?https(available[0].notesUrl):compactReleasePage;
 for(const row of cards){
  const r=releases.find(x=>x.id===row.id),actions=q('.release-actions',row),meta=q('.release-meta',row);
  if(!ready(r)){
   const disabled=create('span',t('Not available yet','ገና አይገኝም'),'btn disabled compact-download-button');disabled.setAttribute('aria-disabled','true');
   disabled.append(create('span',row.dataset.format,'compact-button-meta'));actions.replaceChildren(disabled);meta.textContent='';meta.hidden=true;continue;
  }
  const button=link(https(r.url),'','btn compact-download-button');
  const label=create('span',t('Download ↓','ያውርዱ ↓'),'compact-button-label');
  button.append(label,create('span',`${r.format} · ${size(r.sizeBytes)}`,'compact-button-meta'));
  const title=q('h2',row)?.textContent||r.name;
  button.setAttribute('aria-label',t(`Download Terada for ${title}, ${r.format}, ${size(r.sizeBytes)}`,`ተረዳን ለ${title} ያውርዱ፣ ${r.format}፣ ${size(r.sizeBytes)}`));
  actions.replaceChildren(button);
  meta.textContent=shared?'':`${r.version} · ${r.releaseDate}`;meta.hidden=shared;
 }
 const notice=q('[data-download-notice]',page);notice.hidden=all;
 if(!all)notice.textContent=t('Some installers are not available. Check the release notes for updates.','አንዳንድ መጫኛዎች ገና አይገኙም። የስሪት ማስታወሻዎችን ይመልከቱ።');
 const macs=available.filter(r=>r.id.startsWith('mac-'));
 for(const el of qa('[data-notarization-warning]',page))el.hidden=macs.length===2&&macs.every(r=>r.notarized===true);
 renderCta(detectedOS);return true;
}
/* TERADA COMPACT DOWNLOADS END */

function renderReleases(){
 if(qa('[data-compact-downloads]').length&&renderCompactDownloads())return;
for(const r of releases){const row=document.getElementById(r.id);if(!row||!row.hasAttribute('data-release'))continue;if(!ready(r))continue;const meta=q('.release-meta',row);meta.replaceChildren(create('strong',`${r.format} · ${size(r.sizeBytes)}`),create('br'),document.createTextNode(`${r.version} · ${r.releaseDate}`));const actions=q('.release-actions',row);actions.replaceChildren(link(https(r.url),t('Download ↓','ያውርዱ ↓'),'btn'),link(`support.html#${r.id.startsWith('mac-')?'macos':r.id}`,t('Installation help','የመጫን እገዛ')));if(https(r.notesUrl))actions.append(link(https(r.notesUrl),t('Release notes','የስሪት ማስታወሻዎች')));const details=create('details');details.className='release-verification';details.append(create('summary',t('Requirements','መስፈርቶች')));details.append(create('p',(am?r.requirementsAm||r.requirements:r.requirements)||t('Requirements not yet verified.','መስፈርቶቹ ገና አልተረጋገጡም።')));if(/^[a-f0-9]{64}$/.test(r.sha256||'')){details.append(create('p','SHA-256: '+r.sha256,'release-checksum'))}row.querySelector('.release-verification')?.remove();row.append(details)}
if(releases.some(ready)){for(const e of qa('[data-download-notice]'))e.textContent=t('Choose your platform. Download sizes are compressed installer sizes; installed storage requirements may differ.','ስርዓተ ክወናዎን ይምረጡ። የማውረጃ መጠኑ የተጨመቀውን መጫኛ ይመለከታል፤ ከተጫነ በኋላ የሚይዘው ቦታ ሊለያይ ይችላል።')}
const availableMacs=releases.filter(r=>r.id.startsWith('mac-')&&ready(r));
// Shared guidance: a notarized ARM release must not hide a warning for an unnotarized Intel release.
for(const el of qa('[data-notarization-warning]'))el.hidden=availableMacs.length>0&&availableMacs.every(r=>r.notarized===true);
renderCta(detectedOS);
}
if(window.TERADA_RELEASE_FEED){
 // Do not activate a download from local config while the remote manifest is pending.
 releases=window.TERADA_RELEASE_FEED.decode({schema_version:1,platforms:{}},releases);
 renderCta(detectedOS);
 window.TERADA_RELEASE_FEED.load(releases).then(r=>{releases=r;renderReleases()}).catch(()=>{
  for(const e of qa('[data-download-notice]'))e.textContent=t('Release information is temporarily unavailable. Please try again later.','የስሪት መረጃ ለጊዜው አይገኝም። እባክዎ ቆይተው ይሞክሩ።');
 });
}else renderReleases();
const tabs=qa('[role=tab]');function select(tab,focus=false){for(const b of tabs){const active=b===tab;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;const panel=document.getElementById(b.getAttribute('aria-controls'));if(panel){panel.hidden=!active;if(!active)qa('video',panel).forEach(v=>v.pause())}}if(focus)tab.focus()}
for(const [i,t] of tabs.entries()){t.addEventListener('click',()=>select(t));t.addEventListener('keydown',e=>{let n;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();select(tabs[n],true)})}
const newsletter=https(cfg.newsletterUrl);if(newsletter){for(const el of qa('[data-newsletter]')){el.href=newsletter;el.hidden=false}for(const el of qa('[data-newsletter-pending]'))el.hidden=true;for(const el of qa('[data-newsletter-disclosure]'))el.hidden=false;for(const el of qa('[data-newsletter-policy]'))el.textContent=t(`Newsletter signup opens ${cfg.newsletterProvider||'the configured newsletter provider'}’s hosted form. Your email is processed to send release updates. Use the unsubscribe link to stop receiving them. Review the provider’s own privacy policy before subscribing.`,`የዜና መልእክት ምዝገባ የ${cfg.newsletterProvider||'አገልግሎት አቅራቢው'} ቅጽን ይከፍታል። የስሪት መረጃዎችን ለመላክ ኢሜይልዎ ይጠቀማል። መቀበል ለማቆም የምዝገባ ማቋረጫ አገናኙን ይጠቀሙ። ከመመዝገብዎ በፊት የአቅራቢውን የግላዊነት ፖሊሲ ይመልከቱ።`)}
if(/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(cfg.supportEmail||'')){for(const el of qa('[data-support]'))el.replaceChildren(document.createTextNode(t('Contact: ','አድራሻ፦ ')),link('mailto:'+cfg.supportEmail,cfg.supportEmail))}
if(/^\d{4}-\d{2}-\d{2}$/.test(cfg.privacyEffectiveDate||''))for(const el of qa('[data-effective-date]'))el.textContent=t(`Effective date: ${cfg.privacyEffectiveDate}`,`የሚፀናበት ቀን፦ ${cfg.privacyEffectiveDate}`);
for(const el of qa('[data-research]')){const url=https(cfg.research?.[el.dataset.research]);if(url)el.replaceWith(link(url,el.textContent.replace(t(' · forthcoming',' · በቅርቡ'),'')+' ↗'))}
})();
