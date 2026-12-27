'use strict';
const $=id=>document.getElementById(id);
const frTours=window.HP_TOURS;
let enTours=null,proposal=null,expiry=null,lang='fr',demo=false;
const copy={
 demo:['Exemple fictif — aucune réservation ni offre réelle.','Fictional example — no real offer or booking.'],
 eyebrow:['VOTRE VOYAGE SUR MESURE','YOUR TAILOR-MADE HOLIDAY'],title:['L’Égypte à votre rythme.','Egypt at your own pace.'],intro:['Voici le séjour que nous avons imaginé pour vous. Nous prendrons le temps de valider chaque détail ensemble.','Here is the holiday we designed for you. We will take the time to confirm every detail together.'],
 stay:['Votre séjour','Your stay'],party:['Voyageurs','Travellers'],style:['Votre préférence','Your preference'],itinerary:['Votre programme proposé','Your proposed itinerary'],flex:['Les jours indiqués sont proposés ; les sorties sans date sont à organiser ensemble.','The dates shown are proposed; trips without dates will be arranged together.'],message:['Un mot de votre équipe','A note from your team'],quote:['PROPOSITION DE TARIF','YOUR PROPOSED PRICE'],total:['Montant total proposé pour votre groupe.','Total proposed price for your group.'],notBooking:['Aucun paiement ni réservation confirmée via ce lien. Nous vérifions les disponibilités et les conditions avec vous.','No payment or booking is confirmed through this link. We will check availability and conditions with you.'],reply:['Pour poser une question ou valider les détails, répondez au message dans lequel vous avez reçu ce lien.','To ask a question or confirm the details, reply to the message in which you received this link.'],print:['Imprimer / Enregistrer en PDF','Print / Save as PDF'],footer:['Florian & Mina · Votre équipe Hurghada Passion','Florian & Mina · Your Hurghada Passion team'],illustrations:['Visuels d’illustration non contractuels.','Illustrative images, not contractual.'],adult:['adulte(s)','adult(s)'],child:['enfant(s)','child(ren)'],tbc:['Jour à convenir','Date to be arranged'],valid:['Lien valable jusqu’au ','Link valid until '],small:['Petit groupe','Small group'],private:['Sortie privée','Private trip'],flexible:['Flexible, conseil souhaité','Flexible, advice welcome']
};
const t=k=>copy[k]?.[lang==='en'?1:0]||k;
const locale=()=>lang==='en'?'en-GB':'fr-FR';
const fmt=d=>new Date(d+'T12:00:00Z').toLocaleDateString(locale(),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function catalogue(){if(enTours)return enTours;await new Promise((ok,fail)=>{const s=document.createElement('script');s.src='/catalogue-en.js';s.onload=ok;s.onerror=fail;document.head.appendChild(s)});enTours=window.HP_TOURS;return enTours}
async function render(){
 document.documentElement.lang=lang;
 $('lang').textContent=lang==='fr'?'EN':'FR';$('homeLink').href=lang==='en'?'/en.html':'/';
 document.querySelectorAll('[data-text]').forEach(x=>x.textContent=t(x.dataset.text));
 document.title=lang==='fr'?'Hurghada Passion — Votre proposition de séjour':'Hurghada Passion — Your holiday proposal';
 const tours=lang==='en'?await catalogue():frTours;
 $('stay').textContent=fmt(proposal.arrival)+' → '+fmt(proposal.departure);
 $('party').textContent=proposal.adults+' '+t('adult')+(proposal.children?' · '+proposal.children+' '+t('child'):'');
 $('style').textContent=t({'Petit groupe':'small','Sortie privée':'private','Peu importe, conseillez-moi':'flexible'}[proposal.style]||'flexible');
 $('amount').textContent=new Intl.NumberFormat(locale(),{style:'currency',currency:'EUR'}).format(proposal.amount);
 $('validity').hidden=demo;$('demoBadge').hidden=!demo;$('validity').textContent=t('valid')+new Date(expiry).toLocaleDateString(locale(),{day:'numeric',month:'long',year:'numeric'});
 $('message').textContent=proposal.message||'';$('messageSection').hidden=!proposal.message;
 $('itinerary').innerHTML=[...proposal.tours].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')).map(item=>{const tour=tours.find(v=>v.id===item.id);if(!tour)return '';return '<article class="proposal-trip"><img src="/assets/travel-'+tour.pic+'.webp" alt=""><div><small>'+esc(item.date?fmt(item.date):t('tbc'))+'</small><h3>'+esc(tour.name)+'</h3><p>'+esc(tour.cat)+' · '+esc(tour.duration)+'</p></div></article>'}).join('');
 $('loading').hidden=true;$('proposal').hidden=false;$('lang').hidden=false;
}
$('lang').onclick=async()=>{lang=lang==='fr'?'en':'fr';try{await render()}catch{}};
$('print').onclick=()=>window.print();
async function start(){try{const params=new URLSearchParams(location.search||'');if(params.get('demo')==='1'){demo=true;lang=params.get('lang')==='en'?'en':'fr';const date=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);proposal={arrival:date(30),departure:date(37),adults:2,children:0,style:'Petit groupe',amount:145,tours:[{id:'orange',date:date(31)},{id:'safari',date:date(33)},{id:'louxor',date:null}],message:''};expiry=new Date().toISOString();await render();return}const token=location.hash.slice(1);if(!/^[a-f0-9]{64}$/.test(token))throw Error();const r=await fetch('/api/proposal',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({token})});if(!r.ok)throw Error();const result=await r.json();proposal=result.proposal;expiry=result.expires_at;lang=proposal.lang==='en'?'en':'fr';await render()}catch{$('loading').hidden=true;$('unavailable').hidden=false}}
start();
