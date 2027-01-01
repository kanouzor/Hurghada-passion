import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const code=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
function makeBrowser(lang){
  const nodes=new Map();
  function el(id){if(!nodes.has(id))nodes.set(id,{id,value:'',hidden:false,open:false,children:[],dataset:{},style:{},classList:{toggle(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return el('dialog-shell')}});return nodes.get(id)}
  el('requestForm').arrival=el('arrival');el('requestForm').departure=el('departure');
  const document={documentElement:{lang},getElementById:el,querySelectorAll:()=>[],addEventListener(){},body:el('body')};
  const context=vm.createContext({document,URLSearchParams,window:{scrollTo(){}},fetch:async()=>({ok:true,json:async()=>({configured:false})}),localStorage:{getItem:()=>null,setItem(){}},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},console});
  const run=f=>vm.runInContext(code(f),context);
  run('i18n.js');run(lang==='en'?'catalogue-en.js':'catalogue.js');
  return {context,run,el,evaluate:src=>vm.runInContext(src,context)};
}
test('English HTML routes, identical canonical IDs, translated preferences and statuses',()=>{
 const fr=makeBrowser('fr'),en=makeBrowser('en');
 assert.equal(en.evaluate('window.HP_TOURS.length'),16);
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
  assert.match(b.el('resultCount').textContent,/^16 /);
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
