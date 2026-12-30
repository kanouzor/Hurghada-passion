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
