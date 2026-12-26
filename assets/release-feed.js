/* Public metadata only. No authentication, telemetry, or draft-release access. */
(()=>{
'use strict';
const repo='https://github.com/Beniam-Kumela/terada-releases';
const manifest='https://raw.githubusercontent.com/Beniam-Kumela/terada-releases/HEAD/releases/latest.json';
const keys={'mac-arm':'macos-arm64','mac-intel':'macos-x86_64',windows:'windows-x64',linux:'linux-amd64'};
const formats={'mac-arm':`Terada-macOS-arm64-`, 'mac-intel':`Terada-macOS-x86_64-`, windows:`Terada-Windows-x64-`, linux:`terada_`};
const extensions={'mac-arm':'.dmg','mac-intel':'.dmg',windows:'-Setup.exe',linux:'_amd64.deb'};
function decode(data,platforms){
 if(!data||data.schema_version!==1||!data.platforms||typeof data.platforms!=='object')throw new Error('Invalid release manifest');
 return platforms.map(base=>{
  const clean={...base,url:'',version:'',sizeBytes:null,releaseDate:'',notesUrl:'',sha256:'',notarized:false};
  const p=data.platforms[keys[base.id]];
  if(!p||p.status!=='available')return clean;
  const v=p.version;
  if(typeof v!=='string'||! /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(v))return clean;
  const expected=`${repo}/releases/download/v${v}/${formats[base.id]}${v}${extensions[base.id]}`;
  if(p.download_url!==expected||!Number.isSafeInteger(p.size_bytes)||p.size_bytes<=0||p.size_bytes>=2**31||typeof p.sha256!=='string'||! /^[a-f0-9]{64}$/.test(p.sha256))return clean;
  if(typeof p.release_date!=='string'||! /^\d{4}-\d{2}-\d{2}$/.test(p.release_date)||!Number.isFinite(Date.parse(p.release_date))||new Date(p.release_date).toISOString().slice(0,10)!==p.release_date)return clean;
  return {...clean,url:expected,version:v,sizeBytes:p.size_bytes,releaseDate:p.release_date,notesUrl:`${repo}/releases/tag/v${v}`,sha256:p.sha256,notarized:p.notarized===true};
 });
}
async function load(platforms){
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),8000);
 try{const r=await fetch(manifest,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});if(!r.ok)throw new Error('Release metadata unavailable');return decode(await r.json(),platforms)}finally{clearTimeout(timer)}
}
window.TERADA_RELEASE_FEED={decode,load};
})();
