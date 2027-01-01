/* One-time, same-tab handoff from the local planner. Nothing personal is stored or sent.
   Preferred dates are notes only: they never populate a confirmed schedule. */
(function(root){
 const key='hp-trip-handoff-v1',limit=1200;
 const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
 function normalize(value,allowed,today=''){
  const s=value&&typeof value==='object'?value:{};
  const ids=Array.isArray(s.ids)?[...new Set(s.ids.filter(id=>typeof id==='string'&&allowed.includes(id)))]:[];
  const arrival=validDate(s.arrival)&&(!today||s.arrival>=today)?s.arrival:'';
  const departure=arrival&&validDate(s.departure)&&s.departure>arrival?s.departure:'';
  const schedule={};
  if(arrival&&departure&&s.schedule&&typeof s.schedule==='object'&&!Array.isArray(s.schedule)){
   for(const id of ids){const d=Object.hasOwn(s.schedule,id)?s.schedule[id]:null;if(id!=='conseil'&&validDate(d)&&d>=arrival&&d<departure)schedule[id]=d}
  }
  return {ids,arrival,departure,schedule};
 }
 function save(storage,draft,allowed){
  const plan=normalize(draft,allowed);
  if(!plan.ids.length)return false;
  try{storage.setItem(key,JSON.stringify(plan));return true}catch{return false}
 }
 function consume(storage,allowed,today=''){
  try{
   const raw=storage.getItem(key);storage.removeItem(key);
   if(!raw)return null;const p=normalize(JSON.parse(raw),allowed,today);
   return p.ids.length?p:null;
  }catch{return null}
 }
 function preferenceBlock(plan,tours,lang){
  const p=normalize(plan,tours.map(x=>x.id)),en=lang==='en';
  const rows=tours.filter(t=>Object.hasOwn(p.schedule,t.id)).map(t=>'- '+t.name+' : '+p.schedule[t.id]);
  return rows.length?(en?'Preferred days (to be arranged; NOT confirmed):':'Jours souhaités (à organiser ; NON confirmés) :')+'\n'+rows.join('\n'):'';
 }
 function notes(text,plan,tours,lang){
  const message=(typeof text==='string'?text.trim():'');
  const block=preferenceBlock(plan,tours,lang);
  const result=[block,message].filter(Boolean).join('\n\n');
  if(result.length>limit)throw new RangeError('notes_limit');
  return result;
 }
 function lastDay(departure){return validDate(departure)?new Date(Date.parse(departure+'T00:00:00Z')-86400000).toISOString().slice(0,10):''}
 root.HP_TRIP_HANDOFF=Object.freeze({key,limit,validDate,normalize,save,consume,preferenceBlock,notes,lastDay});
})(typeof window==='undefined'?globalThis:window);
