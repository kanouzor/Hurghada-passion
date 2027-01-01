import test from 'node:test';
import assert from 'node:assert/strict';
import {reels,reelModel,normalizeReel,reelDuration,sceneAt,drawReelFrame,recorderFormat} from '../public/reel-design.js';
import {campaign} from '../public/marketing-campaign.js';
import fs from 'node:fs';
test('all ten reels have bilingual scripts matching campaign ids and coherent durations',()=>{
 assert.equal(reels.length,10);
 assert.deepEqual(reels.map(x=>x.id),campaign.filter(x=>x.format==='reel').map(x=>x.id));
 assert.deepEqual(reels.map(x=>reelDuration(reelModel(x.id))),[18,20,18,20,22,16,18,18,20,22]);
 for(const r of reels)for(const lang of ['fr','en']){
  const m=reelModel(r.id,lang);assert.equal(m.scenes.length,r.sec.length);assert.equal(m.lang,lang);
  assert.ok(m.scenes.every(s=>s.title&&s.subtitle&&s.seconds>0));
  let elapsed=0;for(let i=0;i<m.scenes.length;i++){assert.equal(sceneAt(m,elapsed).index,i);elapsed+=m.scenes[i].seconds}
  assert.equal(sceneAt(m,elapsed).index,m.scenes.length-1);
 }
});
test('reel customization is local and bounded, timeline and format capability are resilient',()=>{
 const m=reelModel('campaign-reel-01');m.scenes[0].title='x'.repeat(100);m.scenes[0].seconds=200;m.scenes[0].photo='bad';
 const n=normalizeReel(m);assert.equal(n.scenes[0].title.length,68);assert.equal(n.scenes[0].seconds,4);assert.equal(n.scenes[0].photo,'none');
 assert.equal(recorderFormat(null),null);
 assert.equal(recorderFormat({isTypeSupported:t=>t==='video/mp4'}).extension,'mp4');
 assert.equal(recorderFormat({isTypeSupported:t=>t==='video/webm;codecs=vp8'}).extension,'webm');
});
test('renderer visibly marks every stock illustration, including custom AI',()=>{
 const calls=[];const ctx={measureText:t=>({width:t.length*13}),fillText:(t)=>calls.push(t),...Object.fromEntries(['save','restore','scale','fillRect','beginPath','arc','fill','rect','clip','drawImage','moveTo','lineTo','bezierCurveTo','stroke'].map(k=>[k,()=>{}]))};
 const canvas={width:540,height:960,getContext:()=>ctx},logo={width:512,height:512},pic={width:512,height:512};
 for(const lang of ['fr','en']){
  const m=reelModel('campaign-reel-01',lang);
  drawReelFrame(canvas,m,2,{logo,photos:{'0':pic}});
  assert.ok(calls.includes(lang==='fr'?'ILLUSTRATION IA':'AI ILLUSTRATION'));
  calls.length=0;drawReelFrame(canvas,m,7,{logo,photos:{'0':pic}});assert.ok(!calls.includes(lang==='fr'?'ILLUSTRATION IA':'AI ILLUSTRATION'));
  m.scenes.at(-1).photo='custom';m.scenes.at(-1).customIllustration=true;calls.length=0;
  drawReelFrame(canvas,m,17,{logo,photos:{custom:pic}});assert.ok(calls.includes(lang==='fr'?'ILLUSTRATION IA':'AI ILLUSTRATION'));
 }
});
test('studio export is feature-detected, not automatic, no photos uploaded and staff gate is retained',()=>{
 const html=fs.readFileSync(new URL('../public/marketing.html',import.meta.url),'utf8'),js=fs.readFileSync(new URL('../public/marketing-reels.js',import.meta.url),'utf8');
 assert.ok(html.indexOf('id="app" hidden')<html.indexOf('id="reelStudio"'));assert.match(js,/captureStream\(24\)/);assert.match(js,/URL\.createObjectURL\(file\)/);assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage/);assert.match(js,/visibilitychange/);assert.match(js,/cancelExport/);
});
