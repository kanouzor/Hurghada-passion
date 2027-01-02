import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
function makeField(lang){
 const nodes=new Map();
 function el(id){if(!nodes.has(id))nodes.set(id,{id,value:'',hidden:false,children:[],dataset:{},classList:{toggle(){}},addEventListener(){},setAttribute(k,v){this[k]=v},replaceChildren(){this.innerHTML=''},removeAttribute(k){delete this[k]},showModal(){this.open=true},close(){this.open=false},querySelector(){return el('button')}});return nodes.get(id)}
 const document={documentElement:{},getElementById:el,querySelectorAll:()=>[],createElement:()=>({}),head:{appendChild(s){run(s.src.slice(1));s.onload()} }};
 const context=vm.createContext({document,window:{},location:{search:'?lang='+lang},URLSearchParams,localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},fetch:async()=>{throw Error('Network disabled for tests')},console});
 function run(f){vm.runInContext(code(f),context)}
 run('catalogue.js');run('catalogue-en.js');run('field-ar.js');run('field-ops.js');run('field.js');
 return {el,document,context,eval:s=>vm.runInContext(s,context)};
}
test('Field localisation: all strings, canonical trip IDs, persisted language and RTL',async()=>{
 for(const lang of ['en','fr','ar']){
  const b=makeField(lang);await new Promise(r=>setImmediate(r));
  assert.equal(b.document.documentElement.dir,lang==='ar'?'rtl':'ltr');
  assert.equal(b.el('language').value,lang);
  assert.equal(b.eval('tours.length'),19);
  assert.equal(b.eval('tours.map(t=>t.id).join(",")'),'orange,dolphin,safari,louxor,caire,prive,mahmya,giftun,abu,ozirea,speedboat,quad,buggy,montgolfiere,ville,spa,taxi,arrivee,conseil');
  assert.equal(b.eval('Object.keys(copy).filter(k=>!window.HP_FIELD_AR[k]).length'),0);
  b.eval("prices=[{tour_id:'orange',amount:29.5,unit:'person'}];renderPrices()");
  assert.match(b.el('priceList').innerHTML,lang==='ar'?/أورنج باي/:/Orange Bay/);
  assert.match(b.el('priceList').innerHTML,/29.5/);assert.match(b.el('priceList').innerHTML,lang==='ar'?/مساج وسبا/:lang==='en'?/Massage &amp; spa time/:/Massage &amp; moment spa/);
  b.eval("benchmarks=[{tour_id:'orange',benchmark_eur:35,benchmark_unit:'person',benchmark_name:'Hurghada Dream – Orange Bay',benchmark_url:'https://hurghadadream.com/catalogue',benchmark_date:'2026-12-27',supplier_amount:123456,benchmark_note:'PRIVATE NOTE'},{tour_id:'quad',benchmark_eur:20,benchmark_unit:'group',benchmark_url:'javascript:alert(1)'}];renderPrices()");
  assert.match(b.el('priceList').innerHTML,/Hurghada Dream/);
  assert.match(b.el('priceList').innerHTML,/2026-12-27/);
  assert.match(b.el('priceList').innerHTML,lang==='ar'?/سعر المنافس للمقارنة/:lang==='en'?/Competitor reference/:/Repère concurrent/);
  assert.doesNotMatch(b.el('priceList').innerHTML,/123456|PRIVATE NOTE|javascript:/);
  assert.match(b.el('priceList').innerHTML,/value="29.5"/);
  b.eval("tab('agenda')");assert.equal(b.el('agendaPanel').hidden,false);assert.equal(b.el('pricesPanel').hidden,true);
  b.eval("guests=[{id:'one',name:'TEST CONFIRMED',status:'Confirmée',tours:['orange'],schedule:{orange:egyptDate()},arrival:egyptDate(),departure:egyptDate(4),adults:2,children:1,hotel:'Hotel test',hotel_room:'302',phone:'+20100000000'},{id:'two',name:'TEST UNCONFIRMED',status:'Nouvelle',tours:['orange'],schedule:{orange:egyptDate()},arrival:egyptDate(),departure:egyptDate(2),adults:1,children:0},{id:'three',name:'TEST LATE',status:'Confirmée',tours:['orange'],schedule:{orange:egyptDate(10)},arrival:egyptDate(8),departure:egyptDate(12),adults:1,children:0}];renderAgenda()");
  assert.match(b.el('agendaList').innerHTML,/TEST CONFIRMED/);
  assert.match(b.el('agendaList').innerHTML,/302/);
  assert.doesNotMatch(b.el('agendaList').innerHTML,/TEST UNCONFIRMED|TEST LATE/);
  b.eval("renderGuests()");assert.match(b.el('guestList').innerHTML,/tel:\+20100000000/);
 }
});
test('field automatic sync skips price editing and guest dialogs, refreshes agenda while open',async()=>{
 const b=makeField('ar');await new Promise(r=>setImmediate(r));
 let calls=0;
 b.context.fetch=async()=>{calls++;return {ok:true,json:async()=>({role:'field',requests:[]})}};
 b.eval("token='test';role='field';currentTab='prices'");
 await b.eval('syncField()');assert.equal(calls,0);
 b.el('guestDialog').open=true;b.eval("currentTab='agenda'");
 await b.eval('syncField()');assert.equal(calls,0);
 b.el('guestDialog').open=false;b.el('draftDialog').open=true;await b.eval('syncField()');assert.equal(calls,0);b.el('draftDialog').open=false;
 await b.eval('syncField()');assert.equal(calls,1);
 assert.match(b.el('syncStatus').textContent,/آخر تحديث الساعة/);
});

test('field endpoint shares only the public benchmark whitelist after role authentication',()=>{
 const source=readFileSync(new URL('../supabase/functions/passion/index.js',import.meta.url),'utf8');
 const start=source.indexOf("if(resource==='field'&&method==='GET')");
 const route=source.slice(start,source.indexOf("if(resource==='field'&&method==='PATCH')",start));
 assert.ok(source.indexOf("if(!role)return json(401")<start);
 assert.match(route,/excursion_costs\?select=tour_id,benchmark_eur,benchmark_unit,benchmark_name,benchmark_url,benchmark_date&benchmark_eur=not.is.null/);
 assert.doesNotMatch(route,/select=\*|supplier_amount|additional_eur|benchmark_note|direct_cost_eur/);
});

import '../public/field-ops.js';
const ops=globalThis.HP_FIELD_OPS;
const d='2099-01-03',g=(id,change={})=>({id,name:'Guest '+id,status:'Confirmée',tours:['orange'],schedule:{},arrival:'2099-01-03',departure:'2099-01-08',adults:2,children:0,...change});
test('daily operations distinguish arrival dates from actual scheduled airport welcome and avoid duplicate transfer',()=>{
 const list=[g('transfer',{tours:['arrivee','orange'],schedule:{arrivee:d,orange:d}}),g('no-transfer'),g('unplanned',{tours:['arrivee']}),g('unconfirmed',{status:'Nouvelle',tours:['arrivee'],schedule:{arrivee:d}}),g('cancelled',{status:'Annulée'}),g('departing',{arrival:'2099-01-01',departure:d}),g('free',{arrival:'2099-01-01'}),g('outing',{arrival:'2099-01-01',schedule:{orange:d}}),g('advice',{arrival:'2099-01-01',tours:['conseil'],schedule:{conseil:d}}),g('unexpected',{arrival:'2099-01-04',schedule:{orange:d}})];
 const x=ops.plan(list,d,['arrivee','orange','conseil']);
 assert.deepEqual(x.arrivals.map(e=>[e.g.id,e.transfer]),[['no-transfer','none'],['transfer','planned'],['unplanned','verify']]);
 assert.deepEqual(x.trips.map(e=>[e.g.id,e.id]),[['outing','orange'],['transfer','orange']]);
 assert.deepEqual(x.departures.map(e=>e.g.id),['departing']);
 assert.deepEqual(x.staying.map(e=>e.g.id),['advice','free']);
 assert.equal(ops.plan(list,'2099-02-31',['orange']).arrivals.length,0);
 assert.equal(ops.plan(list,'2099-01-04',['arrivee','orange','conseil']).arrivals[0].g.id,'unexpected');
});
test('FR and EN manual messages never imply a transfer without a planned airport service',()=>{
 const arrival={kind:'arrival',g:g('test'),day:d,transfer:'none'};
 assert.match(ops.draft(arrival,'fr',{},'Mina'),/si vous avez besoin d’aide/);
 assert.doesNotMatch(ops.draft(arrival,'en',{},'Mina'),/airport welcome are planned/);
 assert.match(ops.draft({...arrival,transfer:'planned'},'en',{},'Mina'),/flight number and landing time/);
 const sortie=ops.draft({kind:'trip',g:g('test'),day:d,id:'orange'},'fr',{orange:'Orange Bay'},'Florian');
 assert.match(sortie,/Florian/);assert.match(sortie,/Orange Bay/);assert.match(sortie,/point de rendez-vous/);
 assert.match(ops.draft({kind:'departure',g:g('test'),day:d},'fr',{}),/Si vous avez besoin/);
 assert.equal(ops.canWhatsApp('+20100000000'),true);assert.equal(ops.canWhatsApp('01000000000'),false);
});
test('daily dashboard renders FR, EN and Arabic, opens editable unsent WhatsApp drafts, and omits unconfirmed records',async()=>{
 for(const lang of ['fr','en','ar']){
  const b=makeField(lang);await new Promise(r=>setImmediate(r));
  b.eval("role='field';guests=[{id:'one',name:'TEST & ARRIVAL',status:'Confirmée',tours:['arrivee'],schedule:{arrivee:egyptDate()},arrival:egyptDate(),departure:egyptDate(3),adults:2,children:0,phone:'+20100000000',hotel:'Example',hotel_room:'302'},{id:'two',name:'NO CONFIRMATION',status:'Nouvelle',tours:['orange'],schedule:{orange:egyptDate()},arrival:egyptDate(),departure:egyptDate(3),adults:2,children:0}];renderDay()");
  assert.match(b.el('dayList').innerHTML,/TEST &amp; ARRIVAL/);
  assert.match(b.el('dayList').innerHTML,/302/);assert.match(b.el('dayList').innerHTML,/tel:\+20100000000/);
  assert.doesNotMatch(b.el('dayList').innerHTML,/NO CONFIRMATION/);
  b.eval("openDraft(dayEvents[0]);setDraftLanguage('fr')");
  assert.match(b.el('draftText').value,/numéro de vol/);assert.match(b.el('draftText').value,/Mina/);
  assert.match(b.el('openDraftWA').href,/^https:\/\/wa\.me\/20100000000\?text=/);
  b.el('draftText').value='Salut !';b.eval("setDraftLanguage('en');setDraftLanguage('fr')");
  assert.equal(b.el('draftText').value,'Salut !');b.eval('clearDraft()');assert.equal(b.el('draftText').value,'');
  b.eval("dayOffset=1;renderDay()");assert.match(b.el('dayList').innerHTML,lang==='ar'?/مفيش رحلة متسجلة/:lang==='en'?/No activity scheduled/:/Aucune sortie datée/);
 }
});

import {validateMeeting} from '../supabase/functions/passion/meeting-validation.js';
test('appointment validation allows only private operational fields and valid confirmed meetings',()=>{
 const valid={id:'00000000-0000-0000-0000-000000000001',event:'arrival',day:d,revision:0,meeting_time:'09:45',meeting_point:' Hotel lobby ',flight_number:'TEST123',flight_time:'08:15',instructions:'Private note',confirmed:true,unexpected:'do not persist'};
 const result=validateMeeting(valid);
 assert.equal(result.p_details.meeting_point,'Hotel lobby');
 assert.equal(result.p_details.unexpected,undefined);
 for(const bad of [{meeting_time:'24:00'},{day:'2099-02-31'},{event:'tour:conseil'},{revision:'0'},{meeting_point:' '},{event:'tour:orange'},{confirmed:'true'}])assert.throws(()=>validateMeeting({...valid,...bad}),/invalid_meeting/);
 assert.equal(validateMeeting({...valid,event:'tour:orange',flight_number:'',flight_time:''}).p_event,'tour:orange');
});
test('appointments are attached to current confirmed events and only public meeting facts enter manual messages',()=>{
 const guest=g('test',{tours:['arrivee','orange'],schedule:{arrivee:d,orange:'2099-01-04'},meeting_details:{arrival:{day:d,revision:1,meeting_time:'09:45',meeting_point:'Hotel lobby',confirmed:true,instructions:'PRIVATE',flight_number:'TEST123'}}});
 let events=ops.guestEvents(guest,['arrivee','orange']);assert.deepEqual(events.map(ops.eventKey),['arrival','tour:orange','departure']);
 assert.match(ops.draft(events[0],'en',{}),/09:45 — Hotel lobby/);
 assert.doesNotMatch(ops.draft(events[0],'en',{}),/PRIVATE|TEST123/);
 guest.meeting_details.arrival.needs_review=true;
 assert.equal(ops.currentMeeting(events[0]),null);
 assert.doesNotMatch(ops.draft(events[0],'fr',{}),/09:45|Hotel lobby/);
 guest.meeting_details.arrival.needs_review=false;guest.meeting_details.arrival.day='2099-01-02';
 assert.equal(ops.currentMeeting(events[0]),null);
 assert.deepEqual(ops.guestEvents({...guest,status:'Annulée'},['arrivee','orange']),[]);
});
test('meeting modal handles future appointments and stale confirmation in all field languages',async()=>{
 for(const lang of ['fr','en','ar']){
  const b=makeField(lang);await new Promise(r=>setImmediate(r));
  const form=b.el('meetingForm');form.elements=Object.fromEntries(['meeting_time','meeting_point','flight_number','flight_time','instructions','confirmed'].map(k=>[k,{value:'',checked:false}]));form.reset=()=>{};
  b.eval("guests=[{id:'one',name:'TEST',status:'Confirmée',tours:['orange'],schedule:{orange:egyptDate(2)},arrival:egyptDate(),departure:egyptDate(3),adults:2,children:0,meeting_details:{arrival:{day:egyptDate(),revision:1,meeting_time:'09:45',meeting_point:'Lobby',flight_number:'TEST123',confirmed:true}}}];openMeeting(guests[0],'arrival')");
  assert.equal(form.elements.meeting_time.value,'09:45');assert.equal(form.elements.confirmed.checked,true);
  b.eval("guests[0].meeting_details.arrival.needs_review=true;fillMeeting()");
  assert.equal(form.elements.confirmed.checked,false);
  assert.ok(b.el('meetingAlert').textContent);
  b.el('meetingEvent').value='tour:orange';b.eval('fillMeeting()');
  assert.equal(form.elements.flight_number.value,'');
  assert.equal(b.el('flightFields').hidden,true);
  b.eval('clearMeeting()');assert.equal(b.el('meetingDialog').open,false);
 }
});
test('meeting database RPC is private and uses row locking with optimistic revisions',()=>{
 const sql=readFileSync(new URL('../db/meeting-details.sql',import.meta.url),'utf8');
 assert.match(sql,/security invoker set search_path=''/);
 assert.match(sql,/for update/);
 assert.match(sql,/revoke all on function public.hp_save_meeting.*from public,anon,authenticated,service_role/);
 assert.match(sql,/grant execute on function public.hp_save_meeting.*to service_role/);
 assert.match(sql,/needs_review',true/);
});

import {validateSupplier,supplierFields} from '../supabase/functions/passion/supplier-validation.js';
test('the field supplier quote accepts currency/unit/amount only, rejects stale updates and resets exchange rate on currency changes',()=>{
 const current={tour_id:'orange',supplier_amount:null,supplier_currency:'EUR',cost_unit:'person',updated_at:'2027-01-02T10:00:00+00:00'};
 const request={tour_id:'orange',supplier_amount:500,supplier_currency:'EGP',cost_unit:'person',updated_at:current.updated_at,additional_eur:123,benchmark_eur:99,fx_units_per_eur:12};
 const result=validateSupplier(request,current);
 assert.equal(result.supplier_amount,500);assert.equal(result.fx_units_per_eur,null);assert.equal(result.additional_eur,undefined);assert.equal(result.benchmark_eur,undefined);
 assert.equal(validateSupplier(request,{...current,supplier_currency:'EGP'}).fx_units_per_eur,undefined);
 assert.equal(validateSupplier({...request,supplier_currency:'EUR'},current).fx_units_per_eur,1);
 for(const bad of [{supplier_amount:-1},{supplier_amount:"500"},{supplier_currency:"XYZ"},{cost_unit:"unknown"}])assert.throws(()=>validateSupplier({...request,...bad},current),/invalid_supplier/);
 assert.throws(()=>validateSupplier({...request,updated_at:'stale'},current),/supplier_conflict/);
 assert.equal(supplierFields,'tour_id,supplier_amount,supplier_currency,cost_unit,updated_at');
});
test('field price cards show a separate private supplier cost beside the public selling price in all three languages',async()=>{
 for(const lang of ['fr','en','ar']){
  const b=makeField(lang);await new Promise(r=>setImmediate(r));
  b.eval("prices=[{tour_id:'orange',amount:26,unit:'person'}];supplierCosts=[{tour_id:'orange',supplier_amount:1000,supplier_currency:'EGP',cost_unit:'person',updated_at:'2027-01-02T10:00:00Z'}];renderPrices()");
  assert.match(b.el('priceList').innerHTML,/data-price="orange"/);assert.match(b.el('priceList').innerHTML,/data-cost="orange"/);assert.match(b.el('priceList').innerHTML,/value="1000"/);assert.match(b.el('priceList').innerHTML,/value="EGP" selected/);
  assert.match(b.el('priceList').innerHTML,lang==='en'?/Supplier cost · private/:lang==='fr'?/Coût prestataire · privé/:/تكلفة مقدم الخدمة · خاصة/);
  assert.match(b.el('priceList').innerHTML,/offers.html\?lang=.*&tour=orange/);
 }
});
