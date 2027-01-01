import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
function makeBrowser(lang){
  const nodes=new Map();
  function el(id){if(!nodes.has(id))nodes.set(id,{id,value:'',hidden:false,open:false,children:[],dataset:{},style:{},classList:{toggle(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return el('dialog-shell')}});return nodes.get(id)}
  el('requestForm').arrival=el('arrival');el('requestForm').departure=el('departure');el('requestForm').notes=el('notes');
  const session=new Map();const document={documentElement:{lang},getElementById:el,querySelectorAll:()=>[],addEventListener(){},body:el('body')};
  const context=vm.createContext({document,URLSearchParams,window:{scrollTo(){}},fetch:async()=>({ok:true,json:async()=>({configured:false})}),localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},console});
  const run=f=>vm.runInContext(code(f),context);
  run('i18n.js');run(lang==='en'?'catalogue-en.js':'catalogue.js');run('excursion-details.js');run('trip-handoff.js');
  return {context,run,el,evaluate:src=>vm.runInContext(src,context)};
}
test('English HTML routes, identical canonical IDs, translated preferences and statuses',()=>{
 const fr=makeBrowser('fr'),en=makeBrowser('en');
 assert.equal(en.evaluate('window.HP_TOURS.length'),19);
 assert.equal(en.evaluate('JSON.stringify(window.HP_TOURS.map(t=>[t.id,t.pic]))'),fr.evaluate('JSON.stringify(window.HP_TOURS.map(t=>[t.id,t.pic]))'));
 assert.match(code('en.html'),/lang="en"/);assert.match(code('desk-en.html'),/lang="en"/);
 assert.match(code('en.html'),/<option value="Petit groupe">Small group<\/option>/);
 assert.match(code('desk-en.html'),/<option value="Confirmée">Confirmed<\/option>/);
 assert.match(code('desk-en.html'),/href="\/en.html"/);
 assert.match(code('index.html'),/href="\/en.html"/);
 assert.match(code('desk.html'),/href="\/desk-en.html"/);
});
test('shared booking script renders and filters French and English catalogues',()=>{
 for(const lang of ['fr','en']){
  const b=makeBrowser(lang);b.run('site.js');
  assert.match(b.el('resultCount').textContent,/^19 /);
  assert.match(b.el('cards').innerHTML,/Orange Bay/);
  b.evaluate("toggle('orange')");
  assert.equal(b.el('navCount').textContent,1);
  assert.match(b.el('cards').innerHTML,lang==='en'?/✓ Added/:/✓ Ajouté/);
  b.evaluate("filter=tours.find(t=>t.id==='safari').cat;renderCards()");
  assert.match(b.el('resultCount').textContent,/^3 /);
  assert.equal(b.evaluate('tr("Confirmée")'),lang==='en'?'Confirmed':'Confirmée');
 }
});
test('shared Desk script renders translated sample requests and calendar without altering status values',async()=>{
 for(const lang of ['fr','en']){
  const b=makeBrowser(lang);b.run('desk.js');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(b.evaluate('data.length'),3);
  assert.equal(b.evaluate('data[1].status'),'Confirmée');
  assert.match(b.el('metrics').innerHTML,lang==='en'?/New requests/:/Nouvelles demandes/);
  assert.match(b.el('priority').innerHTML,lang==='en'?/Proposal sent/:/Proposition envoyée/);
  assert.match(b.el('calendarGrid').innerHTML,lang==='en'?/Mon/:/Lun/);
  b.evaluate("changePage('requests')");
  assert.equal(b.el('pageTitle').textContent,lang==='en'?'Requests':'Demandes');
 }
});
test('Desk alert tracks newly arrived requests once, excludes initial/manual records and keeps data on errors', async()=>{
 const b=makeBrowser('fr');b.run('desk.js');await new Promise(r=>setImmediate(r));
 b.evaluate("live=true;authenticated=true;token='test';const first=seed();acceptSnapshot(first,true)");
 assert.equal(b.evaluate('unseen.size'),0);
 assert.equal(b.el('newAlert').hidden,true);
 b.evaluate("const arriving={...first[0],id:'new-remote'};acceptSnapshot([...first,arriving])");
 assert.equal(b.evaluate('unseen.size'),1);
 assert.match(b.el('newAlert').textContent,/1 nouvelle demande arrivée/);
 b.evaluate("acceptSnapshot([...first,arriving])");
 assert.equal(b.evaluate('unseen.size'),1);
 b.evaluate("known.add('new-manual');acceptSnapshot([...first,arriving,{...arriving,id:'new-manual'}])");
 assert.equal(b.evaluate('unseen.size'),1);
 b.evaluate("displaySync(true)");
 assert.match(b.el('syncStatus').textContent,/Connexion interrompue/);
 assert.equal(b.evaluate('data.length'),5);
 b.el('newAlert').onclick();
 assert.equal(b.evaluate('unseen.size'),0);
 assert.equal(b.el('statusFilter').value,'Nouvelle');
 assert.equal(b.el('newAlert').hidden,true);
});

test('guide deep links focus a known tour/category without selecting it or opening a booking',()=>{
 for(const lang of ['fr','en']){
  const b=makeBrowser(lang);b.run('site.js');
  assert.equal(b.evaluate("applyCatalogueEntry('?interest=desert')"),true);assert.match(b.el('resultCount').textContent,/^3 /);
  assert.equal(b.evaluate("applyCatalogueEntry('?tour=orange')"),true);assert.equal(b.el('tourDetail').open,true);assert.match(b.el('detailTitle').textContent,/Orange Bay/);
  assert.match(b.el('detailContent').innerHTML,lang==='en'?/orange-bay-or-mahmya/:/orange-bay-ou-mahmya/);
  assert.equal(b.evaluate('selected.size'),0);assert.equal(b.el('trip').open,false);
  assert.equal(b.evaluate("applyCatalogueEntry('?tour=unknown&interest=__proto__')"),false);
 }
});

test('every excursion has a complete bilingual programme, inclusions, options and practical advice',()=>{
 for(const lang of ['fr','en']){
  const b=makeBrowser(lang);b.run('site.js');
  const ids=JSON.parse(b.evaluate('JSON.stringify(tours.map(t=>t.id))'));
  assert.equal(ids.length,19);
  for(const id of ids){
   const d=JSON.parse(b.evaluate('JSON.stringify(window.HP_EXCURSION_DETAILS['+JSON.stringify(id)+']['+JSON.stringify(lang)+'])'));
   assert.ok(d.intro.length>100,id);assert.ok(d.steps.length>=3,id);
   assert.ok(d.steps.every(s=>s.length===2&&s[0].length>2&&s[1].length>20),id);
   assert.ok(d.included.length>=3&&d.options.length>=2&&d.practical.length>45,id);
   b.evaluate('openDetail('+JSON.stringify(id)+')');
   const html=b.el('detailContent').innerHTML;
   assert.match(html,lang==='fr'?/Déroulement/:/Your day, step by step/);
   assert.match(html,lang==='fr'?/Ce qui est inclus/:/What’s included/);
   assert.match(html,lang==='fr'?/Options/:/Optional extras/);
   assert.match(html,/detail-practical/);
   assert.match(html,/data-detail-add=/);
   assert.doesNotMatch(html,/hurghadadream|Hurghada Dream/i);
   b.el('tourDetail').close();
  }
  assert.equal(b.evaluate('selected.size'),0);
 }
 assert.match(code('index.html'),/excursion-details\.js.*site\.js/);
 assert.match(code('en.html'),/excursion-details\.js.*site\.js/);
});

test('local contact, city experiences and guide languages are visible across both locales',()=>{
 for(const lang of ['fr','en']){
  const b=makeBrowser(lang);b.run('site.js');
  const html=code(lang==='fr'?'index.html':'en.html');
  assert.match(html,/id="sur-place"/);assert.match(html,/data-interest="local"/);
  assert.match(html,/Mina/);assert.match(html,/SIM/);
  assert.match(html,lang==='fr'?/Florian reste joignable en français, à distance/:/Florian remains reachable remotely in French/);
  assert.match(html,lang==='fr'?/avocat de formation/:/trained as a lawyer/);
  assert.match(html,lang==='fr'?/anglais couramment/:/fluent English/);
  assert.match(html,lang==='fr'?/même sans excursion/i:/without an excursion/i);
  assert.equal(b.evaluate("applyCatalogueEntry('?interest=local')"),true);
  assert.match(b.el('resultCount').textContent,/^3 /);
  for(const id of ['ville','spa','taxi']){
   assert.match(b.el('cards').innerHTML,new RegExp('data-detail="'+id+'"'));
   assert.match(html,new RegExp('data-open-tour="'+id+'"'));
  }
  b.evaluate("openDetail('arrivee')");
  assert.match(b.el('detailContent').innerHTML,/SIM/);
  assert.match(b.el('detailContent').innerHTML,lang==='fr'?/épicerie/:/grocery/);
  b.el('tourDetail').close();
  b.evaluate("openDetail('louxor')");
  assert.match(b.el('detailContent').innerHTML,lang==='fr'?/Mina organise et rémunère le guide francophone/:/Mina arranges the French-speaking cultural guide/);
  b.el('tourDetail').close();
  b.evaluate("openDetail('orange')");
  assert.match(b.el('detailContent').innerHTML,lang==='fr'?/généralement anglophone/:/generally English-speaking/);
  assert.equal(b.evaluate('selected.size'),0);
 }
 assert.match(code('trip.html'),/id="localContactLink"/);
 for(const i of [6,7,8,9]){
  const pic=readFileSync(new URL('../public/assets/travel-'+i+'.webp',import.meta.url));
  assert.equal(pic.subarray(8,12).toString(),'WEBP');
 }
});


test('planner handoff opens the existing request at step two, preloads stay and preference notes, and drops removed/out-of-range dates',()=>{
 for(const lang of ['fr','en']){
  const b=makeBrowser(lang);b.run('site.js');
  const prepared=b.evaluate("window.HP_TRIP_HANDOFF.save(sessionStorage,{ids:['orange','safari'],arrival:'2099-01-01',departure:'2099-01-08',schedule:{orange:'2099-01-02',safari:'2099-01-07'}},tours.map(t=>t.id))");assert.equal(prepared,true);
  assert.equal(b.evaluate("applyPlannerHandoff('?plan=1')"),true);
  assert.equal(b.evaluate('step'),1);assert.equal(b.el('trip').open,true);assert.equal(b.el('arrival').value,'2099-01-01');assert.equal(b.el('departure').value,'2099-01-08');
  assert.match(b.el('preferredDayList').innerHTML,/data-preferred-day="orange" value="2099-01-02"/);
  assert.match(b.evaluate('requestNotes()'),lang==='en'?/NOT confirmed/:/NON confirmés/);
  assert.equal(b.evaluate("window.HP_TRIP_HANDOFF.consume(sessionStorage,allowedTourIds)"),null);
  b.evaluate("toggle('orange');renderPreferredDays()");
  assert.doesNotMatch(b.el('preferredDayList').innerHTML,/orange/);
  b.evaluate("form.departure.value='2099-01-06';renderPreferredDays()");
  assert.equal(b.evaluate('JSON.stringify(preferredDays)'),'{}');
  b.el('notes').value='Just the two of us';
  assert.equal(b.evaluate('requestNotes()'),'Just the two of us');
 }
});
