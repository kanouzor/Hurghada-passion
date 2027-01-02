import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const root=new URL('../public/',import.meta.url);
const read=name=>readFileSync(new URL(name,root),'utf8');

test('both public homepages expose the same destinations and the correct language blog',()=>{
 for(const [name,blog] of [['index.html','/guides/index.html'],['en.html','/guides/en.html']]){
  const html=read(name),nav=html.match(/<details class="section-menu"[^>]*>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(nav);
  const links=[...nav.matchAll(/<a href="([^"]+)"/g)].map(x=>x[1]);
  assert.deepEqual(links,['#experiences','#sur-place','#airport','#local-services','#sejour',blog,'#approche','#faq','#passion-trip']);
  for(const href of links){
   if(href.startsWith('#')) assert.match(html,new RegExp('id="'+href.slice(1)+'" tabindex="-1"'));
   else assert.ok(existsSync(new URL(href.slice(1),root)));
  }
  assert.match(nav,/aria-controls="sectionLinks"/);
  assert.match(nav,/data-interest="all"/);
  assert.match(html,/<script src="\/site-nav.js"><\/script>/);
  assert.match(html,/id="openCart"/);
 }
});

test('section menu closes without blocking native navigation and restores focus on Escape',()=>{
 const docEvents={},windowEvents={},linkEvents={};
 let summaryFocus=0,sectionFocus=0,prevented=0;
 const summary={focus(){summaryFocus++}};
 const inside={};
 const menu={open:true,contains:t=>t===inside,querySelector:()=>summary};
 const links={addEventListener:(k,fn)=>linkEvents[k]=fn};
 const section={focus(opts){assert.deepEqual({...opts},{preventScroll:true});sectionFocus++}};
 const document={getElementById:id=>({sectionMenu:menu,sectionLinks:links,experiences:section})[id],
   addEventListener:(k,fn)=>docEvents[k]=fn};
 vm.runInNewContext(read('site-nav.js'),{document,window:{addEventListener:(k,fn)=>windowEvents[k]=fn}});
 docEvents.click({target:inside});assert.equal(menu.open,true);
 docEvents.click({target:{}});assert.equal(menu.open,false);
 menu.open=true;docEvents.focusin({target:inside});assert.equal(menu.open,true);
 docEvents.focusin({target:{}});assert.equal(menu.open,false);
 menu.open=true;docEvents.keydown({key:'Escape',preventDefault(){prevented++}});
 assert.equal(menu.open,false);assert.equal(summaryFocus,1);assert.equal(prevented,1);
 menu.open=true;
 const target={closest:()=>({getAttribute:()=> '#experiences'})};
 linkEvents.click({target,ctrlKey:true});assert.equal(menu.open,true);
 linkEvents.click({target});assert.equal(menu.open,false);assert.equal(sectionFocus,1);
 menu.open=true;linkEvents.click({target:{closest:()=>({getAttribute:()=>'/guides/index.html'})}});
 assert.equal(menu.open,false);assert.equal(sectionFocus,1);
 menu.open=true;windowEvents.pagehide();assert.equal(menu.open,false);
});
