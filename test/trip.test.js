import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeDraft,mergeSelection,demoTrip,daysBetween,validDate,checklistIds} from '../public/trip-model.js';
const ids=['orange','safari','louxor'];
test('Passion Trip validates and stores only non-sensitive preparation choices',()=>{
 const draft=normalizeDraft({ids:['orange','orange','safari','oops'],arrival:'2027-01-02',departure:'2027-01-09',schedule:{orange:'2027-01-05',safari:'2027-02-01',oops:'2027-01-06'},checked:['documents','documents','unknown'],phone:'private',email:'private',hotel_room:'private'},ids);
 assert.deepEqual(draft,{ids:['orange','safari'],arrival:'2027-01-02',departure:'2027-01-09',schedule:{orange:'2027-01-05'},checked:['documents']});
 assert.equal(daysBetween(draft.arrival,draft.departure),7);
 assert.equal(validDate('2027-02-30'),false);
 assert.equal(daysBetween('2027-01-10','2027-01-09'),0);
 assert.deepEqual(mergeSelection(draft,['louxor','orange','unknown'],ids).ids,ids);
 assert.deepEqual(normalizeDraft({...draft,departure:'2027-01-03'},ids).schedule,{});
});
test('fictional programme is clearly distinct and has no customer data or real booking',()=>{
 const sample=demoTrip(new Date('2026-12-30T12:00:00Z'));assert.equal(daysBetween(sample.arrival,sample.departure),7);
 assert.deepEqual(sample.ids,ids);assert.equal(checklistIds.length,6);
 assert.ok(Object.values(sample.schedule).every(x=>x>=sample.arrival&&x<sample.departure));
 const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
 const html=read('trip.html'),js=read('trip.js');
 assert.match(html,/noindex,nofollow/);
 assert.doesNotMatch(js,/fetch\(|\/api\/|hotel_room|booking_id|type=['"]email/);
 assert.match(js,/Fictional example, with no confirmed booking/);
 assert.match(js,/Nothing is sent to the team/);
 for(const page of ['index.html','en.html']){
  const source=read(page);assert.match(source,/hero-mosaic/);assert.match(source,/compareDialog/);assert.match(source,/trip\.html/);assert.match(source,/data-set="orange,safari,louxor"/);
 }
});

import '../public/trip-handoff.js';
import {validate} from '../lib/validation.js';
const handoff=globalThis.HP_TRIP_HANDOFF;

const sampleTours=[{id:'orange',name:'Orange Bay'},{id:'safari',name:'Sunset safari'},{id:'conseil',name:'Advice'}];
const makeStorage=()=>{const map=new Map();return {getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}};
test('planner handoff is one-use, non-sensitive, validates dates and never includes checklist or contact',()=>{
 const storage=makeStorage(),allowed=sampleTours.map(t=>t.id);
 const p={ids:['orange','safari','orange','unknown','conseil'],arrival:'2099-01-03',departure:'2099-01-10',schedule:{orange:'2099-01-04',safari:'2099-01-10',conseil:'2099-01-05',unknown:'2099-01-06'},checked:['documents'],phone:'PRIVATE',hotel:'PRIVATE',email:'PRIVATE'};
 assert.equal(handoff.save(storage,p,allowed),true);
 assert.doesNotMatch(storage.getItem(handoff.key),/PRIVATE|checked|phone|hotel|email/);
 assert.deepEqual(handoff.consume(storage,allowed,'2099-01-01'),{ids:['orange','safari','conseil'],arrival:'2099-01-03',departure:'2099-01-10',schedule:{orange:'2099-01-04'}});
 assert.equal(handoff.consume(storage,allowed),null);
 assert.equal(handoff.save(storage,{ids:[]},allowed),false);
 assert.equal(handoff.save(null,p,allowed),false);
 assert.equal(handoff.lastDay('2099-01-10'),'2099-01-09');
 assert.deepEqual(handoff.normalize(p,allowed,'2099-01-05'),{ids:['orange','safari','conseil'],arrival:'',departure:'',schedule:{}});
});
test('preferred days belong only to request notes, are clearly unconfirmed, preserve free text and reject overflow',()=>{
 const p={ids:['orange','safari'],arrival:'2099-01-03',departure:'2099-01-10',schedule:{orange:'2099-01-04',safari:'2099-01-06'}};
 const note=handoff.notes('We like small groups.',p,sampleTours,'en');
 assert.match(note,/NOT confirmed/);assert.match(note,/Orange Bay : 2099-01-04/);assert.match(note,/Sunset safari : 2099-01-06/);assert.match(note,/We like small groups/);
 assert.match(handoff.notes('',p,sampleTours,'fr'),/NON confirmés/);
 assert.throws(()=>handoff.notes('x'.repeat(1200),p,sampleTours,'en'),/notes_limit/);
 assert.equal(handoff.notes('Flexible', {...p,schedule:{}},sampleTours,'fr'),'Flexible');
 const backend=validate({name:'Test guest',email:'test@example.invalid',phone:'+33000000000',arrival:p.arrival,departure:p.departure,adults:2,children:0,style:'Petit groupe',tours:p.ids,notes:note,consent:true,schedule:p.schedule});
 assert.equal(backend.notes,note);assert.equal(backend.status,'Nouvelle');assert.equal(Object.hasOwn(backend,'schedule'),false);
});
test('both site languages load the handoff script and present optional preference fields',()=>{
 const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
 for(const page of ['index.html','en.html']){
  const html=read(page);assert.match(html,/id="preferredDays"/);assert.match(html,/id="preferredDayList"/);
  assert.match(html,/trip-handoff\.js"><\/script><script src="\/site\.js/);
 }
 assert.match(read('trip.html'),/id="tripHandoff" hidden/);assert.match(read('trip.js'),/if\(mode!=='own'\|\|!own\.ids\.length\)return/);
});
