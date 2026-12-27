import {test} from 'node:test';
import assert from 'node:assert/strict';
import {topics,platforms,buildDraft} from '../public/marketing-templates.js';
import {validateDraft} from '../supabase/functions/passion/marketing.js';
test('all seven editorial themes support four formats and two languages without pretending to publish',()=>{
 assert.equal(topics.length,7);
 for(const t of topics)for(const platform of Object.keys(platforms))for(const language of ['fr','en']){
  const d=buildDraft(t.id,platform,language);
  assert.equal(d.status,'draft');assert.equal(d.planned_date,null);assert.equal(d.language,language);
  assert.ok(d.caption&&d.visual_brief);assert.ok(d.caption.length<4000);
  assert.ok(!/réservez maintenant|book now|disponible immédiatement/i.test(d.caption));
  assert.equal(validateDraft(d).caption,d.caption);
  if(platform==='facebook')assert.match(d.caption,/réservations non ouvertes|booking not open/);
  if(platform==='story')assert.match(d.caption,/Écran 3|Frame 3/);
 }
});
test('draft validation rejects invalid platform, date and status',()=>{
 const d=buildDraft('relance','facebook','fr');
 assert.throws(()=>validateDraft({...d,status:'scheduled'}));assert.throws(()=>validateDraft({...d,platform:'tiktok'}));assert.throws(()=>validateDraft({...d,planned_date:'2027-02-31'}));assert.throws(()=>validateDraft({...d,title:''}));
 assert.equal(validateDraft({...d,planned_date:'2027-01-03',status:'ready'}).status,'ready');
});
