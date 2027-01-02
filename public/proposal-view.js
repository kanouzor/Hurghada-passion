'use strict';
const $=id=>document.getElementById(id);
const frTours=window.HP_TOURS;
let enTours=null,proposal=null,expiry=null,lang='fr',demo=false,token='',refreshing=false;
const copy={
 demo:['Exemple fictif — aucune réservation ni offre réelle.','Fictional example — no real offer or booking.'],
 eyebrow:['VOTRE VOYAGE SUR MESURE','YOUR TAILOR-MADE HOLIDAY'],title:['L’Égypte à votre rythme.','Egypt at your own pace.'],intro:['Voici le séjour que nous avons imaginé pour vous. Nous prendrons le temps de valider chaque détail ensemble.','Here is the holiday we designed for you. We will take the time to confirm every detail together.'],
 stay:['Votre séjour','Your stay'],party:['Voyageurs','Travellers'],style:['Votre préférence','Your preference'],itinerary:['Votre programme proposé','Your proposed itinerary'],flex:['Les jours indiqués sont proposés ; les sorties sans date sont à organiser ensemble.','The dates shown are proposed; trips without dates will be arranged together.'],message:['Un mot de votre équipe','A note from your team'],quote:['PROPOSITION DE TARIF','YOUR PROPOSED PRICE'],total:['Montant total proposé pour votre groupe.','Total proposed price for your group.'],notBooking:['Aucun paiement ni réservation confirmée via ce lien. Nous vérifions les disponibilités et les conditions avec vous.','No payment or booking is confirmed through this link. We will check availability and conditions with you.'],reply:['Pour poser une question ou valider les détails, répondez au message dans lequel vous avez reçu ce lien.','To ask a question or confirm the details, reply to the message in which you received this link.'],print:['Imprimer / Enregistrer en PDF','Print / Save as PDF'],footer:['Florian & Mina · Votre équipe Hurghada Passion','Florian & Mina · Your Hurghada Passion team'],illustrations:['Visuels d’illustration non contractuels.','Illustrative images, not contractual.'],adult:['adulte(s)','adult(s)'],child:['enfant(s)','child(ren)'],tbc:['Jour à convenir','Date to be arranged'],valid:['Lien valable jusqu’au ','Link valid until '],small:['Petit groupe','Small group'],private:['Sortie privée','Private trip'],flexible:['Flexible, conseil souhaité','Flexible, advice welcome']
};
Object.assign(copy,{
 carnetDemo:['Exemple fictif — carnet de démonstration, aucun séjour réel.','Fictional example — sample travel plan, no real holiday.'],
 carnetEyebrow:['VOTRE CARNET DE SÉJOUR','YOUR HOLIDAY PLAN'],carnetTitle:['Profitez, on s’occupe du reste !','Enjoy your holiday. We’ll take care of the details.'],
 carnetIntro:['Retrouvez vos sorties et vos rendez-vous en un seul endroit. Les informations confirmées par notre équipe apparaissent ici.','Find your activities and meeting points in one place. Details confirmed by our team appear here.'],
 carnetItinerary:['Votre programme','Your itinerary'],carnetFlex:['Toutes les heures sont indiquées à l’heure locale en Égypte. Les rendez-vous à confirmer seront précisés avec vous.','All times are local to Egypt. We’ll arrange any outstanding meeting details with you.'],
 arrival:['Votre arrivée','Your arrival'],airport:['Accueil et transfert aéroport prévus','Airport welcome and transfer planned'],departure:['Fin de séjour','End of your stay'],
 arrivalHelp:['Nous restons disponibles si vous avez besoin d’aide.','We’re here if you need help.'],meetingPending:['Rendez-vous à confirmer','Meeting to be confirmed'],meetingOK:['Rendez-vous confirmé','Confirmed meeting'],point:['Lieu','Meeting point'],team:['ON EST LÀ POUR VOUS','WE’RE HERE FOR YOU'],
 helpHeading:['Un petit souci ?','Need anything?'],helpText:['Florian vous répond en français à distance. Mina ou une personne de confiance vous accompagne sur place en anglais et avec un peu de français, même les jours sans excursion.','Florian is available remotely in French. Mina or someone we trust supports you locally in fluent English and some French, even on days without an excursion.'],
 contactMethod:['Répondez simplement à la conversation dans laquelle vous avez reçu ce lien. Nous vous aiderons à trouver une solution.','Simply reply to the conversation in which you received this link. We’ll help you find a solution.'],
 refresh:['Actualiser le programme','Refresh itinerary'],refreshed:['Programme actualisé.','Itinerary refreshed.'],refreshError:['Actualisation impossible. Vérifiez votre connexion et réessayez.','Could not refresh. Check your connection and try again.']
});
const t=k=>copy[k]?.[lang==='en'?1:0]||k;
const locale=()=>lang==='en'?'en-GB':'fr-FR';
const fmt=d=>new Date(d+'T12:00:00Z').toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function catalogue(){if(enTours)return enTours;await new Promise((ok,fail)=>{const s=document.createElement('script');s.src='/catalogue-en.js';s.onload=ok;s.onerror=fail;document.head.appendChild(s)});enTours=window.HP_TOURS;return enTours}
function renderCarnet(tours){
 const meeting=(m,pending=true)=>m?'<div class="carnet-meeting"><span>'+esc(t('meetingOK'))+'</span><strong>'+esc(m.time)+'</strong><p>'+esc(t('point'))+' : '+esc(m.point)+'</p></div>':pending?'<p class="carnet-pending">'+esc(t('meetingPending'))+'</p>':'';
 const edge=(label,day,m,subtitle,pending=false)=>'<article class="carnet-edge"><div><small>'+esc(fmt(day))+'</small><h3>'+esc(label)+'</h3><p>'+esc(subtitle)+'</p>'+meeting(m,pending)+'</div></article>';
 const entries=[{edge:'arrival',date:proposal.arrival},...proposal.tours,{edge:'departure',date:proposal.departure}].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||((a.edge==='arrival'?-1:a.edge==='departure'?1:0)-(b.edge==='arrival'?-1:b.edge==='departure'?1:0)));
 $('itinerary').innerHTML=entries.map(item=>{
  if(item.edge==='arrival')return edge(t('arrival'),item.date,proposal.arrival_meeting,proposal.airport?t('airport'):t('arrivalHelp'),proposal.airport===true);
  if(item.edge==='departure')return edge(t('departure'),item.date,proposal.departure_meeting,t('arrivalHelp'));
  const tour=tours.find(v=>v.id===item.id);if(!tour)return '';
  return '<article class="proposal-trip carnet-trip"><img src="/assets/travel-'+tour.pic+'.webp" alt=""><div><small>'+esc(item.date?fmt(item.date):t('tbc'))+'</small><h3>'+esc(tour.name)+'</h3>'+meeting(item.meeting,!!item.date)+'</div></article>';
 }).join('');
}
async function render(){
 document.documentElement.lang=lang;
 $('lang').textContent=lang==='fr'?'EN':'FR';$('homeLink').href=lang==='en'?'/en.html':'/';
 document.querySelectorAll('[data-text]').forEach(x=>x.textContent=t(x.dataset.text));
 const isCarnet=proposal.kind==='carnet';
 document.title=(lang==='fr'?'Hurghada Passion — ':'Hurghada Passion — ')+(isCarnet?t('carnetTitle'):lang==='fr'?'Votre proposition de séjour':'Your holiday proposal');
 $('quotePanel').hidden=isCarnet;$('carnetPanel').hidden=!isCarnet;
 if(document.body?.classList)document.body.classList.toggle('is-carnet',isCarnet);
 const tours=lang==='en'?await catalogue():frTours;
 $('stay').textContent=fmt(proposal.arrival)+' → '+fmt(proposal.departure);
 $('party').textContent=proposal.adults+' '+t('adult')+(proposal.children?' · '+proposal.children+' '+t('child'):'');
 $('style').textContent=t({'Petit groupe':'small','Sortie privée':'private','Peu importe, conseillez-moi':'flexible'}[proposal.style]||'flexible');
 $('amount').textContent=isCarnet?'':new Intl.NumberFormat(locale(),{style:'currency',currency:'EUR'}).format(proposal.amount);
 $('validity').hidden=demo;$('demoBadge').hidden=!demo;$('validity').textContent=t('valid')+new Date(expiry).toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric'});
 $('message').textContent=proposal.message||'';$('messageSection').hidden=!proposal.message;
 if(isCarnet){
  $('pageHeading').textContent=t('carnetTitle');$('pageEyebrow').textContent=t('carnetEyebrow');$('pageIntro').textContent=t('carnetIntro');$('itineraryHeading').textContent=t('carnetItinerary');$('itineraryHelp').textContent=t('carnetFlex');$('carnetValidity').hidden=demo;$('carnetValidity').textContent=t('valid')+fmt(proposal.departure);$('refreshCarnet').hidden=demo;$('demoBadge').textContent=t('carnetDemo');renderCarnet(tours);
 }else $('itinerary').innerHTML=[...proposal.tours].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).map(item=>{const tour=tours.find(v=>v.id===item.id);if(!tour)return '';return '<article class="proposal-trip"><img src="/assets/travel-'+tour.pic+'.webp" alt=""><div><small>'+esc(item.date?fmt(item.date):t('tbc'))+'</small><h3>'+esc(tour.name)+'</h3><p>'+esc(tour.cat)+' · '+esc(tour.duration)+'</p></div></article>'}).join('');
 $('loading').hidden=true;$('proposal').hidden=false;$('lang').hidden=false;
}
$('lang').onclick=async()=>{lang=lang==='fr'?'en':'fr';try{await render()}catch{}};
$('print').onclick=()=>window.print();
async function readLink(){
 const r=await fetch('/api/proposal',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({token})});
 if(!r.ok){const e=Error('link');e.expired=r.status===404;throw e}
 const result=await r.json();if(!result.proposal)throw Error();proposal=result.proposal;expiry=result.expires_at;
}
function showUnavailable(){$('proposal').hidden=true;$('lang').hidden=true;$('loading').hidden=true;$('unavailable').hidden=false}
$('refreshCarnet').onclick=async()=>{if(demo||refreshing)return;refreshing=true;$('refreshCarnet').disabled=true;$('carnetStatus').textContent='';try{await readLink();await render();$('carnetStatus').textContent=t('refreshed')}catch(e){if(e.expired)showUnavailable();else $('carnetStatus').textContent=t('refreshError')}finally{refreshing=false;$('refreshCarnet').disabled=false}};
async function start(){try{
 const params=new URLSearchParams(location.search||'');if(params.get('demo')==='1'){
  demo=true;lang=params.get('lang')==='en'?'en':'fr';const date=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
  proposal={arrival:date(30),departure:date(37),adults:2,children:0,style:'Petit groupe',amount:145,tours:[{id:'orange',date:date(31)},{id:'safari',date:date(33)},{id:'louxor',date:null}],message:''};
  if(params.get('kind')==='carnet')proposal={...proposal,kind:'carnet',airport:true,arrival_meeting:{time:'14:30',point:lang==='en'?'Airport exit — example':'Sortie du terminal — exemple'},tours:proposal.tours.map((x,i)=>({...x,meeting:i===0?{time:'08:15',point:lang==='en'?'Hotel reception — example':'Réception de l’hôtel — exemple'}:null}))};
  expiry=new Date().toISOString();await render();return;
 }
 token=location.hash.slice(1);if(!/^[a-f0-9]{64}$/.test(token))throw Error();await readLink();lang=proposal.lang==='en'?'en':'fr';await render()
 }catch{showUnavailable()}}
start();
