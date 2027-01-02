/* Daily operations derived from confirmed requests. No mutations or dispatch. */
(function(root){
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
 function plan(guests,day,allowed){
  const output={arrivals:[],trips:[],departures:[],staying:[]};
  if(!validDate(day))return output;
  for(const g of guests){
   if(g.status!=='Confirmée'||!validDate(g.arrival)||!validDate(g.departure)||g.arrival>=g.departure||day<g.arrival||day>g.departure)continue;
   const ids=Array.isArray(g.tours)?g.tours.filter(id=>allowed.includes(id)):[];
   const scheduled=ids.filter(id=>id!=='conseil'&&Object.hasOwn(g.schedule||{},id)&&g.schedule[id]===day);
   if(g.arrival===day){
    const transfer=ids.includes('arrivee')?(scheduled.includes('arrivee')?'planned':'verify'):'none';
    output.arrivals.push({kind:'arrival',g,day,transfer});
   }
   for(const id of new Set(scheduled))if(!(id==='arrivee'&&g.arrival===day))output.trips.push({kind:'trip',g,day,id});
   if(g.departure===day)output.departures.push({kind:'departure',g,day});
   if(g.arrival<day&&g.departure>day&&!scheduled.length)output.staying.push({kind:'stay',g,day});
  }
  for(const rows of Object.values(output))rows.sort((a,b)=>String(a.g.name||'').localeCompare(String(b.g.name||''))||String(a.id||'').localeCompare(String(b.id||'')));
  return output;
 }
 function eventKey(event){return event.kind==='trip'?'tour:'+event.id:['arrival','departure'].includes(event.kind)?event.kind:null}
 function guestEvents(g,allowed){
  if(g.status!=='Confirmée'||!validDate(g.arrival)||!validDate(g.departure)||g.arrival>=g.departure)return [];
  const dates=[...new Set([g.arrival,g.departure,...Object.values(g.schedule||{}).filter(validDate)])];
  return dates.sort().flatMap(day=>{const p=plan([g],day,allowed);return [...p.arrivals,...p.trips,...p.departures]});
 }
 function meeting(event){
  const key=eventKey(event);return key&&event.g.meeting_details?.[key]||null;
 }
 function currentMeeting(event){
  const m=meeting(event);return m&&m.day===event.day&&!m.needs_review?m:null;
 }
 function draft(event,lang,names,sender='Mina'){
  const en=lang==='en',name=String(event.g.name||'').trim().split(/\s+/)[0],hello=en?'Hello'+(name?' '+name:'')+'! This is '+sender+' from Hurghada Passion.':'Bonjour'+(name?' '+name:'')+' ! C’est '+sender+' de Hurghada Passion.';
  const date=new Date(event.day+'T12:00:00Z').toLocaleDateString(en?'en-GB':'fr-FR',{day:'numeric',month:'long',timeZone:'UTC'});
  let body;
  if(event.kind==='arrival'){
   if(event.transfer==='planned')body=en?'Your arrival and airport welcome are planned for '+date+'. Could you confirm your flight number and landing time so we can arrange the meeting point together?':'Votre arrivée et votre accueil à l’aéroport sont prévus le '+date+'. Pouvez-vous me confirmer le numéro de vol et l’heure d’arrivée pour qu’on convienne ensemble du point de rendez-vous ?';
   else body=en?'Your holiday is due to start on '+date+'. Let us know if you need help with your arrival or transport to the hotel. We’ll confirm arrangements together.':'Votre séjour commence le '+date+'. Dites-moi si vous avez besoin d’aide pour votre arrivée ou votre trajet jusqu’à l’hôtel. On confirmera les détails ensemble.';
  }else if(event.kind==='trip'){
   const activity=names?.[event.id]|| (en?'your activity':'votre activité');
   body=en?'A quick reminder: '+activity+' is scheduled for '+date+'. Let’s confirm the meeting time and place together if we haven’t already. I’m here if you have any questions!':'Petit rappel : '+activity+' est prévu le '+date+'. Si ce n’est pas encore fait, on confirme ensemble l’heure et le point de rendez-vous. Je reste à votre disposition !';
  }else if(event.kind==='departure')body=en?'Your stay ends on '+date+'. I hope you’ve enjoyed Hurghada! If you need help arranging your journey to the airport, please let me know.':'Votre séjour se termine le '+date+'. J’espère que vous avez bien profité de Hurghada ! Si vous avez besoin d’aide pour organiser votre trajet vers l’aéroport, dites-le-moi.';
  else body=en?'Just checking in: I hope you’re enjoying your stay! Even on a day without an excursion, we’re here if you need a local tip, help or transport.':'Un petit message pour prendre de vos nouvelles : j’espère que vous profitez bien de vos vacances ! Même sans excursion ce jour-là, on est là si vous avez besoin d’un conseil, d’aide ou d’un trajet.';
  const m=currentMeeting(event);
  if(m?.confirmed&&m.meeting_time&&m.meeting_point)body+=(en?' Confirmed meeting: ':' Rendez-vous confirmé : ')+m.meeting_time+' — '+m.meeting_point+(en?' (Egypt local time).':' (heure locale en Égypte).');
  return hello+' '+body;
 }
 const canWhatsApp=phone=>/^\+\d{7,15}$/.test(phone);
 root.HP_FIELD_OPS=Object.freeze({plan,draft,canWhatsApp,eventKey,guestEvents,meeting,currentMeeting});
})(typeof window==='undefined'?globalThis:window);
