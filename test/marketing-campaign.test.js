import {test} from 'node:test';
import assert from 'node:assert/strict';
import {campaign,campaignDate,buildCampaignDraft,campaignBios,pillars} from '../public/marketing-campaign.js';
import {validateDraft} from '../supabase/functions/passion/marketing.js';

test('organic campaign has 30 original posts and 10 reels with a distinct ID and balanced weeks',()=>{
 assert.equal(campaign.length,40);
 assert.equal(campaign.filter(c=>c.format==='instagram').length,30);
 assert.equal(campaign.filter(c=>c.format==='reel').length,10);
 assert.equal(new Set(campaign.map(c=>c.id)).size,40);
 for(let week=1;week<=10;week++){
  const items=campaign.filter(c=>c.week===week);
  assert.deepEqual(items.map(c=>c.day),[0,2,4,6]);
  assert.deepEqual(items.map(c=>c.format),['instagram','instagram','instagram','reel']);
 }
});
test('all 80 language variants pass existing backend validation and include original copy and visual guidance',()=>{
 for(const lang of ['fr','en']){
  const titles=new Set(),captions=new Set();
  for(const item of campaign){
   assert.ok(pillars[item.pillar]);
   const d=buildCampaignDraft(item.id,lang,'2027-01-04');
   const validated=validateDraft(d);
   for(const k of Object.keys(d))assert.equal(validated[k],d[k]);
   assert.equal(d.status,'draft');
   assert.equal(d.language,lang);
   assert.ok(d.visual_brief.length>=40&&d.visual_brief.length<1500);
   assert.ok(d.caption.length>=100&&d.caption.length<4000);
   assert.ok(!/réservez maintenant|book now|guaranteed departures|départs garantis/i.test(d.caption));
   if(item.format==='reel')assert.match(d.visual_brief,/0[–-][0-9]+\s*s/);
   assert.equal(buildCampaignDraft(item.id,lang,'','facebook').platform,item.format==='reel'?'reel':'facebook');
   titles.add(d.title);captions.add(d.caption);
  }
  assert.equal(titles.size,40);assert.equal(captions.size,40);
 }
 assert.throws(()=>buildCampaignDraft('nope','fr'));
 assert.throws(()=>buildCampaignDraft(campaign[0].id,'de'));
});
test('campaign plan uses calendar dates without shifting or auto-scheduling',()=>{
 assert.equal(campaignDate(campaign[0],'2027-01-04'),'2027-01-04');
 assert.equal(campaignDate(campaign[39],'2027-01-04'),'2027-03-14');
 assert.equal(campaignDate(campaign[1],'2027-03-28'),'2027-03-30');
 assert.equal(campaignDate(campaign[0],'2027-02-31'),null);
 assert.equal(campaignDate(campaign[0],''),null);
 assert.equal(buildCampaignDraft(campaign[0].id,'fr').planned_date,null);
 assert.equal(buildCampaignDraft(campaign[0].id,'fr','2027-01-04').status,'draft');
});
test('bios are suitable for copy, explicitly prelaunch, and under 150 characters',()=>{
 for(const bio of Object.values(campaignBios)){assert.ok([...bio].length<=150);assert.match(bio,/Relance en préparation|Relaunch in progress/)}
});

test('campaign Studio allows selecting, editing, batch-saving a week and reopening instead of making duplicates',async()=>{
 const {readFileSync}=await import('node:fs');
 const {default:vm}=await import('node:vm');
 const {topics,platforms,buildDraft}=await import('../public/marketing-templates.js');
 const nodes=new Map();
 function el(id){if(!nodes.has(id))nodes.set(id,{id,value:'',hidden:false,innerHTML:'',textContent:'',open:false,classList:{toggle(){}},showModal(){this.open=true},close(){this.open=false},replaceChildren(){this.innerHTML=''},querySelector(){return el('submit')}});return nodes.get(id)}
 el('campaignLanguage').value='fr';el('draftForm').elements=Object.fromEntries(['title','platform','language','caption','visual_brief','planned_date','status'].map(k=>[k,el('field-'+k)]));
 const records=[],calls=[];
 const context=vm.createContext({document:{getElementById:el,querySelectorAll:()=>[]},topics,platforms,buildDraft,campaign,pillars,campaignBios,campaignDate,buildCampaignDraft,
  localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
  fetch:async(url,options)=>{calls.push({url,method:options.method});if(options.method==='GET')return {ok:true,json:async()=>({drafts:[...records]})};const d={...validateDraft(JSON.parse(options.body)),id:'draft-'+(records.length+1)};records.push(d);return {ok:true,json:async()=>({draft:d})}},
  console});
 const source=readFileSync(new URL('../public/marketing-studio.js',import.meta.url),'utf8').replace(/^import .*;$/gm,'');
 vm.runInContext(source,context);
 await vm.runInContext("login('fake-test-token')",context);
 assert.match(el('campaignList').innerHTML,/Hurghada Passion revient/);
 assert.equal((el('campaignList').innerHTML.match(/class="campaign-card"/g)||[]).length,4);
 el('campaignStart').value='2027-01-04';el('campaignStart').onchange();
 el('campaignLanguage').value='en';el('campaignLanguage').onchange();
 assert.match(el('campaignList').innerHTML,/Hurghada Passion is back/);
 el('campaignFormat').value='reel';el('campaignFormat').onchange();
 assert.equal((el('campaignList').innerHTML.match(/class="campaign-card"/g)||[]).length,1);
 const event={target:{closest:s=>s==='[data-campaign]'?{dataset:{campaign:'campaign-reel-01'}}:null}};
 await el('campaignList').onclick(event);
 assert.equal(el('theme').value,'campaign-reel-01');assert.equal(el('field-language').value,'en');
 assert.equal(el('field-planned_date').value,'2027-01-10');assert.equal(el('field-platform').value,'reel');
 assert.equal(vm.runInContext('editing',context),null);assert.equal(calls.length,1);
 el('close').onclick();
 await el('campaignSaveWeek').onclick();
 assert.equal(records.length,4);assert.ok(records.every(d=>d.language==='en'&&d.status==='draft'));
 await el('campaignSaveWeek').onclick();assert.equal(records.length,4);
 await el('campaignList').onclick(event);assert.equal(vm.runInContext('editing',context),'draft-4');
 assert.equal(el('field-planned_date').value,'2027-01-10');
 el('generate').onclick();assert.match(el('field-title').value,/Our new adventure/);
 el('logout').onclick();assert.equal(el('campaignList').innerHTML,'');assert.equal(el('app').hidden,true);
});
