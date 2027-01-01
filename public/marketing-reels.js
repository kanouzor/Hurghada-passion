import {campaign} from './marketing-campaign.js';
import {reels,reelSources,reelModel,normalizeReel,reelDuration,sceneAt,drawReelFrame,recorderFormat} from './reel-design.js';
const $=id=>document.getElementById(id);
const panel=$('reelStudio'),canvas=$('reelCanvas'),timeline=$('reelTimeline'),status=$('reelStatus');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let model=reelModel(reels[0].id),sceneIndex=0,position=0,playing=false,anim=0,started=0,assets=null,uploaded=null,uploadedIllustration=false,uploadUrl='',fileRequest=null,revision=0,exportJob=null;
const capability=typeof canvas.captureStream==='function'?recorderFormat(window.MediaRecorder):null;
const loadPhoto=url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Impossible de charger le visuel.'));img.src=url});
let assetsPromise=null;
function getAssets(){
 if(!assetsPromise)assetsPromise=(async()=>{
  await Promise.all([document.fonts.load('400 64px "Playfair Display"'),document.fonts.load('400 36px Inter'),document.fonts.load('700 36px Inter')]);
  const [logo,...photos]=await Promise.all([loadPhoto('/assets/brand/icon-512.png'),...Array.from({length:6},(_,i)=>loadPhoto('/assets/travel-'+i+'.webp'))]);
  return {logo,photos:Object.fromEntries(photos.map((img,i)=>[String(i),img]))};
 })().catch(e=>{assetsPromise=null;throw e});
 return assetsPromise;
}
function say(text,error=false){status.textContent=text;status.classList.toggle('problem',error)}
function sceneStart(i){return model.scenes.slice(0,i).reduce((n,s)=>n+s.seconds,0)}
function currentAssets(){return {...assets,photos:{...(assets?.photos||{}),custom:uploaded}}}
function duration(){return reelDuration(model)}
function formatTime(seconds){return Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')}
function updateTime(){timeline.value=String(position);$('reelTime').textContent=formatTime(position)+' / '+formatTime(duration())}
function showFrame(){if(assets)drawReelFrame(canvas,model,position,currentAssets());updateTime()}
function selectScene(index,seek=true){
 sceneIndex=index;const s=model.scenes[index];
 $('reelTitle').value=s.title;$('reelSubtitle').value=s.subtitle;
 $('reelPhoto').innerHTML=reelSources.map(([id,label])=>'<option value="'+esc(id)+'"'+(id==='custom'&&!uploaded?' disabled':'')+'>'+esc(label)+'</option>').join('');
 $('reelPhoto').value=s.photo;$('reelAI').checked=s.customIllustration;$('reelAI').disabled=s.photo!=='custom';
 $('reelScenes').innerHTML=model.scenes.map((item,i)=>'<button type="button" data-reel-scene="'+i+'" aria-pressed="'+(i===index)+'" class="'+(i===index?'selected':'')+'">Scène '+(i+1)+'<small>'+item.seconds+' s</small></button>').join('');
 if(seek){position=sceneStart(index)+.7;showFrame()}
}
function sync(){
 const list=campaign.filter(c=>c.format==='reel');
 $('reelPreset').innerHTML=list.map(c=>'<option value="'+esc(c.id)+'">'+esc(c[model.lang].title)+'</option>').join('');$('reelPreset').value=model.id;
 $('reelLang').value=model.lang;$('reelDuration').textContent=duration()+' s · '+model.scenes.length+' scènes';
 timeline.max=String(duration());selectScene(sceneIndex,false);updateTime();
 $('reelCompatibility').textContent=capability?'Export '+capability.extension.toUpperCase()+' disponible sur ce navigateur.':'Ce navigateur ne permet pas l’enregistrement Canvas. Le montage reste prévisualisable ; utilisez les MP4 préparés ou un autre navigateur.';
 $('reelExport').disabled=!capability||!assets||!!exportJob;
}
function pause(){playing=false;cancelAnimationFrame(anim);$('reelPlay').textContent='▶ Lire'}
function setPreset(id,lang){pause();model=reelModel(id,lang);position=0;sceneIndex=0;sync();showFrame()}
async function ensureAssets(){
 const v=++revision;say('Chargement du montage…');
 try{const a=await getAssets();if(v!==revision||!panel.open)return;assets=a;sync();showFrame();say('Prêt à lire ou à modifier.')}
 catch(err){if(v===revision)say(err.message,true)}
}
panel.addEventListener('toggle',()=>{if(panel.open)ensureAssets();else{pause();cancelExport('Export annulé : atelier fermé.')}});
$('reelPreset').onchange=()=>setPreset($('reelPreset').value,model.lang);
$('reelLang').onchange=()=>setPreset(model.id,$('reelLang').value);
$('reelScenes').onclick=e=>{const b=e.target.closest('[data-reel-scene]');if(!b)return;pause();selectScene(Number(b.dataset.reelScene))};
$('reelTitle').oninput=()=>{pause();model.scenes[sceneIndex].title=$('reelTitle').value;position=sceneStart(sceneIndex)+.8;showFrame()};
$('reelSubtitle').oninput=()=>{pause();model.scenes[sceneIndex].subtitle=$('reelSubtitle').value;position=sceneStart(sceneIndex)+.8;showFrame()};
$('reelPhoto').onchange=()=>{pause();model.scenes[sceneIndex].photo=$('reelPhoto').value;if(model.scenes[sceneIndex].photo==='custom')model.scenes[sceneIndex].customIllustration=uploadedIllustration;$('reelAI').checked=model.scenes[sceneIndex].customIllustration;$('reelAI').disabled=$('reelPhoto').value!=='custom';position=sceneStart(sceneIndex)+.8;showFrame()};
$('reelAI').onchange=()=>{uploadedIllustration=$('reelAI').checked;model.scenes.forEach(s=>{if(s.photo==='custom')s.customIllustration=uploadedIllustration});showFrame()};
$('reelFile').onchange=async()=>{
 const file=$('reelFile').files?.[0];if(!file)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024){say('Choisissez un JPG, PNG ou WEBP de 15 Mo maximum.',true);$('reelFile').value='';return}
 pause();const req=file;fileRequest=req;const targetModel=model,targetScene=sceneIndex;const url=URL.createObjectURL(file);
 try{const img=await loadPhoto(url);if(req!==fileRequest||model!==targetModel){URL.revokeObjectURL(url);return}if(uploadUrl)URL.revokeObjectURL(uploadUrl);uploadUrl=url;uploaded=img;uploadedIllustration=false;model.scenes.forEach(s=>{if(s.photo==='custom')s.customIllustration=false});model.scenes[targetScene].photo='custom';model.scenes[targetScene].customIllustration=false;$('reelFileName').textContent=file.name+' · utilisée localement dans cet onglet';selectScene(targetScene);say('Photo importée. Vérifiez les droits.')}
 catch(err){URL.revokeObjectURL(url);if(req===fileRequest)say(err.message,true)}
};
timeline.oninput=()=>{pause();position=Number(timeline.value);selectScene(sceneAt(model,position).index,false);showFrame()};
$('reelPlay').onclick=()=>{
 if(!assets||exportJob)return;if(playing){pause();return}
 if(position>=duration()-.1)position=0;playing=true;started=performance.now()-position*1000;$('reelPlay').textContent='Ⅱ Pause';
 const tick=now=>{if(!playing)return;position=Math.min(duration(),(now-started)/1000);showFrame();if(position>=duration()){pause();return}anim=requestAnimationFrame(tick)};
 anim=requestAnimationFrame(tick);
};
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000)}
function lockExport(on){
 for(const id of ['reelPreset','reelLang','reelTitle','reelSubtitle','reelPhoto','reelFile','reelAI','reelPlay','reelReset','reelTimeline'])$(id).disabled=on;
 $('reelScenes').querySelectorAll('button').forEach(b=>b.disabled=on);
 $('reelAI').disabled=on||model.scenes[sceneIndex].photo!=='custom';$('reelExport').disabled=on||!capability||!assets;$('reelCancel').hidden=!on;
}
function cancelExport(reason){const job=exportJob;if(!job)return;job.cancelled=true;cancelAnimationFrame(job.raf);if(job.rec.state!=='inactive')job.rec.stop();say(reason,true)}
function exportReel(){
 if(!assets||!capability||exportJob)return;pause();
 const snap=normalizeReel(model),a=currentAssets(),total=reelDuration(snap),c=document.createElement('canvas');c.width=1080;c.height=1920;
 let stream,rec;
 try{drawReelFrame(c,snap,0,a);stream=c.captureStream(24);rec=new MediaRecorder(stream,{mimeType:capability.type,videoBitsPerSecond:3500000})}
 catch(err){stream?.getTracks().forEach(t=>t.stop());say('Export indisponible sur ce navigateur : '+err.message,true);return}
 const job={rec,stream,raf:0,cancelled:false,chunks:[]};exportJob=job;lockExport(true);
 rec.ondataavailable=e=>{if(e.data.size)job.chunks.push(e.data)};
 rec.onerror=()=>cancelExport('Erreur d’enregistrement. Aucun fichier créé.');
 rec.onstop=()=>{
  cancelAnimationFrame(job.raf);stream.getTracks().forEach(t=>t.stop());if(exportJob===job)exportJob=null;lockExport(false);
  if(job.cancelled)return;
  const mime=rec.mimeType||capability.type,extension=mime.includes('mp4')?'mp4':'webm',blob=new Blob(job.chunks,{type:mime});
  if(blob.size<4096){say('Le navigateur n’a pas généré de vidéo exploitable.',true);return}
  download(blob,'hurghada-passion-'+snap.id+'-'+snap.lang+'.'+extension);say('Vidéo '+extension.toUpperCase()+' exportée sans son.');
 };
 try{rec.start(500)}catch(err){stream.getTracks().forEach(t=>t.stop());exportJob=null;lockExport(false);say('Export impossible : '+err.message,true);return}
 const begin=performance.now();let last=-1;
 const tick=now=>{if(job.cancelled)return;const t=Math.min(total,(now-begin)/1000);
  drawReelFrame(c,snap,t,a);drawReelFrame(canvas,snap,t,a);position=t;updateTime();
  const pc=Math.min(100,Math.floor(t/total*100));if(pc!==last){last=pc;say('Export en cours · '+pc+' % — gardez cette page visible.')}
  if(t>=total){if(rec.state!=='inactive')rec.stop();return}job.raf=requestAnimationFrame(tick);
 };
 job.raf=requestAnimationFrame(tick);
}
$('reelExport').onclick=exportReel;$('reelCancel').onclick=()=>cancelExport('Export annulé.');
$('reelReset').onclick=()=>setPreset(model.id,model.lang);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();cancelExport('Export annulé : la page n’était plus visible.')}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-reel-edit]');if(!b||$('app').hidden)return;panel.open=true;setPreset(b.dataset.reelEdit,b.dataset.reelLang);panel.scrollIntoView({block:'start',behavior:'smooth'})});
$('logout').addEventListener('click',()=>{pause();cancelExport('Export annulé.');++revision;fileRequest=null;if(uploadUrl)URL.revokeObjectURL(uploadUrl);uploadUrl='';uploaded=null;uploadedIllustration=false;$('reelFile').value='';$('reelFileName').textContent='JPG, PNG ou WEBP · 15 Mo max · dans cet onglet seulement.';panel.open=false;setPreset(reels[0].id,'fr');canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height)});
sync();
