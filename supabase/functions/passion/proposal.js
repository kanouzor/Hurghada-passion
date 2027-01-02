const ids=new Set(['orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','ville','spa','taxi','arrivee','conseil']);
export const proposalToken=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
export const createToken=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
export async function hashToken(token){return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)))}
export function snapshot(row,body,now=new Date()){
 if(!row||['Annulée','Terminée'].includes(row.status))throw Error('Dossier indisponible pour une proposition.');
 const amount=Number(row.amount);
 if(row.amount===null||row.amount===undefined||!Number.isFinite(amount)||amount<=0)throw Error('Renseigne et enregistre le montant proposé avant de générer le lien.');
 const lang=body.lang==='en'?'en':'fr';
 if(typeof body.message!=='string'||body.message.length>1200)throw Error('Message client invalide.');
 if(row.departure<now.toISOString().slice(0,10))throw Error('Les dates du séjour sont passées.');
 const tours=Array.isArray(row.tours)?row.tours.filter(id=>ids.has(id)).map(id=>({id,date:typeof row.schedule?.[id]==='string'?row.schedule[id]:null})):[];
 if(!tours.length)throw Error('Aucune activité dans le dossier.');
 // Explicit whitelist: never include identity, contact, hotel, room, internal notes, costs or request IDs.
 return {lang,arrival:row.arrival,departure:row.departure,adults:row.adults,children:row.children,style:row.style,amount,tours,message:body.message.trim(),generated_at:now.toISOString()};
}
export const expiryDate=now=>new Date(now.getTime()+14*86400000).toISOString();

// A confirmed stay reuses the same private-link slot as a proposal. No new table,
// no customer account, and no copy of private operational notes in the payload.
const validDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
export function carnetSnapshot(row,body,now=new Date()){
 if(!row||row.status!=='Confirmée'||!validDay(row.arrival)||!validDay(row.departure)||row.arrival>=row.departure||row.departure<now.toISOString().slice(0,10))throw Error('Le carnet nécessite un séjour confirmé et non terminé.');
 if(typeof body.message!=='string'||body.message.length>1200)throw Error('Message client invalide.');
 return {kind:'carnet',lang:body.lang==='en'?'en':'fr',message:body.message.trim(),generated_at:now.toISOString()};
}
// Valid through the departure day in Egypt; 00:00 UTC next day is conservative
// for departure-day use. Existing proposals continue to expire after 14 days.
export const carnetExpiry=departure=>new Date(Date.parse(departure+'T00:00:00Z')+86400000).toISOString();
export function carnetView(row,saved,now=new Date()){
 if(saved?.kind!=='carnet')return null;
 let base;try{base=carnetSnapshot(row,saved,now)}catch{return null}
 const meet=(key,day)=>{
  const m=row.meeting_details?.[key];
  if(!day||m?.day!==day||m.confirmed!==true||m.needs_review!==false||typeof m.meeting_time!=='string'||!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(m.meeting_time)||typeof m.meeting_point!=='string'||!m.meeting_point.trim())return null;
  return {time:m.meeting_time,point:m.meeting_point.slice(0,180)};
 };
 const activityIds=[...new Set(Array.isArray(row.tours)?row.tours.filter(id=>ids.has(id)&&id!=='conseil'):[])];
 const dateFor=id=>{const d=row.schedule?.[id];return validDay(d)&&d>=row.arrival&&d<=row.departure?d:null};
 const airport=activityIds.includes('arrivee')&&dateFor('arrivee')===row.arrival;
 const tours=activityIds.filter(id=>!(id==='arrivee'&&airport)).map(id=>({id,date:dateFor(id),meeting:meet('tour:'+id,dateFor(id))}));
 return {kind:'carnet',lang:base.lang,message:base.message,arrival:row.arrival,departure:row.departure,adults:row.adults,children:row.children,style:row.style,airport,arrival_meeting:meet('arrival',row.arrival),departure_meeting:meet('departure',row.departure),tours};
}
