// Original branded motion graphics. The campaign scripts remain the source of live-footage briefs.
// Every illustration is explicitly tagged for the whole time it is on screen.
export const reelPalette={petrol:'#15373A',sand:'#C89B5C',ivory:'#FBF8F1',turquoise:'#44998C',ink:'#223B3B',muted:'#526665'};
const make=(id,sec,photos,fr,en)=>({id:'campaign-reel-'+id,sec,photos,fr,en});
export const reels=[
 make('01',[4,6,5,3],['0','none','none','none'],
 [['Une nouvelle aventure','Hurghada Passion revient.'],['Deux amis, une passion','Florian en France · Mina en Égypte'],['Plus humain.','Vos envies, votre rythme.'],['Votre Égypte, autrement.','Suivez notre relance.']],
 [['A new adventure','Hurghada Passion is back.'],['Two friends, one passion','Florian in France · Mina in Egypt'],['More personal.','Your wishes, your pace.'],['Egypt, your way.','Follow our relaunch.']]),
 make('02',[5,5,6,4],['0','5','0','none'],
 [['Respirez.','Un instant de mer Rouge.'],['Ralentissez.','Prenez le temps de profiter.'],['Profitez.','Avec qui partager ce moment ?'],['Un voyage à votre rythme.','Suivez Hurghada Passion.']],
 [['Breathe.','A moment beside the Red Sea.'],['Slow down.','Take time to enjoy it.'],['Enjoy.','Who would you share it with?'],['A holiday at your pace.','Follow Hurghada Passion.']]),
 make('03',[5,5,5,3],['0','2','2','none'],
 [['Le bleu.','L’horizon de la mer Rouge.'],['L’or.','Les couleurs du désert.'],['Deux univers.','Une Égypte à découvrir.'],['Votre Égypte, autrement.','Gardez cette idée pour votre séjour.']],
 [['Blue.','The Red Sea horizon.'],['Gold.','The colours of the desert.'],['Two worlds.','An Egypt to discover.'],['Egypt, your way.','Save this idea for your holiday.']]),
 make('04',[5,5,6,4],['3','3','4','none'],
 [['Au-delà de la plage.','L’histoire à découvrir.'],['Prenez le temps.','Regarder les détails.'],['Soyez curieux.','Un voyage à travers les siècles.'],['Quel lieu vous fait rêver ?','Suivez Hurghada Passion.']],
 [['Beyond the beach.','History to discover.'],['Take your time.','Notice the details.'],['Stay curious.','A journey through the centuries.'],['Which place inspires you?','Follow Hurghada Passion.']]),
 make('05',[5,6,6,5],['none','none','none','none'],
 [['Vos envies.','Mer · désert · culture'],['Vos dates.','Imaginez votre programme.'],['Votre rythme.','Explorez les possibilités.'],['Découvrez notre aperçu.','Démonstration · aucune réservation.']],
 [['Your wishes.','Sea · desert · culture'],['Your dates.','Imagine your itinerary.'],['Your pace.','Explore the possibilities.'],['Discover our preview.','Demo · no bookings.']]),
 make('06',[3,3,3,3,4],['none','none','none','none','none'],
 [['Avant une excursion…','La mini-checklist'],['Le programme.','Que vais-je découvrir ?'],['Les inclusions.','Que comprend la sortie ?'],['Le rendez-vous.','Où et quand ?'],['Les conditions.','Enregistrez cette vidéo.']],
 [['Before an excursion…','Your mini checklist'],['The programme.','What will I discover?'],['The inclusions.','What is included?'],['The meeting point.','Where and when?'],['The conditions.','Save this video.']]),
 make('07',[5,5,5,3],['none','none','0','none'],
 [['Écouter.','Faire place à vos envies.'],['Expliquer.','Des informations claires.'],['Profiter.','Prendre le temps de voyager.'],['Plus humain.','C’est l’esprit de la relance.']],
 [['Listen.','Make room for your wishes.'],['Explain.','Clear information.'],['Enjoy.','Take time to travel.'],['More personal.','The spirit of our relaunch.']]),
 make('08',[5,5,5,3],['0','2','3','none'],
 [['01 · Mer','Un horizon turquoise.'],['02 · Désert','La lumière dorée.'],['03 · Histoire','Le plaisir de découvrir.'],['Et vous ?','Mer, désert ou histoire ?']],
 [['01 · Sea','A turquoise horizon.'],['02 · Desert','Golden light.'],['03 · History','The joy of discovery.'],['What about you?','Sea, desert or history?']]),
 make('09',[6,6,5,3],['none','none','none','none'],
 [['Mes envies.','Choisir ce qui vous plaît.'],['Mes dates.','Indiquez votre séjour.'],['Les possibilités.','Un programme se construit ensemble.'],['Testez notre aperçu.','Démonstration · pas de réservation.']],
 [['My wishes.','Choose what appeals to you.'],['My dates.','Add your holiday dates.'],['The possibilities.','Build an itinerary together.'],['Try our preview.','Demo · no bookings.']]),
 make('10',[5,5,5,4,3],['0','2','3','none','none'],
 [['La mer.','Des paysages qui inspirent.'],['Le désert.','Des couleurs à découvrir.'],['L’histoire.','Le temps de regarder.'],['Les gens.','Ce qui donne du sens au voyage.'],['Votre Égypte, autrement.','Merci de suivre notre aventure.']],
 [['The sea.','Landscapes that inspire.'],['The desert.','Colours to discover.'],['The history.','Time to look closer.'],['The people.','What gives travel meaning.'],['Egypt, your way.','Thank you for following our adventure.']])
];
export const reelSources=[['none','Composition graphique'],['0','Mer / îles · IA'],['1','Snorkeling · IA'],['2','Désert · IA'],['3','Temples · IA'],['4','Pyramides · IA'],['5','Bateau · IA'],['custom','Ma photo importée']];
export function reelModel(id,lang='fr'){
 const r=reels.find(x=>x.id===id)||reels[0];lang=lang==='en'?'en':'fr';
 return {id:r.id,lang,scenes:r[lang].map(([title,subtitle],i)=>({title,subtitle,seconds:r.sec[i],photo:r.photos[i],customIllustration:false}))};
}
export function normalizeReel(model){
 const lang=model.lang==='en'?'en':'fr';const fallback=reelModel(model.id,lang);
 const scenes=fallback.scenes.map((f,i)=>{const s=model.scenes?.[i]||f;return {title:String(s.title||f.title).trim().slice(0,68)||f.title,subtitle:String(s.subtitle??'').trim().slice(0,100),seconds:f.seconds,photo:reelSources.some(x=>x[0]===s.photo)?s.photo:'none',customIllustration:!!s.customIllustration}});
 return {id:fallback.id,lang,scenes};
}
export const reelDuration=model=>model.scenes.reduce((n,s)=>n+s.seconds,0);
export function sceneAt(model,time){
 const duration=reelDuration(model);let t=Math.min(Math.max(0,Number(time)||0),duration-0.0001);
 for(let i=0;i<model.scenes.length;i++){const scene=model.scenes[i];if(t<scene.seconds)return {scene,index:i,time:t,progress:t/scene.seconds};t-=scene.seconds}
 const index=model.scenes.length-1;return {scene:model.scenes[index],index,time:0,progress:0};
}
const P=reelPalette,W=1080,H=1920;
function fill(ctx,color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function circle(ctx,x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function crop(ctx,img,x,y,w,h,zoom=1){
 const sw=img?.naturalWidth||img?.width,sh=img?.naturalHeight||img?.height;
 if(!sw||!sh)return false;
 const s=Math.max(w/sw,h/sh)*zoom,dw=sw*s,dh=sh*s;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore();return true;
}
function wrap(ctx,text,width){const lines=[];let line='';for(const word of String(text).split(/\s+/)){if(!word)continue;const combined=line?line+' '+word:word;if(line&&ctx.measureText(combined).width>width){lines.push(line);line=word}else line=combined}if(line)lines.push(line);return lines}
function words(ctx,text,x,y,w,h,{font='Inter',size=36,min=18,color=P.ivory,weight=400,center=false}={}){
 ctx.textBaseline='top';ctx.textAlign=center?'center':'left';ctx.fillStyle=color;
 let lines,fs=size;
 do{ctx.font=weight+' '+fs+'px "'+font+'"';lines=wrap(ctx,text,w);if(lines.length*fs*1.14<=h&&lines.every(line=>ctx.measureText(line).width<=w))break;fs-=2}while(fs>=min);
 if(fs<min){fs=min;ctx.font=weight+' '+fs+'px "'+font+'"';lines=wrap(ctx,text,w).slice(0,Math.max(1,Math.floor(h/(fs*1.14))))}
 for(let i=0;i<lines.length;i++){let line=lines[i];if(ctx.measureText(line).width>w){while(line.length&&ctx.measureText(line+'…').width>w)line=line.slice(0,-1);line+='…'}ctx.fillText(line,center?x+w/2:x,y+i*fs*1.14)}
 ctx.textAlign='left';return lines.length*fs*1.14;
}
function logo(ctx,img,x,y,s){if(!img)return;ctx.save();ctx.beginPath();ctx.arc(x+s/2,y+s/2,s/2,0,Math.PI*2);ctx.clip();ctx.drawImage(img,x,y,s,s);ctx.restore()}
function wave(ctx,t,light=false){
 ctx.lineWidth=3;ctx.strokeStyle=light?'#B6D1C4':'#3D6561';
 for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(-50,1570+i*35);ctx.bezierCurveTo(295,1460+i*35+15*Math.sin(t),650,1850+i*35,1140,1660+i*35-20*Math.sin(t));ctx.stroke()}
}
function aiLabel(ctx,lang,x,y){const label=lang==='en'?'AI ILLUSTRATION':'ILLUSTRATION IA';ctx.font='700 30px Inter';const w=ctx.measureText(label).width+44;fill(ctx,P.petrol,x,y,w,54);words(ctx,label,x+20,y+9,w-35,42,{size:30,min:24,weight:700})}
const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
// Rendering is resolution independent; no video/photo leaves the browser.
export function drawReelFrame(canvas,raw,time,assets={}){
 const model=normalizeReel(raw);const {scene,index,progress,time:local}=sceneAt(model,time);
 const ctx=canvas.getContext('2d');const scale=canvas.width/W;
 ctx.save();ctx.scale(scale,canvas.height/H);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const close=index===model.scenes.length-1,photo=assets.photos?.[scene.photo],reveal=ease(local/.55);
 const illustration=/^[0-5]$/.test(scene.photo)||(scene.photo==='custom'&&scene.customIllustration);
 fill(ctx,P.petrol,0,0,W,H);
 // Branded top and bottom safe area; all text sits in middle of vertical frame.
 fill(ctx,P.sand,0,0,W,14);wave(ctx,local);
 logo(ctx,assets.logo,80,170,76);
 words(ctx,'HURGHADA PASSION',174,191,800,55,{size:28,weight:700});
 if(close){
  circle(ctx,540,705,282,'#254C49');circle(ctx,540,705,250,'#2C5D56');circle(ctx,540,705,220,P.sand);
  logo(ctx,assets.logo,342,507,396);
  // A personalised imported photo may still be used on the final card.
  if(photo){crop(ctx,photo,245,420,590,570,1+progress*.04);if(illustration)aiLabel(ctx,model.lang,264,930)}
  ctx.save();ctx.globalAlpha=reveal;
  words(ctx,scene.title,86,1055,908,260,{font:'Playfair Display',size:102,min:56,center:true});
  words(ctx,scene.subtitle,106,1350,868,136,{size:39,min:27,center:true,color:P.ivory});
  ctx.restore();
 }else{
  const x=66,y=305,pw=948,ph=760;
  if(photo){crop(ctx,photo,x,y,pw,ph,1.02+progress*.07);if(illustration)aiLabel(ctx,model.lang,x+20,y+ph-64)}
  else{
   ctx.save();ctx.beginPath();ctx.rect(x,y,pw,ph);ctx.clip();
   fill(ctx,index%2?'#E7DFCF':'#D9E5D8',x,y,pw,ph);
   circle(ctx,x+pw*(.82-.04*progress),y+ph*.15,270,P.sand);
   circle(ctx,x+pw*.12,y+ph*.94,280,'#A7C6B9');
   ctx.strokeStyle='#779C8F';ctx.lineWidth=3;
   for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(-30,y+450+i*40);ctx.bezierCurveTo(310,y+125+i*40,720,y+850+i*40,1100,y+380+i*40);ctx.stroke()}
   logo(ctx,assets.logo,340,490,400);ctx.restore();
  }
  ctx.save();ctx.globalAlpha=reveal;const drift=(1-reveal)*30;
  fill(ctx,P.sand,80,1127+drift,96,5);
  const titleHeight=words(ctx,scene.title,80,1172+drift,920,270,{font:'Playfair Display',size:104,min:52});
  words(ctx,scene.subtitle,84,1172+drift+titleHeight+28,910,Math.max(110,1510-(1172+drift+titleHeight+28)),{size:40,min:25,color:P.ivory});
  ctx.restore();
 }
 const lang=model.lang;words(ctx,lang==='en'?'RELAUNCH IN PROGRESS':'RELANCE EN PRÉPARATION',80,1605,920,45,{size:23,min:18,weight:700,color:P.sand});
 const gap=11,ww=(920-(model.scenes.length-1)*gap)/model.scenes.length;
 for(let i=0;i<model.scenes.length;i++){
  const x=80+i*(ww+gap);fill(ctx,'#4A6B63',x,1690,ww,6);
  if(i<index)fill(ctx,P.sand,x,1690,ww,6);else if(i===index)fill(ctx,P.sand,x,1690,ww*progress,6);
 }
 ctx.restore();return canvas;
}
export function recorderFormat(MediaRecorderClass){
 if(!MediaRecorderClass?.isTypeSupported)return null;
 for(const [type,extension] of [['video/mp4','mp4'],['video/mp4;codecs=avc1.42001f','mp4'],['video/webm;codecs=vp9','webm'],['video/webm;codecs=vp8','webm'],['video/webm','webm']])if(MediaRecorderClass.isTypeSupported(type))return {type,extension};
 return null;
}
