import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {identify,offerState,validateOffer,validateReview} from '../supabase/functions/passion/offer-validation.js';
const price={tour_id:'orange',amount:null,unit:'person'};
const request={tour_id:'orange',revision:0,availability:'available',schedule_info:'Confirmed days',inclusions:'Confirmed inclusions',conditions:'Confirmed constraints',price_confirmed:true,seen_amount:null,seen_unit:'person'};
test('offering availability requires real confirmed details and an explicitly confirmed price or on-request mode',()=>{
 for(const key of ['schedule_info','inclusions','conditions','price_confirmed'])assert.throws(()=>validateOffer({...request,[key]:key==='price_confirmed'?false:''},price,'field'),/incomplete_offer/);
 assert.throws(()=>validateOffer({...request,availability:'unavailable',conditions:''},price,'field'),/unavailable_reason/);
 assert.throws(()=>validateOffer({...request,seen_amount:1},price,'field'),/price_changed/);
 assert.throws(()=>identify({...request,tour_id:'invalid'}),/invalid_reference/);
 assert.throws(()=>identify({...request,revision:-1}),/invalid_reference/);
 const clean=validateOffer({...request,approved_at:'fake',review_note:'fake',verified_by:'owner'},price,'field');
 assert.equal(clean.verified_by,'field');assert.equal(clean.approved_at,null);assert.equal(clean.review_note,'');assert.equal(clean.checked_amount,null);assert.equal(clean.checked_unit,'person');
 assert.equal(offerState(clean,price),'ready');
});
test('owner-only review, stale price and revision revalidation, field edits reset approval',()=>{
 const check={tour_id:'orange',...validateOffer(request,price,'field')};
 assert.throws(()=>validateReview({tour_id:'orange',revision:1,action:'approve'},check,price,'field'),/forbidden/);
 const review=validateReview({tour_id:'orange',revision:1,action:'approve'},check,price,'owner');
 const approved={...check,...review};assert.equal(offerState(approved,price),'approved');
 assert.equal(offerState(approved,{...price,amount:45}),'needs_price');
 assert.equal(offerState(approved,{...price,unit:'group'}),'needs_price');
 assert.throws(()=>validateReview({tour_id:'orange',revision:1,action:'approve'},approved,price,'owner'),/conflict/);
 assert.throws(()=>validateReview({tour_id:'orange',revision:2,action:'approve'},approved,{...price,amount:45},'owner'),/not_ready/);
 const changes=validateReview({tour_id:'orange',revision:2,action:'changes',note:'Clarify pickup'},approved,price,'owner');
 assert.equal(offerState({...approved,...changes},price),'changes');assert.equal(changes.approved_at,null);
 const revised=validateOffer({...request,revision:3},price,'field');assert.equal(offerState(revised,price),'ready');assert.equal(revised.approved_at,null);
 assert.equal(offerState(validateOffer({...request,availability:'unavailable',price_confirmed:false},price,'field'),price),'unavailable');
});
test('offer API uses private role checks and an optimistic revision; booking gate untouched; pages noindex',()=>{
 const source=readFileSync(new URL('../supabase/functions/passion/index.js',import.meta.url),'utf8');
 assert.match(source,/const role=await roleFor\(req\);if\(!role\)return json\(401/);
 assert.match(source,/if\(method==='PUT'&&role!=='owner'\)return json\(403/);
 assert.match(source,/excursion_checks\?tour_id=eq\.'\+id\+'&revision=eq\.'\+b\.revision,'PATCH',clean/);
 const sql=readFileSync(new URL('../db/offer-checks.sql',import.meta.url),'utf8');
 assert.match(sql,/enable row level security/i);assert.match(sql,/revoke all .*from public,anon,authenticated,service_role/i);assert.doesNotMatch(sql,/hp_settings|travel_requests/);
 const html=readFileSync(new URL('../public/offers.html',import.meta.url),'utf8');assert.match(html,/noindex,nofollow/);
 assert.match(readFileSync(new URL('../public/field.js',import.meta.url),'utf8'),/\/offers\.html\?lang=\x27\+lang/);
});
test('the offers screen loads in FR, English and Egyptian Arabic and displays the right role controls',async()=>{
 const vm=await import('node:vm');
 const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
 for(const lang of ['fr','en','ar']){
  const nodes=new Map();
  function el(id){if(!nodes.has(id))nodes.set(id,{id,value:id==='filter'?'all':'',hidden:false,innerHTML:'',dataset:{},classList:{toggle(){}},setAttribute(){},addEventListener(){},replaceChildren(){this.innerHTML=''},querySelector(){return el('button')},showModal(){this.open=true},close(){this.open=false}});return nodes.get(id)}
  const document={documentElement:{},getElementById:el,querySelectorAll:()=>[],createElement:()=>({}),head:{appendChild(s){run(s.src.slice(1));s.onload()}}};
  const context=vm.createContext({document,window:{},location:{search:'?lang='+lang},URLSearchParams,sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},fetch:async()=>({ok:true,json:async()=>({role:'field',accepting_requests:false,offers:[{tour_id:'orange',availability:'pending',state:'pending',revision:0,price:{amount:null,unit:'person'}}]})}),console});
  function run(f){vm.runInContext(read(f),context)}
  run('offers.js');await new Promise(r=>setImmediate(r));
  await vm.runInContext("login('fake')",context);
  assert.equal(document.documentElement.dir,lang==='ar'?'rtl':'ltr');
  assert.equal(el('ownerChecklist').hidden,true);assert.equal(el('app').hidden,false);
  assert.match(el('list').innerHTML,lang==='ar'?/أورنج باي/:/Orange Bay/);
  vm.runInContext("role='owner';render()",context);
  assert.equal(el('ownerChecklist').hidden,false);
  assert.doesNotMatch(el('list').innerHTML,/undefined/);
 }
});
