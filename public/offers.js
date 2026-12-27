const qs=new URLSearchParams(location.search),lang=['fr','en','ar'].includes(qs.get('lang'))?qs.get('lang'):'fr',ix={fr:0,en:1,ar:2}[lang];
const copy={
 title:['Préparer les offres','Prepare the offers','تجهيز الرحلات'],
 intro:['Confirmer les prestations avant le lancement.','Confirm each excursion before launch.','أكد تفاصيل كل رحلة قبل ما نبدأ.'],
 signInHelp:['Connecte-toi avec ton code équipe.','Sign in using your team code.','ادخل بكود الفريق بتاعك.'],code:['Code d’accès','Access code','كود الدخول'],signIn:['Connexion','Sign in','دخول'],logout:['Déconnexion','Sign out','خروج'],
 refresh:['Actualiser','Refresh','تحديث'],listTitle:['Excursions à vérifier','Excursions to check','الرحلات اللي محتاجة مراجعة'],listHelp:['Renseigne seulement les informations confirmées.','Enter only confirmed information.','اكتب بس المعلومات اللي متأكد منها.'],
 prices:['Modifier les prix ↗','Edit prices ↗','تعديل الأسعار ↗'],commercial:['Voir les coûts et marges','Costs and margins','التكاليف والأرباح'],desk:['Retour au Desk','Back to Desk','رجوع للإدارة'],
 all:['Toutes','All','الكل'],todo:['À vérifier','To check','محتاجة تأكيد'],pending:['À confirmer','Not checked','لسه متأكدناش'],available:['Disponible','Available','متاحة'],unavailable:['Indisponible','Unavailable','مش متاحة'],needs_price:['Tarif à reconfirmer','Recheck price','راجع السعر تاني'],changes:['Correction demandée','Changes requested','محتاجة تعديل'],ready:['À relire','Ready for review','جاهزة لمراجعة فلوريان'],approved:['Validée','Approved','تم التأكيد'],
 availability:['Disponibilité','Availability','توفر الرحلة'],schedule:['Jours / durée','Days / duration','الأيام / مدة الرحلة'],inclusions:['Inclus / non inclus, transfert','Included / excluded, pickup','شامل / مش شامل، والتوصيل'],conditions:['Conditions, capacité, restrictions','Conditions, capacity, restrictions','الشروط، العدد، وأي قيود'],reason:['Pourquoi indisponible ?','Why unavailable?','ليه مش متاحة؟'],
 confirmPrice:['Je confirme que le tarif affiché (ou « Sur demande ») est correct.','I confirm the price shown (or “On request”) is correct.','بأكد إن السعر المعروض (أو السعر عند الطلب) صحيح.'],private:['Ces informations restent internes. Aucune réservation ni publication automatique.','Internal details only. No bookings or automatic publication.','المعلومات دي داخلية بس، مش حجز أو نشر تلقائي.'],save:['Enregistrer','Save','حفظ'],cancel:['Annuler','Cancel','إلغاء'],close:['Fermer','Close','قفل'],edit:['Vérifier','Check','راجع'],reviewTitle:['Validation Florian','Florian’s review','مراجعة فلوريان'],reviewHelp:['Enregistre les modifications avant de relire. La validation ne met pas l’activité en vente.','Save edits before reviewing. Approval does not open bookings.','احفظ التعديلات قبل المراجعة. التأكيد مش معناه فتح الحجز.'],reviewFeedback:['Demander une correction','Request a correction','اطلب تعديل'],changesAction:['Renvoyer à vérifier','Request changes','اطلب مراجعة'],approve:['Valider l’offre','Approve offer','أكد الرحلة'],
 launchTitle:['Avant d’ouvrir les réservations','Before opening bookings','قبل فتح الحجز'],launch1:['Valider les tarifs, les prestations et la marge des offres retenues.','Check prices, offers and margins for selected excursions.','راجع الأسعار وتفاصيل الرحلات وهامش الربح.'],launch2:['Confirmer l’opérateur légal, les conditions, la confidentialité et les modalités d’encaissement.','Confirm the legal operator, terms, privacy and payment arrangements.','أكد الجهة المسؤولة والشروط والخصوصية وطريقة الدفع.'],launch3:['Tester les accès individuels et le parcours avec Mina sur son téléphone.','Test individual access and the complete workflow on Mina’s phone.','جرّب الدخول والخطوات على موبايل مينا.'],launch4:['Finaliser WhatsApp, le contact, les visuels et les publications.','Finalise WhatsApp, contact information, images and posts.','جهّز واتساب والتواصل والصور والمنشورات.'],
 closed:['Réservations publiques fermées. Cette page ne permet pas de les ouvrir.','Public bookings are closed. This page cannot open them.','الحجز العام مقفول. الصفحة دي ما بتفتحش الحجز.'],open:['Réservations publiques ouvertes : vérifier les offres avant toute modification.','Public bookings are open: check offers before changes.','الحجز العام مفتوح: راجع الرحلات قبل التعديل.'],
 perPerson:['par personne','per person','للفرد'],perGroup:['par groupe','per group','للمجموعة'],onRequest:['Sur demande','On request','السعر عند الطلب'],search:['Rechercher','Search','بحث'],filter:['Filtrer','Filter','فلترة'],language:['Langue','Language','اللغة'],
 loginError:['Code incorrect ou service indisponible.','Incorrect code or service unavailable.','الكود غلط أو الخدمة مش متاحة.'],error:['Action impossible. Réessaie.','Unable to save. Try again.','مقدرناش نحفظ. جرّب تاني.'],saved:['Informations enregistrées.','Information saved.','المعلومات اتحفظت.'],synced:['Synchronisé','Synced','آخر تحديث'],noResults:['Aucune excursion trouvée.','No trips found.','مفيش رحلات مطابقة.'],
 invalid_reference:['Référence invalide.','Invalid reference.','المرجع غلط.'],incomplete_offer:['Complète les trois champs et confirme le prix.','Complete all three fields and confirm the price.','كمّل التلات خانات وأكد السعر.'],unavailable_reason:['Indique pourquoi l’offre est indisponible.','Enter the reason it is unavailable.','اكتب سبب عدم توفر الرحلة.'],price_changed:['Le prix a changé. Actualise et vérifie-le.','The price changed. Refresh and check it.','السعر اتغير. حدّث وراجعه.'],conflict:['Une autre modification a eu lieu. Ferme et actualise.','Someone changed this offer. Close and refresh.','حد عدّل الرحلة. اقفل وحدّث الصفحة.'],not_ready:['Vérifie toutes les informations avant validation.','Verify the information before approval.','راجع كل التفاصيل قبل التأكيد.'],review_note:['Indique la correction attendue.','Enter the requested correction.','اكتب التعديل المطلوب.'],invalid_text:['Vérifie la longueur des champs.','Check the text length.','راجع طول النص.'],forbidden:['Accès administrateur requis.','Owner access required.','الدخول للإدارة فقط.'],not_found:['Offre introuvable.','Offer not found.','الرحلة مش موجودة.']
};
const t=k=>copy[k]?.[ix]||k,$=id=>document.getElementById(id);
document.documentElement.lang=lang==='ar'?'ar-EG':lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title='Hurghada Passion — '+t('title');
document.querySelectorAll('[data-copy]').forEach(x=>x.textContent=t(x.dataset.copy));$('language').value=lang;$('language').setAttribute('aria-label',t('language'));$('language').onchange=()=>{location.search='?lang='+$('language').value};
$('search').placeholder=t('search');$('search').setAttribute('aria-label',t('search'));$('filter').setAttribute('aria-label',t('filter'));$('close').setAttribute('aria-label',t('close'));$('code').placeholder=t('code');
$('pricesLink').href='/field.html?lang='+lang;$('deskLink').href=lang==='fr'?'/desk.html':'/desk-en.html';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>new Intl.NumberFormat(lang==='ar'?'ar-EG-u-nu-latn':lang==='en'?'en-GB':'fr-FR',{style:'currency',currency:'EUR'}).format(Number(v));
const priceText=p=>!p||p.amount===null?t('onRequest'):money(p.amount)+' '+t(p.unit==='group'?'perGroup':'perPerson');
let token='',role='',offers=[],accepting=false,editing=null,busy=false,dirty=false;
const sessionKey='hp-field-access',form=$('offerForm'),dialog=$('edit');
const errors=new Set(Object.keys(copy));
function status(text,error=false){$('status').textContent=text;$('status').classList.toggle('problem',error)}
const errorText=e=>errors.has(e.message)?t(e.message):t('error');
async function api(method='GET',body){const r=await fetch('/api/offers',{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},cache:'no-store',...(body?{body:JSON.stringify(body)}:{})});const j=await r.json();if(!r.ok)throw Error(j.error||'error');return j}
async function refresh(){const access=token,x=await api();if(access!==token)return;offers=x.offers;role=x.role;accepting=x.accepting_requests;render();status(t('synced')+' · '+new Date().toLocaleTimeString(lang==='ar'?'ar-EG':lang,{hour:'2-digit',minute:'2-digit'}))}
async function login(code){token=String(code).trim();try{await refresh();sessionStorage.setItem(sessionKey,token);$('gate').hidden=true;$('app').hidden=false;$('logout').hidden=false;$('loginError').textContent='';$('home').href=role==='owner'?(lang==='fr'?'/desk.html':'/desk-en.html'):'/field.html?lang='+lang}catch(e){token='';$('loginError').textContent=t('loginError')}}
$('login').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;await login(new FormData(e.target).get('token'));e.target.reset();b.disabled=false};
$('logout').onclick=()=>{token='';role='';offers=[];editing=null;sessionStorage.removeItem(sessionKey);$('gate').hidden=false;$('app').hidden=true;$('logout').hidden=true;$('list').replaceChildren();$('metrics').replaceChildren();if(dialog.open)dialog.close();status('')};
$('refresh').onclick=async()=>{if(busy)return;busy=true;$('refresh').disabled=true;try{await refresh()}catch(e){status(errorText(e),true)}finally{busy=false;$('refresh').disabled=false}};
const todo=s=>['pending','needs_price','changes'].includes(s);
const name=id=>window.HP_TOURS.find(x=>x.id===id)?.name||id;
function render(){
 const count=s=>offers.filter(o=>s==='todo'?todo(o.state):o.state===s).length;
 $('metrics').innerHTML=['todo','ready','approved','unavailable'].map(k=>'<div class="offer-stat"><b>'+count(k)+'</b><span>'+esc(t(k))+'</span></div>').join('');
 $('ownerChecklist').hidden=role!=='owner';$('bookingState').textContent=t(accepting?'open':'closed');$('bookingState').classList.toggle('problem',accepting);
 const q=$('search').value.toLowerCase(),f=$('filter').value;
 const sorted=window.HP_TOURS.filter(x=>x.id!=='conseil').map(x=>offers.find(o=>o.tour_id===x.id)).filter(Boolean);
 const visible=sorted.filter(o=>name(o.tour_id).toLowerCase().includes(q)&&(f==='all'||(f==='todo'?todo(o.state):o.state===f)));
 $('list').innerHTML=visible.length?visible.map(o=>'<article class="offer-row"><div class="offer-info"><span class="offer-state '+esc(o.state)+'">'+esc(t(o.state))+'</span><h3>'+esc(name(o.tour_id))+'</h3><p>'+esc(priceText(o.price))+'</p>'+(o.review_note?'<div class="offer-note">'+esc(o.review_note)+'</div>':'')+'</div><button class="btn outline" data-edit="'+esc(o.tour_id)+'">'+esc(t('edit'))+'</button></article>').join(''):'<p>'+esc(t('noResults'))+'</p>';
}
$('search').oninput=$('filter').onchange=render;
function updateAvailability(){
 const a=form.elements.availability.value,on=a==='available',pending=a==='pending';
 $('scheduleLabel').hidden=!on&&!pending;$('inclusionsLabel').hidden=!on&&!pending;$('confirmLabel').hidden=!on;
 form.elements.schedule_info.required=on;form.elements.inclusions.required=on;form.elements.conditions.required=!pending;form.elements.price_confirmed.required=on;$('conditionLabel').textContent=t(a==='unavailable'?'reason':'conditions');
}
function openOffer(id){
 const o=offers.find(x=>x.tour_id===id);if(!o)return;editing=o;dirty=false;
 $('tourTitle').textContent=name(id);$('tourPrice').textContent=priceText(o.price);$('reviewNote').textContent=o.review_note||'';$('reviewNote').hidden=!o.review_note;
 for(const k of ['availability','schedule_info','inclusions','conditions'])form.elements[k].value=o[k]||'';
 form.elements.price_confirmed.checked=o.price_confirmed&&o.state!=='needs_price';$('error').textContent='';$('ownerReview').hidden=role!=='owner';$('reviewText').value='';
 $('approve').disabled=!['ready','approved'].includes(o.state);$('requestChanges').disabled=!['ready','approved','changes','needs_price'].includes(o.state);updateAvailability();dialog.showModal();
}
$('list').onclick=e=>{const b=e.target.closest('[data-edit]');if(b)openOffer(b.dataset.edit)};
$('close').onclick=$('cancel').onclick=()=>dialog.close();
form.oninput=()=>{dirty=true;$('approve').disabled=true;$('requestChanges').disabled=true;updateAvailability()};
form.onchange=form.oninput;
function replaceOffer(updated){offers=offers.map(o=>o.tour_id===updated.tour_id?updated:o);render();dialog.close();status(t('saved'))}
function saveBusy(on){busy=on;form.querySelector('button[type=submit]').disabled=on;$('close').disabled=on;$('cancel').disabled=on;$('approve').disabled=on||dirty||!['ready','approved'].includes(editing?.state);$('requestChanges').disabled=on||dirty||!['ready','approved','changes','needs_price'].includes(editing?.state)}
form.onsubmit=async e=>{
 e.preventDefault();if(!editing||busy)return;const f=new FormData(form),o=editing,body={tour_id:o.tour_id,revision:o.revision,availability:f.get('availability'),schedule_info:f.get('schedule_info')||'',inclusions:f.get('inclusions')||'',conditions:f.get('conditions')||'',price_confirmed:f.has('price_confirmed'),seen_amount:o.price.amount,seen_unit:o.price.unit};
 saveBusy(true);$('error').textContent='';try{const x=await api('PATCH',body);replaceOffer(x.offer)}catch(e){$('error').textContent=errorText(e)}finally{saveBusy(false)}
};
async function review(action){if(role!=='owner'||!editing||busy||dirty)return;saveBusy(true);$('error').textContent='';try{const x=await api('PUT',{tour_id:editing.tour_id,revision:editing.revision,action,note:$('reviewText').value});replaceOffer(x.offer)}catch(e){$('error').textContent=errorText(e)}finally{saveBusy(false)}}
$('approve').onclick=()=>review('approve');$('requestChanges').onclick=()=>review('changes');
async function start(){
 await new Promise((ok,fail)=>{const s=document.createElement('script');s.src=lang==='ar'?'/catalogue-ar.js':lang==='en'?'/catalogue-en.js':'/catalogue.js';s.onload=ok;s.onerror=fail;document.head.appendChild(s)});
 const saved=sessionStorage.getItem(sessionKey);if(saved)await login(saved);
}
start().catch(()=>{$('loginError').textContent=t('loginError')});
