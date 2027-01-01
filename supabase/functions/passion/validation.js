const allowed=new Set(['orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','ville','spa','taxi','arrivee','conseil']);
const statuses=['Nouvelle','Proposition envoyée','Confirmée','Terminée','Annulée'];
const styles=['Petit groupe','Sortie privée','Peu importe, conseillez-moi'];
const text=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
const date=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function validate(input,staff=false){
 if(!input||typeof input!=='object')throw new Error('Données invalides.');
 const {arrival,departure,adults,children}=input;
 const name=text(input.name,120),email=text(input.email,200);
 const phone=text(input.phone,40);
 if(!staff && (!phone || phone.replace(/\D/g,'').length<6))throw Error('Téléphone requis.');
 if(name.length<2||(!staff&&!email)||email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Nom ou adresse e-mail invalide.');
 if(!date(arrival)||!date(departure)||arrival>=departure)throw Error('Dates de séjour invalides.');
 if(!staff&&arrival<new Date().toISOString().slice(0,10))throw Error('Date d’arrivée passée.');
 if(!Number.isInteger(adults)||adults<1||adults>40||!Number.isInteger(children)||children<0||children>30)throw Error('Nombre de voyageurs invalide.');
 if(!Array.isArray(input.tours)||!input.tours.length||input.tours.length>allowed.size||input.tours.some(x=>!allowed.has(x)))throw Error('Activités invalides.');
 if(!styles.includes(input.style))throw Error('Préférence invalide.');
 if(!staff&&input.consent!==true)throw Error('Consentement requis.');
 const tours=[...new Set(input.tours)],schedule={};
 const result={name,email,phone,hotel:text(input.hotel,160),hotel_room:text(input.hotel_room,30),arrival,departure,adults,children,style:input.style,notes:text(input.notes,1200),tours};
 if(!staff)return {...result,consent:true,status:'Nouvelle'};
 if(!statuses.includes(input.status))throw Error('Statut invalide.');
 for(const [id,d] of Object.entries(input.schedule||{})){if(!tours.includes(id)||!date(d)||d<arrival||d>departure)throw Error('Date d’activité invalide.');schedule[id]=d}
 const amount=input.amount;if(amount!==null&&(!Number.isFinite(amount)||amount<0||amount>1000000))throw Error('Montant invalide.');
 const direct=input.direct_cost_eur;
 if(direct!==undefined&&direct!==null&&(typeof direct!=='number'||!Number.isFinite(direct)||direct<0||direct>1000000||Math.abs(Math.round(direct*100)-direct*100)>1e-5))throw Error('Coût direct invalide.');
 return {...result,schedule,status:input.status,amount,owner:text(input.owner,100),...(direct===undefined?{}:{direct_cost_eur:direct})};
}
