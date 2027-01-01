import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
function makeField(lang){
 const nodes=new Map();
 function el(id){if(!nodes.has(id))nodes.set(id,{id,value:'',hidden:false,children:[],dataset:{},classList:{toggle(){}},addEventListener(){},setAttribute(k,v){this[k]=v},replaceChildren(){this.innerHTML=''},querySelector(){return el('button')}});return nodes.get(id)}
 const document={documentElement:{},getElementById:el,querySelectorAll:()=>[],createElement:()=>({}),head:{appendChild(s){run(s.src.slice(1));s.onload()} }};
 const context=vm.createContext({document,window:{},location:{search:'?lang='+lang},URLSearchParams,localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},fetch:async()=>{throw Error('Network disabled for tests')},console});
 function run(f){vm.runInContext(code(f),context)}
 run('catalogue-en.js');run('field-ar.js');run('field.js');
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
 b.el('guestDialog').open=false;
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
