'use strict';
const tours=window.HP_TOURS,$=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let selected=new Set();try{const saved=JSON.parse(sessionStorage.getItem('hp-trip-selection')||'[]');if(Array.isArray(saved))selected=new Set(saved.filter(id=>tours.some(t=>t.id===id)))}catch{}
const rememberSelection=()=>{try{sessionStorage.setItem('hp-trip-selection',JSON.stringify([...selected]))}catch{}};
let filter=tr('Toutes'),step=0,live=false,lastRequest=null;
const compareIds=new Set();let detailId=null;
let priceRows=[];const formatMoney=n=>new Intl.NumberFormat(locale,{style:'currency',currency:'EUR',maximumFractionDigits:2}).format(Number(n));
function priceLabel(id){const p=priceRows.find(r=>r.tour_id===id);return p&&p.amount!==null?tr('Dès ')+formatMoney(p.amount)+tr(p.unit==='group'?' / groupe':' / pers.'):tr('Sur demande')}
async function refreshPrices(){try{const r=await fetch('/api/prices',{cache:'no-store'});if(r.ok){const j=await r.json();if(Array.isArray(j.prices)){priceRows=j.prices;renderCards();if(trip.open&&step===2)renderSummary();if($('tourDetail').open)renderDetail();if($('compareDialog').open)renderComparison()}}}catch{}}
const categories=[tr('Toutes'),...new Set(tours.map(t=>t.cat))];
const today=new Date().toLocaleDateString('sv-SE');
const form=$('requestForm'),trip=$('trip'),handoff=window.HP_TRIP_HANDOFF;
const tripLang=locale==='en-GB'?'en':'fr',allowedTourIds=tours.map(t=>t.id);
let preferredDays={};
function planState(){return handoff.normalize({ids:[...selected],arrival:form.arrival.value,departure:form.departure.value,schedule:preferredDays},allowedTourIds,today)}
function preferredDateText(s){return new Date(s+'T12:00:00Z').toLocaleDateString(locale,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}
function requestNotes(){return handoff.notes(form.notes?.value||'',planState(),tours,tripLang)}
function renderPreferredDays(){
 const p=planState(),before=Object.keys(preferredDays).length;preferredDays=p.schedule;
 const choices=tours.filter(t=>selected.has(t.id)&&t.id!=='conseil');
 const ready=!!(p.arrival&&p.departure);$('preferredDays').hidden=!choices.length;
 $('preferredDayList').innerHTML=ready?choices.map(t=>'<label class="preferred-row"><span>'+esc(t.name)+'</span><input type="date" data-preferred-day="'+esc(t.id)+'" value="'+esc(p.schedule[t.id]||'')+'" min="'+esc(p.arrival)+'" max="'+esc(handoff.lastDay(p.departure))+'"></label>').join(''):'<p class="muted">'+tr('Renseignez vos dates de séjour pour choisir un jour.')+'</p>';
 const block=handoff.preferenceBlock(p,tours,tripLang);
 $('preferredInfo').textContent=before>Object.keys(p.schedule).length?tr('Les jours hors séjour ont été retirés.'):block?tr('Vos jours souhaités seront transmis comme préférences, pas comme dates confirmées.'):'';
}
function applyPlannerHandoff(search){
 if(new URLSearchParams(search||'').get('plan')!=='1')return false;
 let p=null;try{p=handoff.consume(sessionStorage,allowedTourIds,today)}catch{}
 if(p){selected=new Set(p.ids);preferredDays=p.schedule;form.arrival.value=p.arrival;form.departure.min=p.arrival||today;form.departure.value=p.departure;refresh()}
 openTrip();
 if(p){goto(1);$('preferredDays').open=Object.keys(preferredDays).length>0;}
 // Remove the marker; reloading cannot reopen a consumed handoff.
 if(typeof history!=='undefined'&&typeof location!=='undefined'){
  const url=new URL(location.href);url.searchParams.delete('plan');history.replaceState(null,'',url.pathname+url.search+url.hash)
 }
 return !!p
}
form.arrival.min=today;form.departure.min=today;
form.arrival.addEventListener('change',()=>{form.departure.min=form.arrival.value||today;if(form.departure.value<=form.arrival.value)form.departure.value='';renderPreferredDays()});
form.departure.addEventListener('change',renderPreferredDays);
$('preferredDayList').addEventListener('change',e=>{const id=e.target.dataset.preferredDay;if(!id||!selected.has(id)||id==='conseil')return;if(e.target.value)preferredDays[id]=e.target.value;else delete preferredDays[id];renderPreferredDays()});
fetch('/api/requests',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(x=>{live=x?.configured===true&&x.accepting_requests===true;updateMode()}).catch(updateMode);
function updateMode(){ $('bookingState').textContent=live?tr('Sans paiement. Sans engagement. Nous confirmons les disponibilités ensemble.'):tr('Aperçu de démonstration : utilisez uniquement des données fictives. Aucun envoi de demande.');$('modeNote').textContent=live?tr('Aucun paiement ni engagement. Votre demande sera transmise à notre équipe.'):tr('Aperçu de démonstration : votre demande ne sera pas envoyée. Vous pourrez télécharger votre récapitulatif.');$('submitRequest').textContent=live?tr('Recevoir ma proposition'):tr('Tester ma demande');}
updateMode();
function renderFilters(){$('filters').innerHTML=categories.map(c=>'<button class="filter '+(c===filter?'active':'')+'" data-filter="'+esc(c)+'" aria-pressed="'+(c===filter)+'">'+esc(c)+'</button>').join('')}
function renderCards(){let q=$('search').value.trim().toLocaleLowerCase(locale);let found=tours.filter(t=>(filter===tr('Toutes')||t.cat===filter)&&[t.name,t.desc,t.cat].join(' ').toLowerCase().includes(q));$('resultCount').textContent=found.length+' '+tr(found.length===1?'expérience':'expériences');$('cards').innerHTML=found.length?found.map(t=>'<article class="tour"><div class="card-photo"><img loading="lazy" src="/assets/travel-'+t.pic+'.webp" alt="'+tr('Visuel illustratif : ')+esc(t.cat)+'"><span class="tag">'+esc(t.tag)+'</span></div><div class="tour-content"><div class="tour-meta">'+esc(t.cat)+' · '+esc(t.duration)+'</div><h3>'+esc(t.name)+'</h3><p>'+esc(t.desc)+'</p><div class="tour-bottom"><span>'+esc(priceLabel(t.id))+'</span><button class="add '+(selected.has(t.id)?'selected':'')+'" data-add="'+t.id+'" aria-pressed="'+selected.has(t.id)+'">'+(selected.has(t.id)?tr('✓ Ajouté'):tr('+ Ajouter'))+'</button></div><div class="tour-actions"><button type="button" data-detail="'+t.id+'">'+tr('Découvrir →')+'</button><button type="button" class="compare-toggle" data-compare="'+t.id+'" aria-pressed="'+compareIds.has(t.id)+'">'+tr(compareIds.has(t.id)?'✓ Comparé':'Comparer')+'</button></div></div></article>').join(''):'<p class="empty">'+tr('Aucune excursion trouvée. Essayez un autre mot-clé.')+'</p>'}
function refresh(){rememberSelection();renderFilters();renderCards();renderCompareBar();$('navCount').textContent=selected.size;$('cartNum').textContent=selected.size;$('mobileCart').hidden=!selected.size;document.body.classList.toggle('has-cart',!!selected.size);if(trip.open)renderPicker();if($('tourDetail').open)renderDetail();if($('compareDialog').open)renderComparison()}
function toggle(id){if(!tours.some(t=>t.id===id))return;if(selected.has(id)){selected.delete(id);delete preferredDays[id]}else selected.add(id);refresh()}
function renderPicker(){$('chosen').textContent=selected.size?selected.size+tr(' sélectionnée(s) : ')+tours.filter(t=>selected.has(t.id)).map(t=>t.name).join(' · '):tr('Aucune expérience sélectionnée');$('picker').innerHTML=tours.map(t=>'<button type="button" class="'+(selected.has(t.id)?'selected':'')+'" aria-pressed="'+selected.has(t.id)+'" data-pick="'+t.id+'">'+(selected.has(t.id)?'✓ ':'+ ')+esc(t.name)+'</button>').join('')}
function renderSummary(){const f=new FormData(form),chosen=tours.filter(t=>selected.has(t.id)),p=planState();$('requestSummary').innerHTML='<strong>'+tr('Votre sélection')+'</strong><ul class="summary-tours">'+chosen.map(t=>'<li><span>'+esc(t.name)+(p.schedule[t.id]?'<small class="summary-preferred">'+esc(tr('Jour souhaité : ')+preferredDateText(p.schedule[t.id]))+'</small>':'')+'</span><b>'+esc(priceLabel(t.id))+'</b></li>').join('')+'</ul><div class="summary-stay"><span>'+esc(f.get('arrival'))+' → '+esc(f.get('departure'))+'</span><span>'+esc(f.get('adults'))+tr(' adultes, ')+esc(f.get('children'))+tr(' enfant(s)')+'</span></div>'+(Object.keys(p.schedule).length?'<small>'+tr('Les jours souhaités restent à organiser avec nous.')+'</small>':'')+'<small>'+tr('Tarifs de départ indicatifs : le prix total sera confirmé avec vous.')+'</small>'}
function goto(n){step=n;document.querySelectorAll('.stage').forEach(x=>x.hidden=Number(x.dataset.stage)!==n);[...$('progress').children].forEach((x,i)=>x.classList.toggle('active',i===n));$('error').textContent='';if(n===1)renderPreferredDays();if(n===2)renderSummary();trip.querySelector('.dialog-shell').scrollTop=0;}
function openTrip(){form.hidden=false;$('success').hidden=true;$('progress').hidden=false;goto(0);if(!trip.open)trip.showModal();renderPicker();updateMode()}
function checkStage(){if(step===0&&!selected.size){$('error').textContent=tr('Choisissez une expérience ou « Aidez-moi à choisir ».');return false}if(step===1){const curr=document.querySelector('[data-stage="1"]');for(const i of curr.querySelectorAll('input,select,textarea'))if(!i.reportValidity())return false;if(form.departure.value<=form.arrival.value){$('error').textContent=tr('Le départ doit être après l’arrivée.');return false}try{requestNotes()}catch{$('error').textContent=tr('Vos notes et jours souhaités dépassent la limite de 1 200 caractères. Raccourcissez vos notes.');return false}}return true}
$('filters').addEventListener('click',e=>{let b=e.target.closest('[data-filter]');if(b){filter=b.dataset.filter;refresh()}});$('cards').addEventListener('click',e=>{let a=e.target.closest('[data-add]'),d=e.target.closest('[data-detail]'),c=e.target.closest('[data-compare]');if(a)toggle(a.dataset.add);else if(d)openDetail(d.dataset.detail);else if(c)toggleCompare(c.dataset.compare)});$('picker').addEventListener('click',e=>{let b=e.target.closest('[data-pick]');if(b)toggle(b.dataset.pick)});$('search').addEventListener('input',renderCards);

const interests={sea:'orange',desert:'safari',culture:'louxor',private:'speedboat',local:'ville'};
document.querySelectorAll('[data-interest]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;if(a.dataset.interest==='all'){filter=tr('Toutes');$('search').value='';refresh();return}const t=tours.find(x=>x.id===interests[a.dataset.interest]);if(t){filter=t.cat;$('search').value='';refresh()}}));
document.querySelectorAll('[data-open-tour]').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();openDetail(a.dataset.openTour)}));
document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{for(const id of b.dataset.set.split(',')){if(tours.some(x=>x.id===id))selected.add(id)}refresh();openTrip()});
// Links from travel guides may open a known excursion or filter a category; never add a booking choice.
function applyCatalogueEntry(search){
 const p=new URLSearchParams(search||''),id=p.get('tour'),interest=p.get('interest');
 const direct=tours.find(t=>t.id===id),category=Object.hasOwn(interests,interest)?tours.find(t=>t.id===interests[interest]):null;
 const target=direct||category;if(!target)return false;
 filter=target.cat;$('search').value='';refresh();if(direct&&!$('tourDetail').open)openDetail(direct.id);return true;
}
function renderCompareBar(){
 const n=compareIds.size;
 $('compareBar').hidden=n===0;$('compareCount').textContent=n+' '+tr(n===1?'excursion à comparer':'excursions à comparer')+' / 3';
 $('openCompare').disabled=n<2;
}
function toggleCompare(id){
 if(!tours.some(t=>t.id===id))return;
 $('compareMessage').textContent='';
 if(compareIds.has(id))compareIds.delete(id);
 else if(compareIds.size<3)compareIds.add(id);
 else{$('compareMessage').textContent=tr('Comparez au maximum trois excursions. Retirez-en une avant d’en ajouter une autre.');return}
 refresh();
}
const guideForTour={
 orange:['orange-bay-ou-mahmya','orange-bay-or-mahmya'],mahmya:['orange-bay-ou-mahmya','orange-bay-or-mahmya'],giftun:['snorkeling','snorkelling-en'],dolphin:['snorkeling','snorkelling-en'],abu:['snorkeling','snorkelling-en'],ozirea:['orange-bay-ou-mahmya','orange-bay-or-mahmya'],
 safari:['safari-desert-hurghada','hurghada-desert-safari'],quad:['safari-desert-hurghada','hurghada-desert-safari'],buggy:['safari-desert-hurghada','hurghada-desert-safari'],louxor:['louxor-ou-le-caire','luxor-or-cairo'],caire:['louxor-ou-le-caire','luxor-or-cairo'],montgolfiere:['louxor-ou-le-caire','luxor-or-cairo'],prive:['excursion-petit-groupe-ou-privee','small-group-or-private-excursion'],speedboat:['excursion-petit-groupe-ou-privee','small-group-or-private-excursion'],conseil:['hurghada-en-famille','hurghada-family-excursions'],arrivee:['une-semaine','one-week-en'],ville:['une-semaine','one-week-en'],spa:['une-semaine','one-week-en'],taxi:['une-semaine','one-week-en']
};
function readGuideLink(id){
 const pair=guideForTour[id];if(!pair)return '';
 const en=locale==='en-GB';return '<a class="detail-guide-link" href="/guides/'+pair[en?1:0]+'.html">'+(en?'Read our related guide →':'Lire notre guide pour bien choisir →')+'</a>';
}
function renderProgram(d,en){
 if(!d)return '';
 const label=(fr,english)=>en?english:fr;
 const list=(items,cls)=>'<ul class="detail-list '+cls+'">'+items.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>';
 return '<section class="detail-section" aria-labelledby="detailProgramTitle"><h3 id="detailProgramTitle">'+label('Déroulement','Your day, step by step')+'</h3><ol class="detail-timeline">'+d.steps.map(([title,description])=>'<li><div><strong>'+esc(title)+'</strong><p>'+esc(description)+'</p></div></li>').join('')+'</ol></section>'+
 '<div class="detail-package"><section class="detail-section detail-included" aria-labelledby="detailIncludedTitle"><h3 id="detailIncludedTitle">'+label('Ce qui est inclus','What’s included')+'</h3><p class="detail-section-note">'+label('Dans la formule de référence','In the proposed standard package')+'</p>'+list(d.included,'included-list')+'</section>'+
 '<section class="detail-section detail-options" aria-labelledby="detailOptionsTitle"><h3 id="detailOptionsTitle">'+label('Options','Optional extras')+'</h3><p class="detail-section-note">'+label('Sur demande, supplément éventuel','On request, extra charge may apply')+'</p>'+list(d.options,'options-list')+'</section></div>'+
 '<section class="detail-practical"><h3>'+label('Bon à savoir','Good to know')+'</h3><p>'+esc(d.practical)+'</p></section>';
}
function localGuideNote(t,en){
 const culture=['louxor','caire','montgolfiere'].includes(t.id);
 const sea=['orange','dolphin','prive','mahmya','giftun','abu','ozirea','speedboat'].includes(t.id);
 const heading=culture?(en?'Your cultural guide':'Votre guide culturel'):sea?(en?'On the water':'Sur place, en mer'):(en?'Your local contact':'Votre contact sur place');
 const body=culture?(en?'Mina arranges the French-speaking cultural guide and can personally drive you on a private itinerary, subject to availability.':'Mina organise et rémunère le guide francophone. Il peut aussi assurer votre trajet privé selon disponibilité.'):sea?(en?'The crew or local guide is generally English-speaking. In French, Florian prepares the trip and Mina coordinates it locally.':'L’équipage ou le guide sur place est généralement anglophone. Florian vous explique le programme en français et Mina coordonne la sortie.'): (en?'Mina coordinates the service in Hurghada, and remains your local contact during the stay.':'Mina coordonne la prestation à Hurghada et reste votre contact local pendant le séjour.');
 const support=en?'Throughout your holiday, Florian stays reachable remotely in French. Mina is your local contact in fluent English and basic French, with a trusted alternative when possible.':'Pendant tout votre séjour, Florian reste joignable à distance en français. Mina est votre contact local en anglais courant et en français simple, avec un relais de confiance si nécessaire et disponible.';
 return '<aside class="detail-local-note"><strong>'+heading+'</strong><p>'+body+'</p><p class="detail-support">'+support+'</p></aside>';
}
function renderDetail(){
 const t=tours.find(x=>x.id===detailId);if(!t)return;
 const en=locale==='en-GB',d=window.HP_EXCURSION_DETAILS?.[t.id]?.[en?'en':'fr'];
 $('detailTitle').textContent=t.name;
 $('detailContent').innerHTML='<div class="detail-visual"><img src="/assets/travel-'+t.pic+'.webp" alt="'+esc(tr('Visuel illustratif : ')+t.cat)+'"><small>'+tr('Illustration IA')+'</small></div><p class="detail-desc">'+esc(d?.intro||t.desc)+'</p><div class="detail-info"><div><span>'+tr('Durée indicative')+'</span><strong>'+esc(t.duration)+'</strong></div><div><span>'+tr('Prix de départ')+'</span><strong>'+esc(priceLabel(t.id))+'</strong></div><div><span>'+tr('Type d’expérience')+'</span><strong>'+esc(t.cat)+'</strong></div><div><span>'+tr('Disponibilité')+'</span><strong>'+(en?'On request':'Sur demande')+'</strong></div></div>'+
 '<p class="booking-note detail-caution">'+(d?(en?'Proposed itinerary: we confirm timing, inclusions, extras and the final price with you before booking.':'Programme proposé : on confirme ensemble les horaires, les prestations, les suppléments et le prix final avant réservation.'):tr('Le programme, le transport, les inclusions, les restrictions et le prix final seront précisés avec notre équipe. Aucun départ n’est garanti à ce stade.'))+'</p>'+localGuideNote(t,en)+renderProgram(d,en)+readGuideLink(t.id)+'<div class="detail-actions"><button type="button" class="btn primary" data-detail-add="'+t.id+'">'+tr(selected.has(t.id)?'✓ Ajouté — retirer':'+ Ajouter à mon séjour')+'</button><button type="button" class="btn outline" data-detail-compare="'+t.id+'">'+tr(compareIds.has(t.id)?'Retirer de la comparaison':'Comparer')+'</button></div>';
}
function openDetail(id){if(!tours.some(t=>t.id===id))return;detailId=id;renderDetail();$('tourDetail').showModal();$('tourDetail').querySelector('.dialog-shell').scrollTop=0}
$('closeDetail').onclick=()=>$('tourDetail').close();
$('detailContent').addEventListener('click',e=>{const a=e.target.closest('[data-detail-add]'),c=e.target.closest('[data-detail-compare]');if(a)toggle(a.dataset.detailAdd);if(c){toggleCompare(c.dataset.detailCompare);$('tourDetail').close()}});
function renderComparison(){
 const chosen=tours.filter(t=>compareIds.has(t.id));$('compareContent').innerHTML='<p class="muted">'+tr('Comparez les durées, les types d’expérience et les prix affichés. Les prestations exactes restent à confirmer.')+'</p><div class="compare-grid">'+chosen.map(t=>'<article class="compare-item"><img src="/assets/travel-'+t.pic+'.webp" alt=""><div><h3>'+esc(t.name)+'</h3><p>'+esc(t.cat)+' · '+esc(t.duration)+'</p><strong>'+esc(priceLabel(t.id))+'</strong></div><button type="button" class="btn outline" aria-pressed="'+selected.has(t.id)+'" data-compare-add="'+t.id+'">'+tr(selected.has(t.id)?'✓ Ajouté':'+ Ajouter')+'</button></article>').join('')+'</div><p class="muted">'+tr('Tarifs de départ indicatifs : le prix total sera confirmé avec vous.')+'</p><button class="btn primary full" type="button" id="comparePlan">'+tr('Préparer mon séjour →')+'</button>';
}
$('openCompare').onclick=()=>{if(compareIds.size>=2){renderComparison();$('compareDialog').showModal()}};
$('closeCompare').onclick=()=>$('compareDialog').close();
$('clearCompare').onclick=()=>{compareIds.clear();$('compareMessage').textContent='';refresh()};
$('compareContent').addEventListener('click',e=>{const b=e.target.closest('[data-compare-add]');if(b)toggle(b.dataset.compareAdd);if(e.target.closest('#comparePlan')){$('compareDialog').close();openTrip()}});
document.querySelectorAll('[data-plan],#openCart').forEach(b=>b.onclick=openTrip);$('closeTrip').onclick=() =>trip.close();$('finish').onclick=()=>trip.close();document.querySelectorAll('[data-next]').forEach(b=>b.onclick=()=>{if(checkStage())goto(step+1)});document.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>goto(step-1));
form.addEventListener('submit',async e=>{e.preventDefault();if(step!==2)return;let notes;try{notes=requestNotes()}catch{goto(1);$('error').textContent=tr('Vos notes et jours souhaités dépassent la limite de 1 200 caractères. Raccourcissez vos notes.');return}const f=new FormData(form);const request={name:f.get('name').trim(),email:f.get('email').trim(),phone:f.get('phone').trim(),arrival:f.get('arrival'),departure:f.get('departure'),adults:Number(f.get('adults')),children:Number(f.get('children')),style:f.get('style'),hotel:f.get('hotel').trim(),hotel_room:(f.get('hotel_room')||'').trim(),notes,tours:[...selected],consent:f.get('consent')==='on'};if(!request.name||!request.consent)return;$('submitRequest').disabled=true;$('error').textContent='';try{let id='DEMO-'+Date.now().toString(36).toUpperCase();if(live){const res=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(request)});const out=await res.json();if(!res.ok)throw Error(out.error||tr('Demande non transmise. Réessayez.'));id=out.id;}lastRequest={...request,id,tours:tours.filter(t=>selected.has(t.id)).map(t=>t.name)};form.hidden=true;$('progress').hidden=true;$('success').hidden=false;$('successTitle').textContent=live?tr('Demande reçue !'):tr('Votre demande est prête.');$('successText').textContent=live?tr('Référence ')+id+tr('. Notre équipe vous recontactera pour préparer une proposition.'):tr('Mode démonstration : aucun envoi ni stockage de vos coordonnées. Téléchargez le récapitulatif si vous le souhaitez.');$('download').hidden=false;selected.clear();preferredDays={};form.reset();refresh()}catch(err){$('error').textContent=tr(err.message)||tr('Une erreur est survenue.')}finally{$('submitRequest').disabled=false}});
$('download').onclick=()=>{if(!lastRequest)return;const r=lastRequest;let txt=tr('HURGHADA PASSION — DEMANDE ')+r.id+'\n'+r.name+'\n'+r.email+' '+r.phone+'\n'+r.arrival+' → '+r.departure+'\n'+r.adults+tr(' adultes / ')+r.children+tr(' enfants')+'\n'+r.tours.join('\n')+'\n'+tr(r.style)+'\n'+tr('Hôtel : ')+r.hotel+'\n'+tr('Chambre : ')+r.hotel_room+'\n'+tr('Notes : ')+r.notes;let url=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download=tr('demande-hurghada.txt');a.click();URL.revokeObjectURL(url)};refresh();if(typeof location!=='undefined'){if(new URLSearchParams(location.search).get('plan')==='1')applyPlannerHandoff(location.search);else applyCatalogueEntry(location.search);}refreshPrices();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPrices()});
