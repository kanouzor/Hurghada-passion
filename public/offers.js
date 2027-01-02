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
Object.assign(copy,{
 title:['Préparer nos prestations','Prepare our services','تجهيز رحلاتنا'],
 intro:['Adapte les détails au prestataire réel. Les tarifs se modifient librement.','Adapt details to the actual supplier. Prices can be changed independently.','عدّل التفاصيل على حسب مقدم الخدمة الحقيقي. الأسعار تتغير من غير موافقة.'],
 listTitle:['Nos prestations','Our services','رحلاتنا وخدماتنا'],
 listHelp:['Une base est déjà préparée : corrige uniquement ce qui diffère, puis confirme.','A starting point is prepared: edit only the differences, then confirm.','فيه أساس جاهز: عدّل الاختلافات بس وبعدين أكد.'],
 prices:['Prix & coût prestataire ↗','Selling price & supplier cost ↗','سعر البيع وتكلفة مقدم الخدمة ↗'],
 referenceTitle:['Référence à comparer','Comparison reference','مرجع للمقارنة'],
 referenceSource:['Voir la fiche Hurghada Dream ↗','See Hurghada Dream listing ↗','شوف صفحة Hurghada Dream ↗'],
 referenceCompetitor:['Données factuelles reformulées à partir de Hurghada Dream (relevé du 02/01/2027 ; certaines fiches sont anciennes). Ce ne sont pas nos conditions. Vérifie chaque point et corrige les différences.','Paraphrased facts from Hurghada Dream (reviewed 2 Jan 2027; some listings are older). These are not our terms. Check each item and edit differences.','معلومات من Hurghada Dream بتاريخ ٢ يناير ٢٠٢٧ وبعض الصفحات قديمة. دي مش شروطنا. راجع كل نقطة وعدّل الاختلافات.'],
 referenceCustom:['Pas d’équivalent exact vérifié. Base interne à compléter avec Mina, sans inventer d’inclusions.','No verified exact equivalent. Complete the internal checklist with Mina; do not assume inclusions.','مفيش مقارنة مطابقة متأكدة. كمّل قائمة المراجعة مع مينا، من غير افتراض أي حاجات شاملة.'],
 confirmDetails:['J’ai vérifié ces détails avec notre prestataire (et corrigé les différences).','I checked these details with our supplier and corrected the differences.','راجعت التفاصيل مع مقدم الخدمة بتاعنا وعدّلت الاختلافات.'],
 incomplete_offer:['Complète les détails et confirme qu’ils sont ceux de notre prestataire.','Complete the details and confirm they match our supplier.','كمّل التفاصيل وأكد إنها بتاعة مقدم الخدمة بتاعنا.'],
 ready:['Détails à relire','Details ready for review','التفاصيل جاهزة للمراجعة'],
 approved:['Détails validés','Details approved','التفاصيل اتأكدت'],
 reviewTitle:['Relecture des prestations (pas des prix)','Review service details (not prices)','مراجعة تفاصيل الرحلة (مش الأسعار)'],
 reviewHelp:['La relecture porte seulement sur les détails. Les prix de Mina restent libres.','Review applies only to service details. Mina can change prices independently.','المراجعة للتفاصيل بس. مينا يغير الأسعار عادي.'],
 approve:['Valider les détails','Approve details','أكد التفاصيل'],
 launch1:['Valider les prestations et vérifier leur rentabilité. Mina gère les tarifs directement.','Confirm services and check profitability. Mina manages prices directly.','أكد الرحلات وراجع الربح. مينا بيدير الأسعار مباشرة.'],
 edit:['Ouvrir la fiche','Open details','افتح التفاصيل'],
 private:['Fiche interne : rien n’est publié automatiquement.','Internal details: nothing is published automatically.','تفاصيل داخلية: مفيش نشر تلقائي.']
});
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
async function login(code){token=String(code).trim();try{await refresh();sessionStorage.setItem(sessionKey,token);$('gate').hidden=true;$('app').hidden=false;$('logout').hidden=false;$('loginError').textContent='';$('home').href=role==='owner'?(lang==='fr'?'/desk.html':'/desk-en.html'):'/field.html?lang='+lang;const id=qs.get('tour');if(id&&offers.some(o=>o.tour_id===id))openOffer(id)}catch(e){token='';$('loginError').textContent=t('loginError')}}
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
 form.elements.schedule_info.required=on;form.elements.inclusions.required=on;form.elements.conditions.required=!pending;form.elements.details_confirmed.required=on;$('conditionLabel').textContent=t(a==='unavailable'?'reason':'conditions');
}
function openOffer(id){
 const o=offers.find(x=>x.tour_id===id);if(!o)return;editing=o;dirty=false;
 $('tourTitle').textContent=name(id);$('tourPrice').textContent=priceText(o.price);$('reviewNote').textContent=o.review_note||'';$('reviewNote').hidden=!o.review_note;
 const ref=window.HP_OFFER_REFERENCES?.[id],keys=['schedule_info','inclusions','conditions'],initial=o.availability==='pending'&&!keys.some(k=>o[k]);
 $('referenceNote').hidden=!ref;$('referenceText').textContent=t(ref?.source||ref?.url?'referenceCompetitor':'referenceCustom');
 $('referenceLink').hidden=!(ref?.source||ref?.url);
 if(ref?.source||ref?.url)$('referenceLink').href=ref.url||'https://hurghadadream.com/activite/'+ref.source+'/';
 $('tourPricing').href='/field.html?lang='+lang+'&tour='+encodeURIComponent(id);
 form.elements.availability.value=o.availability||'pending';
 keys.forEach((k,i)=>form.elements[k].value=initial?(ref?.[lang]?.[i]||''):(o[k]||''));
 form.elements.details_confirmed.checked=!!o.verified_at&&o.availability==='available';$('error').textContent='';$('ownerReview').hidden=role!=='owner';$('reviewText').value='';
 $('approve').disabled=!['ready','approved'].includes(o.state);$('requestChanges').disabled=!['ready','approved','changes','needs_price'].includes(o.state);updateAvailability();dialog.showModal();
}
$('list').onclick=e=>{const b=e.target.closest('[data-edit]');if(b)openOffer(b.dataset.edit)};
$('close').onclick=$('cancel').onclick=()=>dialog.close();
form.oninput=e=>{if(e?.target?.name!=='details_confirmed')form.elements.details_confirmed.checked=false;dirty=true;$('approve').disabled=true;$('requestChanges').disabled=true;updateAvailability()};
form.onchange=form.oninput;
function replaceOffer(updated){offers=offers.map(o=>o.tour_id===updated.tour_id?updated:o);render();dialog.close();status(t('saved'))}
function saveBusy(on){busy=on;form.querySelector('button[type=submit]').disabled=on;$('close').disabled=on;$('cancel').disabled=on;$('approve').disabled=on||dirty||!['ready','approved'].includes(editing?.state);$('requestChanges').disabled=on||dirty||!['ready','approved','changes','needs_price'].includes(editing?.state)}
form.onsubmit=async e=>{
 e.preventDefault();if(!editing||busy)return;const f=new FormData(form),o=editing,body={tour_id:o.tour_id,revision:o.revision,availability:f.get('availability'),schedule_info:f.get('schedule_info')||'',inclusions:f.get('inclusions')||'',conditions:f.get('conditions')||'',details_confirmed:f.has('details_confirmed')};
 saveBusy(true);$('error').textContent='';try{const x=await api('PATCH',body);replaceOffer(x.offer)}catch(e){$('error').textContent=errorText(e)}finally{saveBusy(false)}
};
async function review(action){if(role!=='owner'||!editing||busy||dirty)return;saveBusy(true);$('error').textContent='';try{const x=await api('PUT',{tour_id:editing.tour_id,revision:editing.revision,action,note:$('reviewText').value});replaceOffer(x.offer)}catch(e){$('error').textContent=errorText(e)}finally{saveBusy(false)}}
$('approve').onclick=()=>review('approve');$('requestChanges').onclick=()=>review('changes');
async function start(){
 await new Promise((ok,fail)=>{const s=document.createElement('script');s.src=lang==='ar'?'/catalogue-ar.js':lang==='en'?'/catalogue-en.js':'/catalogue.js';s.onload=ok;s.onerror=fail;document.head.appendChild(s)});
 const saved=sessionStorage.getItem(sessionKey);if(saved)await login(saved);
}
start().catch(()=>{$('loginError').textContent=t('loginError')});
