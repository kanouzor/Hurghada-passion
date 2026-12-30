import {campaign} from './marketing-campaign.js';
import {formats,visualPhotos,makeVisualPreset,normalizeModel,drawVisual,zipFiles} from './visual-design.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const panel=$('visualStudio'),preview=$('visualCanvas'),status=$('visualStatus');
const item=id=>campaign.find(c=>c.id===id);
let model=makeVisualPreset(campaign[0],'fr'),pageIndex=0,photoFile=null,uploaded=null,uploadUrl='',revision=0,rendered=-1,busy=false;
const cache=new Map();
const getImage=(url)=>{if(!cache.has(url))cache.set(url,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Impossible de charger le visuel.'));i.src=url}).catch(err=>{cache.delete(url);throw err}));return cache.get(url)};
const fontReady=Promise.all([document.fonts.load('400 64px "Playfair Display"'),document.fonts.load('400 28px Inter'),document.fonts.load('700 28px Inter')]);
const assetLogo=getImage('/assets/brand/icon-512.png');
function note(msg,error=false){status.textContent=msg;status.classList.toggle('problem',error)}
function options(){
 $('visualPreset').innerHTML='<option value="custom">'+(model.lang==='fr'?'Visuel libre':'Free design')+'</option>'+campaign.map(c=>'<option value="'+esc(c.id)+'">'+esc(c[model.lang].title)+'</option>').join('');
 $('visualPreset').value=item(model.id)?model.id:'custom';
 $('visualSource').innerHTML=visualPhotos.map(c=>'<option value="'+esc(c.id)+'"'+(c.id==='custom'&&!uploaded?' disabled':'')+'>'+esc(c[model.lang])+'</option>').join('');
 $('visualSource').value=model.photo;
}
$('visualFormat').innerHTML=Object.entries(formats).map(([v,f])=>'<option value="'+v+'">'+esc(f.label)+'</option>').join('');
function currentText(){
 const normalized=normalizeModel(model);
 if(model.format==='carousel'&&pageIndex>0)return normalized.slides[pageIndex];
 return {title:model.title,subtitle:model.subtitle};
}
function syncControls(){
 const f=formats[model.format],hl=model.format==='highlight',text=currentText();
 $('visualLang').value=model.lang;$('visualFormat').value=model.format;options();
 $('visualTextControls').hidden=hl;$('visualHighlightControls').hidden=!hl;$('visualImageControls').hidden=hl;
 $('visualEyebrow').value=model.eyebrow;$('visualTitle').value=text.title;$('visualSubtitle').value=text.subtitle;
 $('visualHighlightLabel').value=model.highlights[pageIndex]||'';
 $('visualAI').disabled=model.photo!=='custom';$('visualAI').checked=!!model.customIllustration;
 $('visualPages').hidden=f.count===1;$('visualPages').innerHTML=Array.from({length:f.count},(_,i)=>'<button type="button" class="'+(pageIndex===i?'selected':'')+'" data-page="'+i+'" aria-pressed="'+(pageIndex===i)+'">'+(hl?esc(model.highlights[i]):'Carte '+(i+1))+'</button>').join('');
 $('visualPack').hidden=f.count===1;$('visualSize').textContent=f.width+' × '+f.height+' px'+(f.count>1?' · '+(pageIndex+1)+'/'+f.count:'');
}
function invalidate(){
 revision++;rendered=-1;$('visualDownload').disabled=$('visualPack').disabled=$('visualLaunchPack').disabled=true;
 if(panel.open)render().catch(err=>note(err.message,true));
}
async function loadAssets(snapshot){
 await fontReady;
 const logo=await assetLogo;
 let photo=null;
 if(snapshot.format!=='highlight'){
  if(snapshot.photo==='custom')photo=uploaded;
  else if(/^[0-5]$/.test(snapshot.photo))photo=await getImage('/assets/travel-'+snapshot.photo+'.webp');
 }
 return {logo,photo};
}
function snapshot(){
 return normalizeModel({...model,illustration:model.photo==='custom'?!!model.customIllustration:/^[0-5]$/.test(model.photo)});
}
async function render(){
 const version=revision,snap=snapshot(),idx=pageIndex;
 const assets=await loadAssets(snap);
 if(version!==revision||!panel.open)return;
 drawVisual(preview,snap,assets,idx);
 rendered=version;$('visualDownload').disabled=$('visualPack').disabled=$('visualLaunchPack').disabled=busy;
 $('visualTag').textContent=snap.format==='highlight'?'Kit de couvertures':snap.photo==='custom'&&uploaded?(snap.illustration?'Illustration importée':'Photo importée'):snap.illustration?'Illustration IA':'Composition graphique';
 note('Prêt à télécharger.');
}
function setPreset(id,lang,title='',platform=''){
 // Preserve a locally imported photo for reuse, but never automatically apply it to a new topic.
 model=makeVisualPreset(item(id),lang,title);
 if(platform==='story')model.format='story';if(platform==='reel')model.format='reel';
 pageIndex=0;syncControls();invalidate();
}
$('visualPreset').onchange=()=>setPreset($('visualPreset').value,model.lang);
$('visualLang').onchange=()=>setPreset(model.id,$('visualLang').value);
$('visualFormat').onchange=()=>{model.format=$('visualFormat').value;pageIndex=0;syncControls();invalidate()};
$('visualSource').onchange=()=>{model.photo=$('visualSource').value;$('visualAI').disabled=model.photo!=='custom';invalidate()};
$('visualAI').onchange=()=>{model.customIllustration=$('visualAI').checked;invalidate()};
$('visualEyebrow').oninput=()=>{model.eyebrow=$('visualEyebrow').value;invalidate()};
for(const [id,key] of [['visualTitle','title'],['visualSubtitle','subtitle']])$(id).oninput=()=>{
 if(model.format==='carousel'&&pageIndex>0)model.slides[pageIndex][key]=$(id).value;else model[key]=$(id).value;
 invalidate();
};
$('visualHighlightLabel').oninput=()=>{model.highlights[pageIndex]=$('visualHighlightLabel').value;invalidate()};
$('visualPages').onclick=e=>{const b=e.target.closest('[data-page]');if(!b)return;pageIndex=Number(b.dataset.page);syncControls();invalidate()};
$('visualFile').onchange=async()=>{
 const file=$('visualFile').files?.[0];if(!file)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024){note('Choisis un JPG, PNG ou WEBP de 15 Mo maximum.',true);$('visualFile').value='';return}
 const request=file;photoFile=request;
 const url=URL.createObjectURL(file);
 try{
  const img=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Photo non lisible.'));i.src=url});
  if(photoFile!==request){URL.revokeObjectURL(url);return}
  if(uploadUrl)URL.revokeObjectURL(uploadUrl);uploadUrl=url;uploaded=img;
  model.photo='custom';model.customIllustration=false;$('visualFileName').textContent=file.name+' · conservée dans cet onglet seulement';syncControls();invalidate();
 }catch(err){URL.revokeObjectURL(url);if(photoFile===request){note(err.message,true);$('visualFile').value=''}}
};
function blobOf(canvas){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Échec de la création du PNG.')),'image/png'))}
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
}
function filename(snap,index){return 'hurghada-passion-'+(snap.id||'custom')+'-'+snap.lang+'-'+snap.format+(formats[snap.format].count>1?'-'+(index+1):'')+'.png'}
async function exportVisual(all=false){
 if(rendered!==revision||busy)return;
 busy=true;$('visualDownload').disabled=$('visualPack').disabled=$('visualLaunchPack').disabled=true;
 const snap=snapshot(),index=pageIndex,assets=await loadAssets(snap).catch(()=>null);
 try{
  if(!assets)throw Error('Visuel indisponible.');
  if(all){
   note('Préparation du lot…');const images=[];
   for(let i=0;i<formats[snap.format].count;i++){
    const c=document.createElement('canvas');drawVisual(c,snap,assets,i);
    images.push({name:filename(snap,i),data:new Uint8Array(await (await blobOf(c)).arrayBuffer())});
   }
   download(zipFiles(images),'hurghada-passion-'+snap.lang+'-'+snap.format+'-kit.zip');note('Lot PNG généré.');
  }else{
   const c=document.createElement('canvas');drawVisual(c,snap,assets,index);download(await blobOf(c),filename(snap,index));note('PNG généré.');
  }
 }catch(err){note(err.message,true)}
 finally{busy=false;if(rendered===revision)$('visualDownload').disabled=$('visualPack').disabled=$('visualLaunchPack').disabled=false}
}
async function exportLaunchKit(){
 if(busy||rendered!==revision)return;
 busy=true;$('visualDownload').disabled=$('visualPack').disabled=$('visualLaunchPack').disabled=true;
 const lang=model.lang;
 try{
  note('Préparation des 9 visuels du kit…');await fontReady;const logo=await assetLogo,files=[];
  const starters=campaign.filter(c=>c.week===1).map(c=>({...makeVisualPreset(c,lang),photo:'none',illustration:false}));
  starters.push({...makeVisualPreset(null,lang),format:'highlight',photo:'none',illustration:false});
  for(const starter of starters)for(let i=0;i<formats[starter.format].count;i++){
   const canvas=document.createElement('canvas');drawVisual(canvas,starter,{logo,photo:null},i);
   files.push({name:filename(starter,i),data:new Uint8Array(await (await blobOf(canvas)).arrayBuffer())});
  }
  download(zipFiles(files),'hurghada-passion-'+lang+'-kit-depart.zip');note('Kit de départ généré : 9 PNG.');
 }catch(err){note(err.message,true)}
 finally{busy=false;if(rendered===revision)$('visualDownload').disabled=$('visualPack').disabled=$('visualLaunchPack').disabled=false}
}
$('visualLaunchPack').onclick=exportLaunchKit;
$('visualDownload').onclick=()=>exportVisual(false);
$('visualPack').onclick=()=>exportVisual(true);
$('visualReset').onclick=()=>{const f=model.format;model=makeVisualPreset(item(model.id),model.lang);model.format=f;pageIndex=0;syncControls();invalidate()};
panel.addEventListener('toggle',()=>{if(panel.open)invalidate()});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-visual-preset]');if(!button||$('app').hidden)return;
 panel.open=true;setPreset(button.dataset.visualPreset,button.dataset.visualLang,button.dataset.visualTitle,button.dataset.visualPlatform);
 panel.scrollIntoView({block:'start',behavior:'smooth'});
});
$('logout').addEventListener('click',()=>{
 ++revision;rendered=-1;photoFile=null;if(uploadUrl)URL.revokeObjectURL(uploadUrl);uploadUrl='';uploaded=null;$('visualFile').value='';$('visualFileName').textContent='JPG, PNG ou WEBP · 15 Mo max. Rien n’est téléversé.';panel.open=false;setPreset(campaign[0].id,'fr');preview.getContext('2d').clearRect(0,0,preview.width,preview.height);
});
syncControls();
