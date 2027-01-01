const ids=new Set(['orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','ville','spa','taxi','arrivee']);
const units=new Set(['person','group']);
function string(v,max){if(typeof v!=='string'||v.trim().length>max)throw Error('invalid_text');return v.trim()}
export function identify(body){
 if(!body||typeof body!=='object'||!ids.has(body.tour_id)||!Number.isInteger(body.revision)||body.revision<0||body.revision>=2147483647)throw Error('invalid_reference');
 return body.tour_id;
}
const normalizeAmount=v=>v===null||v===undefined?null:Number(v);
export function offerState(check,price){
 if(check.availability==='unavailable')return 'unavailable';
 if(check.availability!=='available'||!check.verified_at||!check.schedule_info||!check.inclusions||!check.conditions)return 'pending';
 if(!check.price_confirmed||!price||!units.has(price.unit)||check.checked_unit!==price.unit||normalizeAmount(check.checked_amount)!==normalizeAmount(price.amount))return 'needs_price';
 if(check.review_note)return 'changes';
 return check.approved_at?'approved':'ready';
}
export function validateOffer(body,price,role,now=new Date().toISOString()){
 identify(body);if(!['field','owner'].includes(role))throw Error('forbidden');
 if(!['pending','available','unavailable'].includes(body.availability))throw Error('invalid_availability');
 const schedule_info=string(body.schedule_info,500),inclusions=string(body.inclusions,1000),conditions=string(body.conditions,800);
 const price_confirmed=body.price_confirmed===true&&body.availability==='available';
 if(body.availability==='available'&&(!schedule_info||!inclusions||!conditions||!price_confirmed))throw Error('incomplete_offer');
 if(body.availability==='unavailable'&&!conditions)throw Error('unavailable_reason');
 if(price_confirmed&&(!price||!units.has(price.unit)||!Object.hasOwn(body,'seen_amount')||body.seen_unit!==price.unit||normalizeAmount(body.seen_amount)!==normalizeAmount(price.amount)))throw Error('price_changed');
 return {availability:body.availability,schedule_info,inclusions,conditions,
  price_confirmed,checked_amount:price_confirmed?price.amount:null,checked_unit:price_confirmed?price.unit:null,
  verified_at:body.availability==='pending'?null:now,verified_by:body.availability==='pending'?null:role,
  approved_at:null,review_note:'',updated_at:now,revision:body.revision+1};
}
export function validateReview(body,check,price,role,now=new Date().toISOString()){
 identify(body);if(role!=='owner')throw Error('forbidden');if(!check||check.revision!==body.revision)throw Error('conflict');
 if(body.action==='approve'){
  if(!['ready','approved'].includes(offerState(check,price)))throw Error('not_ready');
  return {approved_at:now,review_note:'',updated_at:now,revision:body.revision+1};
 }
 if(body.action==='changes'){
  const note=string(body.note,600);if(!note)throw Error('review_note');
  return {approved_at:null,review_note:note,updated_at:now,revision:body.revision+1};
 }
 throw Error('invalid_action');
}
