import {test} from 'node:test';
import assert from 'node:assert/strict';
import {snapshot,createToken,hashToken,proposalToken,expiryDate} from '../supabase/functions/passion/proposal.js';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const now=new Date('2026-12-27T12:00:00Z');
const fixture={name:'PRIVATE NAME',phone:'PRIVATE PHONE',hotel:'PRIVATE HOTEL',hotel_room:'PRIVATE ROOM',notes:'PRIVATE NOTES',direct_cost_eur:60,arrival:'2027-01-02',departure:'2027-01-09',adults:2,children:1,style:'Petit groupe',tours:['orange','louxor'],schedule:{orange:'2027-01-03'},amount:100,status:'Nouvelle'};
test('proposal uses an explicit privacy whitelist, saved quote and 14-day expiry',async()=>{
 const p=snapshot(fixture,{lang:'en',message:'Your group trip'},now);
 assert.deepEqual(Object.keys(p).sort(),['adults','amount','arrival','children','departure','generated_at','lang','message','style','tours']);
 assert.equal(p.amount,100);assert.equal(p.tours[0].date,'2027-01-03');assert.equal(p.tours[1].date,null);assert.doesNotMatch(JSON.stringify(p),/PRIVATE|direct_cost/);
 assert.equal(expiryDate(now),'2027-01-10T12:00:00.000Z');
 const a=createToken(),b=createToken();assert.ok(proposalToken(a));assert.notEqual(a,b);assert.ok(proposalToken(await hashToken(a)));assert.notEqual(await hashToken(a),a);
});
test('proposal refuses cancelled trips, missing amount, past dates and oversized messages',()=>{
 const body={lang:'fr',message:''};for(const row of [{...fixture,status:'Annulée'},{...fixture,amount:null},{...fixture,amount:0},{...fixture,departure:'2020-01-01'}])assert.throws(()=>snapshot(row,body,now));
 assert.throws(()=>snapshot(fixture,{lang:'fr',message:'a'.repeat(1201)},now));
});
test('proposal page renders only customer snapshot and switches language',async()=>{
 const nodes=new Map();const el=id=>{if(!nodes.has(id))nodes.set(id,{id,hidden:false,textContent:'',dataset:{},innerHTML:''});return nodes.get(id)};
 const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
 const p=snapshot(fixture,{lang:'en',message:'<script>safe text</script>'},now);
 let context;
 const document={documentElement:{},getElementById:el,querySelectorAll:()=>[],createElement:()=>({}),head:{appendChild(s){vm.runInContext(read(s.src.slice(1)),context);s.onload()}}};
 context=vm.createContext({document,window:{print(){}},location:{hash:'#'+'a'.repeat(64)},URLSearchParams,fetch:async()=>({ok:true,json:async()=>({proposal:p,expires_at:expiryDate(now)})})});
 vm.runInContext(read('catalogue.js'),context);vm.runInContext(read('proposal-view.js'),context);await new Promise(r=>setImmediate(r));
 assert.equal(document.documentElement.lang,'en');assert.equal(el('proposal').hidden,false);assert.match(el('itinerary').innerHTML,/Luxor &amp; the temples/);assert.equal(el('message').textContent,'<script>safe text</script>');
 await el('lang').onclick();assert.equal(document.documentElement.lang,'fr');assert.match(el('itinerary').innerHTML,/Louxor &amp; les temples/);
});

import {carnetSnapshot,carnetView,carnetExpiry} from '../supabase/functions/passion/proposal.js';
test('confirmed carnet reuses link payload, only shares approved current time and meeting point and needs no quote',()=>{
 const confirmed={...fixture,status:'Confirmée',amount:null,tours:['arrivee','orange','louxor','conseil'],schedule:{arrivee:'2027-01-02',orange:'2027-01-03'},meeting_details:{
  arrival:{day:'2027-01-02',confirmed:true,needs_review:false,meeting_time:'14:30',meeting_point:'Airport exit',flight_number:'PRIVATE FLIGHT',instructions:'PRIVATE INSTRUCTIONS',revision:4},
  'tour:orange':{day:'2027-01-03',confirmed:true,needs_review:false,meeting_time:'08:15',meeting_point:'Hotel reception',instructions:'PRIVATE'},
  'tour:louxor':{day:'2027-01-04',confirmed:true,needs_review:false,meeting_time:'06:00',meeting_point:'Stale place'},
  departure:{day:'2027-01-09',confirmed:true,needs_review:true,meeting_time:'10:00',meeting_point:'Old place'}
 }};
 const saved=carnetSnapshot(confirmed,{lang:'en',message:'Welcome!'},now);
 assert.deepEqual(Object.keys(saved).sort(),['generated_at','kind','lang','message']);
 const view=carnetView(confirmed,saved,now);
 assert.equal(view.airport,true);assert.deepEqual(view.arrival_meeting,{time:'14:30',point:'Airport exit'});
 assert.deepEqual(view.tours.map(x=>x.id),['orange','louxor']);
 assert.deepEqual(view.tours[0].meeting,{time:'08:15',point:'Hotel reception'});assert.equal(view.tours[1].meeting,null);assert.equal(view.departure_meeting,null);
 assert.doesNotMatch(JSON.stringify(view),/PRIVATE|Stale place|Old place|amount|revision|flight|hotel_room|direct_cost/);
 confirmed.meeting_details['tour:orange'].meeting_time='09:00';assert.equal(carnetView(confirmed,saved,now).tours[0].meeting.time,'09:00');
 confirmed.meeting_details['tour:orange'].confirmed=false;assert.equal(carnetView(confirmed,saved,now).tours[0].meeting,null);
 assert.equal(carnetView({...confirmed,status:'Annulée'},saved,now),null);
 assert.equal(carnetView({...confirmed,status:'Nouvelle'},saved,now),null);
 assert.throws(()=>carnetSnapshot({...confirmed,status:'Nouvelle'},{lang:'fr',message:''},now));
 assert.equal(carnetExpiry('2027-01-09'),'2027-01-10T00:00:00.000Z');
});
test('private carnet page renders confirmed arrival and activity, refreshes the same link, and hides price',async()=>{
 const nodes=new Map();const el=id=>{if(!nodes.has(id))nodes.set(id,{id,hidden:false,textContent:'',dataset:{},innerHTML:''});return nodes.get(id)};
 const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
 const row={...fixture,status:'Confirmée',tours:['arrivee','orange','louxor'],schedule:{arrivee:fixture.arrival,orange:'2027-01-03'},meeting_details:{arrival:{day:fixture.arrival,confirmed:true,needs_review:false,meeting_time:'14:30',meeting_point:'Airport & exit'},'tour:orange':{day:'2027-01-03',confirmed:true,needs_review:false,meeting_time:'08:15',meeting_point:'<script>Lobby</script>'}}};
 const saved=carnetSnapshot(row,{lang:'en',message:''},now);let context,revoked=false;
 const document={documentElement:{},getElementById:el,querySelectorAll:()=>[],createElement:()=>({}),head:{appendChild(s){vm.runInContext(read(s.src.slice(1)),context);s.onload()}}};
 context=vm.createContext({document,window:{print(){}},location:{hash:'#'+'a'.repeat(64)},URLSearchParams,fetch:async()=>revoked?{ok:false,status:404}:{ok:true,json:async()=>({proposal:carnetView(row,saved,now),expires_at:carnetExpiry(row.departure)})}});
 vm.runInContext(read('catalogue.js'),context);vm.runInContext(read('proposal-view.js'),context);await new Promise(r=>setImmediate(r));
 assert.equal(el('quotePanel').hidden,true);assert.equal(el('carnetPanel').hidden,false);assert.match(el('itinerary').innerHTML,/Airport welcome and transfer planned/);assert.match(el('itinerary').innerHTML,/Airport &amp; exit/);assert.match(el('itinerary').innerHTML,/08:15/);assert.doesNotMatch(el('itinerary').innerHTML,/<script>/);assert.match(el('itinerary').innerHTML,/Date to be arranged/);
 row.meeting_details['tour:orange'].meeting_time='09:15';await el('refreshCarnet').onclick();assert.match(el('itinerary').innerHTML,/09:15/);
 await el('lang').onclick();assert.match(el('itinerary').innerHTML,/Rendez-vous confirmé/);
 revoked=true;await el('refreshCarnet').onclick();assert.equal(el('proposal').hidden,true);assert.equal(el('unavailable').hidden,false);
});

test('edge link route preserves proposals, enforces owner generation and never returns operational notes',async()=>{
 const originalFetch=globalThis.fetch,originalDeno=globalThis.Deno;
 let handle,role='owner',stored=null,requestRow={...fixture,arrival:'2099-01-02',departure:'2099-01-09',status:'Confirmée',tours:['orange'],schedule:{orange:'2099-01-03'},meeting_details:{'tour:orange':{day:'2099-01-03',confirmed:true,needs_review:false,meeting_time:'08:15',meeting_point:'Lobby',instructions:'PRIVATE NOTE'}}};
 globalThis.Deno={env:{get:k=>k==='SUPABASE_URL'?'https://example.invalid':k==='SUPABASE_SERVICE_ROLE_KEY'?'test':undefined},serve:fn=>{handle=fn}};
 globalThis.fetch=async (url,options)=>{
  const path=new URL(url).pathname;
  if(path.endsWith('/team_access'))return Response.json([{role}]);
  if(path.endsWith('/travel_requests'))return Response.json([requestRow]);
  if(path.endsWith('/proposal_links')&&options.method==='POST'){stored=JSON.parse(options.body);return Response.json([stored])}
  if(path.endsWith('/proposal_links'))return Response.json(stored?[{...stored,travel_requests:requestRow}]:[]);
  throw Error('Unexpected mocked route');
 };
 try{
  await import('../supabase/functions/passion/index.js');
  const call=(method,body,access=true)=>handle(new Request('https://example.invalid/?resource=proposal',{method,headers:{'Content-Type':'application/json',...(access?{'x-hp-access':'a'.repeat(32)}:{})},body:JSON.stringify(body)}));
  const body={request_id:'00000000-0000-0000-0000-000000000001',lang:'en',message:'Hi',expected_kind:'carnet'};
  let res=await call('PUT',body,false);assert.equal(res.status,401);
  role='field';res=await call('PUT',body);assert.equal(res.status,403);
  role='owner';res=await call('PUT',{...body,expected_kind:'proposal'});assert.equal(res.status,409);
  res=await call('PUT',body);assert.equal(res.status,201);const issued=await res.json();assert.equal(issued.kind,'carnet');assert.ok(proposalToken(issued.token));assert.notEqual(stored.token_hash,issued.token);assert.doesNotMatch(JSON.stringify(stored),/PRIVATE|meeting_details/);
  res=await call('POST',{token:issued.token},false);assert.equal(res.status,200);const output=await res.json();assert.equal(output.proposal.tours[0].meeting.time,'08:15');assert.doesNotMatch(JSON.stringify(output),/PRIVATE|token_hash|request_id/);
  requestRow={...requestRow,status:'Annulée'};res=await call('POST',{token:issued.token},false);assert.equal(res.status,404);
  requestRow={...requestRow,status:'Nouvelle'};res=await call('PUT',{...body,expected_kind:'proposal'});assert.equal(res.status,201);assert.equal((await res.json()).kind,'proposal');
 }finally{globalThis.fetch=originalFetch;if(originalDeno===undefined)delete globalThis.Deno;else globalThis.Deno=originalDeno}
});
