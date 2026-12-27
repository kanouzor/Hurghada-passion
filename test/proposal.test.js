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
