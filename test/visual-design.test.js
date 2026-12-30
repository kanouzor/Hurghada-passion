import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formats,visualPhotos,makeVisualPreset,normalizeModel,wrapText,drawVisual,zipFiles,crc32} from '../public/visual-design.js';
import {campaign} from '../public/marketing-campaign.js';
import {readFileSync} from 'node:fs';
test('all campaign entries offer bilingual editable presets and six consistent image formats',()=>{
 assert.deepEqual(Object.keys(formats),['post','carousel','reel','story','highlight','landscape']);
 assert.equal(formats.carousel.count,4);assert.equal(formats.highlight.count,5);
 assert.equal(formats.reel.height,1920);assert.equal(formats.post.width,1080);
 for(const entry of campaign)for(const lang of ['fr','en']){
  const p=makeVisualPreset(entry,lang);assert.equal(p.title,entry[lang].title);
  assert.equal(p.lang,lang);assert.equal(p.format,entry.format==='reel'?'reel':'post');
  assert.equal(p.slides.length,4);assert.equal(p.highlights.length,5);
  assert.ok(visualPhotos.some(item=>item.id===p.photo));assert.ok(p.eyebrow&&p.subtitle);
 }
 assert.equal(makeVisualPreset(campaign[0],'en','Custom title').title,'Custom title');
 assert.equal(makeVisualPreset(campaign[0],'fr').photo,'none');
 assert.equal(campaign.filter(c=>c.week===1).length+formats.highlight.count,9);
});
function mockCanvas(){
 const calls=[];
 const ctx={font:'',measureText:t=>({width:String(t).length*Number(ctx.font.match(/(\d+(?:\.\d+)?)px/)?.[1]||24)*.5}),...Object.fromEntries(['fillRect','beginPath','arc','fill','save','rect','clip','drawImage','restore','stroke','moveTo','lineTo','bezierCurveTo','quadraticCurveTo','closePath','translate'].map(k=>[k,()=>{}])),fillText:(t,x,y)=>calls.push({t,x,y})};
 return {canvas:{width:1,height:1,getContext:()=>ctx},ctx,calls};
}
test('all formats render all pages with bounded text and AI image label when applicable',()=>{
 for(const lang of ['fr','en'])for(const format of Object.keys(formats)){
  const model={...makeVisualPreset(campaign[5],lang),format,illustration:true,title:'Long title '.repeat(11),subtitle:'Long subtitle '.repeat(14)};
  for(let i=0;i<formats[format].count;i++){
   const {canvas,calls}=mockCanvas();
   drawVisual(canvas,model,{logo:{width:512,height:512},photo:{width:512,height:512}},i);
   assert.equal(canvas.width,formats[format].width);assert.equal(canvas.height,formats[format].height);
   for(const c of calls){assert.ok(c.x>=0&&c.x<=canvas.width);assert.ok(c.y>=-100&&c.y<=canvas.height)}
   if(format!=='highlight'&&(format!=='carousel'||i===0))assert.ok(calls.some(c=>c.t.includes(lang==='fr'?'ILLUSTRATION IA':'AI ILLUSTRATION')));
  }
 }
 const {canvas}=mockCanvas();assert.throws(()=>drawVisual(canvas,makeVisualPreset(campaign[0]),{},1));
});
test('model limits keep user text editable and long words wrap safely',()=>{
 const m=normalizeModel({...makeVisualPreset(null),title:'x'.repeat(160),subtitle:'y'.repeat(300),format:'bogus'});
 assert.equal(m.title.length,100);assert.equal(m.subtitle.length,160);assert.equal(m.format,'post');
 const {ctx}=mockCanvas();assert.ok(wrapText(ctx,'a'.repeat(140),100).every(l=>ctx.measureText(l).width<=100));
});
test('ZIP has valid signatures, file lengths, CRC and central directory',async()=>{
 const data=new TextEncoder().encode('123456789');
 assert.equal(crc32(data),0xcbf43926);
 const zip=await zipFiles([{name:'first.png',data},{name:'second.png',data}]).arrayBuffer();
 const view=new DataView(zip);assert.equal(view.getUint32(0,true),0x04034b50);assert.equal(view.getUint32(14,true),crc32(data));assert.equal(view.getUint32(18,true),data.length);
 const end=zip.byteLength-22;assert.equal(view.getUint32(end,true),0x06054b50);assert.equal(view.getUint16(end+10,true),2);assert.equal(view.getUint32(view.getUint32(end+16,true),true),0x02014b50);
});
test('visual workspace stays inside authenticated Studio and uploads only into browser memory',()=>{
 const html=readFileSync(new URL('../public/marketing.html',import.meta.url),'utf8'),js=readFileSync(new URL('../public/marketing-visuals.js',import.meta.url),'utf8');
 assert.ok(html.indexOf('id="app" hidden')<html.indexOf('id="visualStudio"'));assert.match(html,/visualLaunchPack/);
 assert.match(js,/URL\.createObjectURL\(file\)/);assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage/);assert.match(js,/photoFile=null/);
});
