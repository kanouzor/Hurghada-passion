// Hurghada Passion social visual system. Original local Canvas designs; no social API.
export const palette={petrol:'#15373A',sand:'#C89B5C',ivory:'#FBF8F1',turquoise:'#44998C',ink:'#223B3B',muted:'#526665',white:'#FFFFFF'};
export const formats={
 post:{label:'Publication portrait',width:1080,height:1350,count:1},
 carousel:{label:'Carrousel · 4 cartes',width:1080,height:1350,count:4},
 reel:{label:'Couverture Reel',width:1080,height:1920,count:1},
 story:{label:'Story verticale',width:1080,height:1920,count:1},
 highlight:{label:'Stories à la une · 5 couvertures',width:1080,height:1080,count:5},
 landscape:{label:'Publication horizontale',width:1200,height:630,count:1}
};
export const visualPhotos=[
 {id:'none',fr:'Sans photo · édition graphique',en:'No photo · graphic edition'}, 
 {id:'0',fr:'Mer / îles · illustration IA',en:'Sea / islands · AI illustration'},
 {id:'1',fr:'Snorkeling · illustration IA',en:'Snorkelling · AI illustration'},
 {id:'2',fr:'Désert · illustration IA',en:'Desert · AI illustration'},
 {id:'3',fr:'Temples · illustration IA',en:'Temples · AI illustration'},
 {id:'4',fr:'Pyramides · illustration IA',en:'Pyramids · AI illustration'},
 {id:'5',fr:'Bateau · illustration IA',en:'Boat · AI illustration'},
 {id:'custom',fr:'Ma photo importée',en:'My uploaded photo'}
];
const themes={
 human:['Notre histoire','Our story','Une aventure à taille humaine.','A more personal adventure.','none'],
 inspiration:['Évasion','Explore','L’Égypte, à votre rythme.','Egypt, at your own pace.','0'],
 advice:['Guide de voyage','Travel guide','Les petites questions font les beaux voyages.','Good trips start with good questions.','none'],
 experience:['Votre séjour','Your holiday','Vos envies. Votre rythme.','Your wishes. Your pace.','none'],
 trust:['Voyager sereinement','Travel with confidence','La clarté avant de choisir.','Clarity before you choose.','none']
};
const languageOf=lang=>lang==='en'?'en':'fr';
const highlights={fr:['Mer Rouge','Désert','Culture','Équipe','FAQ'],en:['Red Sea','Desert','Culture','Our team','FAQ']};
const translations={fr:{brand:'HURGHADA PASSION',pos:'Votre Égypte, autrement.',soon:'Relance en préparation',save:'Gardez cette idée pour votre séjour.',illustration:'ILLUSTRATION IA',visit:'Découvrir le projet',finish:'À votre rythme.',highlight:'HURGHADA PASSION'},en:{brand:'HURGHADA PASSION',pos:'Egypt, your way.',soon:'Relaunch in progress',save:'Save this idea for your holiday.',illustration:'AI ILLUSTRATION',visit:'Discover the project',finish:'At your own pace.',highlight:'HURGHADA PASSION'}};
const inspirationPhotos={'campaign-07':'2','campaign-10':'3','campaign-11':'4','campaign-reel-03':'2','campaign-reel-04':'3','campaign-reel-08':'0','campaign-04':'0','campaign-06':'5','campaign-reel-02':'0','campaign-29':'0'};
export function makeVisualPreset(item,lang='fr',titleOverride=''){
 lang=languageOf(lang);
 const theme=themes[item?.pillar]||themes.human, fr=lang==='fr', content=item?.[lang];
 const title=(titleOverride||content?.title||(fr?'Votre Égypte, autrement.':'Egypt, your way.')).slice(0,100);
 let photo=inspirationPhotos[item?.id]??theme[4];
 if(item?.id==='campaign-24'||item?.id==='campaign-22')photo='0';
 const eyebrow=theme[fr?0:1],subtitle=theme[fr?2:3];
 return {id:item?.id||'custom',lang,format:item?.format==='reel'?'reel':'post',photo,eyebrow,title,subtitle,slides:defaultSlides(item?.pillar,lang,title,subtitle),highlights:[...highlights[lang]]};
}
function defaultSlides(pillar,lang,title,subtitle){
 const fr=lang==='fr';
 const pair={
  advice:fr?[['Avant de choisir','Vérifiez les inclusions, le trajet et les conditions.'],['À votre rythme','Choisissez l’expérience adaptée à votre groupe.']]:[['Before you choose','Check inclusions, travel and conditions.'],['At your own pace','Choose an experience that suits your group.']],
  inspiration:fr?[['Le plaisir de découvrir','Mer Rouge, désert et patrimoine : trois univers à explorer.'],['Prenez le temps','Choisissez les moments que vous aimeriez vivre.']]:[['The joy of discovery','Red Sea, desert and heritage: three worlds to explore.'],['Take your time','Choose the moments you would love to experience.']],
  human:fr?[['Deux amis, une passion','Florian en France, Mina en Égypte.'],['Plus humain','Notre ambition : écouter, expliquer et prendre le temps.']]:[['Two friends, one passion','Florian in France, Mina in Egypt.'],['More personal','Our aim: listen, explain and take time.']],
  experience:fr?[['Vos envies','Commencez par les expériences qui vous attirent.'],['Votre programme','Les détails et disponibilités restent à confirmer.']]:[['Your wishes','Start with the experiences that appeal to you.'],['Your itinerary','Details and availability still need confirmation.']],
  trust:fr?[['Des détails clairs','Vérifiez ce qui est inclus et ce qui reste à confirmer.'],['Un échange humain','Posez vos questions avant de choisir.']]:[['Clear details','Check what is included and what still needs confirmation.'],['A human conversation','Ask your questions before choosing.']]
 }[pillar]|| (fr?[['Nos envies','Découvrir l’Égypte autrement.'],['Votre rythme','Prenez le temps de choisir.']]:[['Our wishes','Explore Egypt differently.'],['Your pace','Take your time to choose.']]);
 return [{title,subtitle},...pair.map(([title,subtitle])=>({title,subtitle})),{title:translations[lang].pos,subtitle:translations[lang].soon}];
}
export function normalizeModel(model){
 const lang=languageOf(model.lang),format=Object.hasOwn(formats,model.format)?model.format:'post';
 const count=formats[format].count;
 const limit=(v,n)=>String(v??'').trim().slice(0,n);
 const fallback=makeVisualPreset(null,lang);
 const title=limit(model.title,100)||fallback.title,subtitle=limit(model.subtitle,160),eyebrow=limit(model.eyebrow,36)||fallback.eyebrow;
 const slides=Array.from({length:4},(_,i)=>({title:limit(i===0?title:model.slides?.[i]?.title,100)||fallback.slides[i].title,subtitle:limit(i===0?subtitle:model.slides?.[i]?.subtitle,160)}));
 return {...model,lang,format,count,title,subtitle,eyebrow,slides,highlights:Array.from({length:5},(_,i)=>limit(model.highlights?.[i],20)||highlights[lang][i])};
}
const font=(family,size,weight=400)=>weight+' '+size+'px "'+family+'"';
export function wrapText(ctx,text,width){
 const lines=[];let line='';
 for(const word of String(text).replace(/\s+/g,' ').trim().split(' ')){
  if(!word)continue;
  if(ctx.measureText(word).width>width){
   if(line){lines.push(line);line=''}
   let part='';
   for(const c of word){if(part&&ctx.measureText(part+c).width>width){lines.push(part);part=c}else part+=c}
   line=part;continue;
  }
  const next=line?line+' '+word:word;
  if(line&&ctx.measureText(next).width>width){lines.push(line);line=word}else line=next;
 }
 if(line)lines.push(line);return lines;
}
function fit(ctx,text,width,height,{family='Playfair Display',max=100,min=24,line=1.16,weight=400}={}){
 let size=max,lines=[];
 while(size>=min){ctx.font=font(family,size,weight);lines=wrapText(ctx,text,width);if(lines.length*size*line<=height)return {lines,size,step:size*line,font:ctx.font};size-=2}
 size=min;ctx.font=font(family,size,weight);lines=wrapText(ctx,text,width);
 const maxLines=Math.max(1,Math.floor(height/(size*line)));
 if(lines.length>maxLines){lines=lines.slice(0,maxLines);let last=lines.at(-1);while(last&&ctx.measureText(last+'…').width>width)last=last.slice(0,-1);lines[lines.length-1]=last+'…'}
 return {lines,size,step:size*line,font:ctx.font};
}
function drawText(ctx,text,x,y,w,h,opts={}){
 const f=fit(ctx,text,w,h,opts);ctx.font=f.font;ctx.fillStyle=opts.color||palette.ink;ctx.textBaseline='top';ctx.textAlign=opts.center?'center':'left';
 const offset=opts.vcenter?Math.max(0,(h-f.lines.length*f.step)/2):0;
 for(let i=0;i<f.lines.length;i++)ctx.fillText(f.lines[i],opts.center?x+w/2:x,y+offset+i*f.step);
 ctx.textAlign='left';return f.lines.length*f.step;
}
function rect(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function circle(ctx,x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
function crop(ctx,image,x,y,w,h){
 if(!image||!image.naturalWidth&&!image.width)return false;
 const sw=image.naturalWidth||image.width,sh=image.naturalHeight||image.height;
 const scale=Math.max(w/sw,h/sh),dw=sw*scale,dh=sh*scale;
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(image,x+(w-dw)/2,y+(h-dh)/2,dw,dh);ctx.restore();return true;
}
function logo(ctx,assets,x,y,size){
 if(!assets.logo){circle(ctx,x+size/2,y+size/2,size/2,palette.petrol);return}
 ctx.save();ctx.beginPath();ctx.arc(x+size/2,y+size/2,size/2,0,Math.PI*2);ctx.clip();ctx.drawImage(assets.logo,x,y,size,size);ctx.restore();
}
function brand(ctx,assets,x,y,w,dark=false,scale=1){
 const size=72*scale;logo(ctx,assets,x,y,size);drawText(ctx,'HURGHADA PASSION',x+size+20*scale,y+size*.22,w-size-20*scale,size*.7,{family:'Inter',max:27*scale,min:16*scale,weight:700,color:dark?palette.ivory:palette.petrol,line:1.04});
}
function label(ctx,text,x,y,w,color=palette.petrol){drawText(ctx,text.toUpperCase(),x,y,w,42,{family:'Inter',max:24,min:18,weight:700,color,line:1.1})}
function line(ctx,x,y,w,color=palette.sand){rect(ctx,x,y,w,3,color)}
function graphic(ctx,assets,x,y,w,h,dark=false){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();rect(ctx,x,y,w,h,dark?palette.petrol:'#E7DFCF');
 circle(ctx,x+w*.77,y+h*.1,Math.min(w,h)*.43,dark?'#21494A':'#D7BD92');
 circle(ctx,x+w*.12,y+h*.88,Math.min(w,h)*.42,dark?'#2B5959':'#BFD4C9');
 // Subtle, original wave motif, echoing the charter rather than duplicating a photograph.
 ctx.strokeStyle=dark?'#4A7975':'#88AC9F';ctx.lineWidth=2;
 for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(x-w*.25,y+h*.58+i*26);ctx.bezierCurveTo(x+w*.12,y+h*.16+i*26,x+w*.52,y+h*.97+i*26,x+w*1.25,y+h*.32+i*26);ctx.stroke()}
 const size=Math.min(w,h)*.58;logo(ctx,assets,x+(w-size)/2,y+(h-size)/2,size);ctx.restore();
}
function picture(ctx,assets,x,y,w,h,model,dark=false){
 if(!crop(ctx,assets.photo,x,y,w,h)){graphic(ctx,assets,x,y,w,h,dark);return}
 if(model.illustration){
  const txt=translations[model.lang].illustration;
  ctx.font=font('Inter',19,700);const tw=ctx.measureText(txt).width+36;
  rect(ctx,x+16,y+h-50,tw,34,palette.petrol);
  drawText(ctx,txt,x+33,y+h-43,tw-31,27,{family:'Inter',max:19,min:16,weight:700,color:palette.ivory});
 }
}
function footer(ctx,model,x,y,w,dark=false,text){
 line(ctx,x,y,w,dark?'#4C7070':'#D7C8AD');
 drawText(ctx,text||translations[model.lang].pos,x,y+20,w,56,{family:'Inter',max:24,min:16,color:dark?palette.ivory:palette.muted});
}
function portrait(ctx,model,assets,title,subtitle,index=0,carousel=false){
 const dark=carousel&&index!==0;
 rect(ctx,0,0,1080,1350,dark?palette.petrol:palette.ivory);
 brand(ctx,assets,62,54,956,dark);line(ctx,62,148,956,dark?'#4C7070':'#D7C8AD');
 if(!dark){
  picture(ctx,assets,62,180,956,645,model);
  label(ctx,model.eyebrow,62,863,956);
  const height=drawText(ctx,title,62,912,956,210,{max:86,min:34,line:1.13});
  drawText(ctx,subtitle,65,912+height+14,950,Math.max(68,1190-(912+height+14)),{family:'Inter',max:31,min:19,color:palette.muted,line:1.25});
  footer(ctx,model,62,1241,956,false,carousel?'01 / 04   ·   '+translations[model.lang].pos:undefined);
 }else{
  const c=palette.sand;
  label(ctx,model.eyebrow,62,210,956,c);
  circle(ctx,900,450,245,'#21494A');
  circle(ctx,900,450,161,'#2B5858');
  logo(ctx,assets,800,350,200);
  line(ctx,62,627,102,c);
  drawText(ctx,title,62,672,956,260,{max:112,min:46,color:palette.ivory,line:1.11});
  drawText(ctx,subtitle,64,974,930,200,{family:'Inter',max:43,min:26,color:palette.ivory,line:1.28});
  footer(ctx,model,62,1241,956,true,('0'+(index+1))+' / 04   ·   '+translations[model.lang].pos);
 }
}
function vertical(ctx,model,assets,isReel){
 rect(ctx,0,0,1080,1920,palette.petrol);rect(ctx,0,0,1080,21,palette.sand);
 // The entire important message stays away from top and bottom interface overlays.
 brand(ctx,assets,80,220,920,true,1.05);line(ctx,80,328,920,'#527777');
 picture(ctx,assets,80,360,920,730,model,true);
 label(ctx,model.eyebrow,80,1133,920,palette.sand);
 const h=drawText(ctx,model.title,80,1180,920,255,{max:94,min:40,color:palette.ivory,line:1.13});
 drawText(ctx,model.subtitle,84,1180+h+17,910,Math.max(70,1515-(1180+h+17)),{family:'Inter',max:32,min:20,color:palette.ivory,line:1.25});
 footer(ctx,model,80,1580,920,true,isReel?translations[model.lang].pos:translations[model.lang].soon);
 // Decorative lower field only; safe to crop.
 ctx.strokeStyle='#2D5657';ctx.lineWidth=2;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,1695+i*30);ctx.bezierCurveTo(320,1640+i*30,610,1865+i*30,1080,1730+i*30);ctx.stroke()}
}
function highlightIcon(ctx,index,x,y,r){
 ctx.save();ctx.translate(x,y);ctx.strokeStyle=palette.ivory;ctx.lineWidth=13;ctx.lineCap='round';ctx.lineJoin='round';
 const path=(p)=>{ctx.beginPath();p();ctx.stroke()};
 if(index===0){circle(ctx,-35,-42,24,palette.sand);for(let i=0;i<3;i++)path(()=>{ctx.moveTo(-92,4+i*31);ctx.bezierCurveTo(-55,-24+i*31,-15,32+i*31,24,4+i*31);ctx.bezierCurveTo(48,-14+i*31,73,-11+i*31,92,4+i*31)})}
 if(index===1){circle(ctx,35,-52,25,palette.sand);path(()=>{ctx.moveTo(-97,60);ctx.quadraticCurveTo(-55,-30,10,20);ctx.quadraticCurveTo(50,-28,97,60)});path(()=>{ctx.moveTo(-95,87);ctx.lineTo(95,87)})}
 if(index===2){path(()=>{ctx.moveTo(-92,76);ctx.lineTo(0,-73);ctx.lineTo(92,76);ctx.closePath()});path(()=>{ctx.moveTo(0,-73);ctx.lineTo(27,76)});circle(ctx,70,-58,17,palette.sand)}
 if(index===3){for(const x of [-43,43]){ctx.beginPath();ctx.arc(x,-45,27,0,Math.PI*2);ctx.stroke();path(()=>{ctx.moveTo(x-43,72);ctx.bezierCurveTo(x-43,5,x+43,5,x+43,72)})}}
 if(index===4){drawText(ctx,'?',-100,-100,200,200,{max:175,min:90,center:true,vcenter:true,color:palette.ivory,family:'Playfair Display'})}
 ctx.restore();
}
function highlight(ctx,model,assets,index){
 rect(ctx,0,0,1080,1080,palette.petrol);circle(ctx,540,540,372,'#23474A');circle(ctx,540,540,330,palette.sand);circle(ctx,540,540,318,palette.petrol);
 highlightIcon(ctx,index,540,475,115);
 line(ctx,459,633,162,palette.sand);
 drawText(ctx,model.highlights[index],285,664,510,104,{max:53,min:28,color:palette.ivory,center:true,vcenter:true,line:1.08});
 logo(ctx,assets,490,190,100);
}
function landscape(ctx,model,assets){
 rect(ctx,0,0,1200,630,palette.ivory);picture(ctx,assets,600,0,600,630,model);
 brand(ctx,assets,45,38,510,false,.82);line(ctx,45,118,500,'#D7C8AD');
 label(ctx,model.eyebrow,45,160,500);
 const h=drawText(ctx,model.title,45,199,500,237,{max:72,min:30,line:1.1});
 drawText(ctx,model.subtitle,47,199+h+14,500,Math.max(58,527-(199+h+14)),{family:'Inter',max:26,min:17,color:palette.muted,line:1.2});
 footer(ctx,model,45,552,500);
}
export function drawVisual(canvas,rawModel,assets={},index=0){
 const model=normalizeModel(rawModel), spec=formats[model.format];
 if(!Number.isInteger(index)||index<0||index>=spec.count)throw Error('Page de visuel invalide.');
 canvas.width=spec.width;canvas.height=spec.height;const ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Canvas indisponible.');
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 if(model.format==='highlight')highlight(ctx,model,assets,index);
 else if(model.format==='landscape')landscape(ctx,model,assets);
 else if(model.format==='reel'||model.format==='story')vertical(ctx,model,assets,model.format==='reel');
 else if(model.format==='carousel')portrait(ctx,model,assets,model.slides[index].title,model.slides[index].subtitle,index,true);
 else portrait(ctx,model,assets,model.title,model.subtitle);
 return canvas;
}

// Store-only ZIP, valid CRC32, local PNG data. No dependency or network.
const table=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0});
export function crc32(bytes){let crc=0xffffffff;for(const b of bytes)crc=table[(crc^b)&255]^(crc>>>8);return (crc^0xffffffff)>>>0}
export function zipFiles(files){
 const encoder=new TextEncoder(),chunks=[],central=[];let offset=0,centralSize=0;
 for(const {name,data} of files){
  const fn=encoder.encode(name),bytes=data instanceof Uint8Array?data:new Uint8Array(data),crc=crc32(bytes);
  const header=new Uint8Array(30+fn.length),h=new DataView(header.buffer);h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint32(14,crc,true);h.setUint32(18,bytes.length,true);h.setUint32(22,bytes.length,true);h.setUint16(26,fn.length,true);header.set(fn,30);
  const a=new Uint8Array(46+fn.length),v=new DataView(a.buffer);v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);v.setUint32(16,crc,true);v.setUint32(20,bytes.length,true);v.setUint32(24,bytes.length,true);v.setUint16(28,fn.length,true);v.setUint32(42,offset,true);a.set(fn,46);
  chunks.push(header,bytes);central.push(a);offset+=header.length+bytes.length;centralSize+=a.length;
 }
 const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
 return new Blob([...chunks,...central,end],{type:'application/zip'});
}
