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
