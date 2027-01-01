import {topics,platforms,buildDraft} from './marketing-templates.js';
import {campaign,pillars,campaignBios,campaignDate,buildCampaignDraft} from './marketing-campaign.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const statuses={draft:'Brouillon',ready:'Prêt à publier',published:'Publié manuellement',archived:'Archivé'};
const sessionKey='hp-field-access',form=$('draftForm');let token='',drafts=[],editing=null,busy=false;
const option=t=>'<option value="'+esc(t.id)+'">'+esc(t.fr.title)+'</option>';
$('theme').innerHTML='<optgroup label="Modèles de départ">'+topics.map(option).join('')+'</optgroup><optgroup label="Campagne de relance">'+campaign.map(option).join('')+'</optgroup>';
const startPreference='hp-campaign-start';
$('campaignWeek').innerHTML='<option value="">Toutes les semaines</option>'+Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">Semaine '+(i+1)+'</option>').join('');
$('campaignWeek').value='1';
try{$('campaignStart').value=localStorage.getItem(startPreference)||''}catch{}
$('bioFr').textContent=campaignBios.fr;
$('bioEn').textContent=campaignBios.en;
function renderCampaign(){
 const week=$('campaignWeek').value, format=$('campaignFormat').value, language=$('campaignLanguage').value, start=$('campaignStart').value;
 $('campaignSaveWeek').disabled=!week||busy;
 const found=campaign.filter(c=>(!week||Number(week)===c.week)&&(!format||format===c.format));
 $('campaignList').innerHTML=found.length?found.map(c=>{
  const d=buildCampaignDraft(c.id,language,start), existing=drafts.find(v=>v.theme===c.id&&v.language===language&&v.status!=='archived');
  const date=campaignDate(c,start), timing=date?new Date(date+'T12:00:00').toLocaleDateString('fr-FR'):'J+'+((c.week-1)*7+c.day);
  return '<article class="campaign-card"><div class="draft-meta"><span>'+esc('Semaine '+c.week+' · '+timing)+'</span><span class="draft-badge">'+esc(c.format==='reel'?'Reel':'Post')+'</span><span>'+esc(pillars[c.pillar])+'</span></div><h3>'+esc(d.title)+'</h3><p class="campaign-caption">'+esc(d.caption)+'</p><details class="campaign-brief"><summary>'+esc(c.format==='reel'?'Voir le script et les plans':'Voir le brief visuel')+'</summary><p>'+esc(d.visual_brief)+'</p></details><div class="campaign-actions"><button type="button" class="btn primary" data-campaign="'+esc(c.id)+'">'+(existing?'Modifier le brouillon':'Préparer le brouillon')+'</button><button type="button" class="btn outline" data-campaign-copy="'+esc(c.id)+'">Copier le texte</button><button type="button" class="btn outline" data-visual-preset="'+esc(c.id)+'" data-visual-lang="'+esc(language)+'">Créer le visuel</button>'+(c.format==='reel'?'<button type="button" class="btn outline" data-reel-edit="'+esc(c.id)+'" data-reel-lang="'+esc(language)+'">Monter le Reel</button>':'')+'</div>'+(existing?'<small class="campaign-existing">'+esc(statuses[existing.status])+' enregistré'+(existing.planned_date?' · '+esc(existing.planned_date):'')+'</small>':'')+'</article>';
 }).join(''):'<p>Aucun contenu pour cette sélection.</p>';
}
$('campaignWeek').onchange=$('campaignFormat').onchange=$('campaignLanguage').onchange=renderCampaign;
$('campaignStart').onchange=()=>{try{localStorage.setItem(startPreference,$('campaignStart').value)}catch{}renderCampaign()};
$('campaignList').onclick=async e=>{
 const button=e.target.closest('[data-campaign]'),copy=e.target.closest('[data-campaign-copy]'),language=$('campaignLanguage').value,start=$('campaignStart').value;
 if(button){
  const existing=drafts.find(d=>d.theme===button.dataset.campaign&&d.language===language&&d.status!=='archived');
  open(existing||buildCampaignDraft(button.dataset.campaign,language,start));
 }
 if(copy)await campaignCopy(buildCampaignDraft(copy.dataset.campaignCopy,language,start).caption,copy);
};
$('campaignSaveWeek').onclick=async()=>{
 if(busy||!$('campaignWeek').value)return;
 const week=Number($('campaignWeek').value),language=$('campaignLanguage').value,start=$('campaignStart').value;
 const access=token;let done=0;busy=true;$('campaignSaveWeek').disabled=true;
 try{
  for(const item of campaign.filter(c=>c.week===week)){
   if(access!==token)break;
   if(drafts.some(d=>d.theme===item.id&&d.language===language&&d.status!=='archived'))continue;
   const result=await api('PUT',buildCampaignDraft(item.id,language,start));
   if(access!==token)break;
   drafts.push(result.draft);done++;
  }
  if(access===token)$('campaignSaveInfo').textContent=done?done+' brouillon(s) enregistré(s). Relisez avant publication.':'Cette semaine est déjà préparée dans cette langue.';
 }catch(err){if(access===token)$('campaignSaveInfo').textContent='Préparation interrompue : '+done+' enregistré(s). '+err.message}
 finally{busy=false;if(access===token)render()}
};
async function campaignCopy(value,button){
 const original=button.textContent;
 try{await navigator.clipboard.writeText(value);button.textContent='Copié !'}
 catch{button.textContent='Copie indisponible : sélectionner le texte'}
 setTimeout(()=>{if(button.isConnected)button.textContent=original},2400);
}
document.querySelectorAll('[data-bio]').forEach(button=>button.onclick=()=>campaignCopy(campaignBios[button.dataset.bio],button));
function note(msg,error=false){$('statusLine').textContent=msg;$('statusLine').classList.toggle('problem',error)}
function editNote(msg,error=false){$('editStatus').textContent=msg;$('editStatus').classList.toggle('problem',error)}
async function api(method='GET',body){const r=await fetch('/api/marketing',{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},cache:'no-store',...(body?{body:JSON.stringify(body)}:{})});const j=await r.json();if(!r.ok)throw Error(j.error||'Service indisponible.');return j}
async function refresh(){const access=token;const result=await api();if(access!==token)return;drafts=result.drafts;render();note('Brouillons synchronisés. Aucun contenu envoyé aux réseaux.')}
async function login(code){token=String(code).trim();try{await refresh();sessionStorage.setItem(sessionKey,token);$('gate').hidden=true;$('app').hidden=false;$('logout').hidden=false;$('loginError').textContent=''}catch(e){token='';$('loginError').textContent=e.message}}
$('login').onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;await login(new FormData(e.target).get('token'));e.target.reset();button.disabled=false};
$('logout').onclick=()=>{token='';drafts=[];editing=null;sessionStorage.removeItem(sessionKey);$('gate').hidden=false;$('app').hidden=true;$('logout').hidden=true;$('draftList').replaceChildren();$('metrics').replaceChildren();$('campaignList').replaceChildren();$('campaignSaveInfo').textContent='Aucun envoi aux réseaux. Les brouillons existants sont conservés.';if($('edit').open)$('edit').close()};
$('refresh').onclick=async()=>{if(busy)return;busy=true;$('refresh').disabled=true;try{await refresh()}catch(e){note(e.message,true)}finally{busy=false;$('refresh').disabled=false}};
const metric=(label,value)=>'<div class="stat"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';
function render(){
 renderCampaign();
 $('metrics').innerHTML=metric('Brouillons',drafts.filter(d=>d.status==='draft').length)+metric('Prêts à publier',drafts.filter(d=>d.status==='ready').length)+metric('Publiés manuellement',drafts.filter(d=>d.status==='published').length);
 const q=$('search').value.toLowerCase(),platform=$('filterPlatform').value,status=$('filterStatus').value;
 const found=drafts.filter(d=>(!platform||platform===d.platform)&&(status?status===d.status:d.status!=='archived')&&[d.title,d.caption,platforms[d.platform]].join(' ').toLowerCase().includes(q)).sort((a,b)=>(a.planned_date||'9999').localeCompare(b.planned_date||'9999')||String(b.updated_at).localeCompare(String(a.updated_at)));
 $('draftList').innerHTML=found.length?found.map(d=>'<article class="draft-card"><div><div class="draft-meta"><span class="draft-badge '+esc(d.status)+'">'+esc(statuses[d.status])+'</span><span>'+esc(platforms[d.platform])+' · '+esc(d.language.toUpperCase())+'</span><span>'+esc(d.planned_date?'Prévu le '+new Date(d.planned_date+'T12:00:00').toLocaleDateString('fr-FR'):'Date à définir')+'</span></div><h3>'+esc(d.title)+'</h3><p>'+esc(d.caption)+'</p></div><div class="draft-actions"><button class="btn outline" data-edit="'+esc(d.id)+'">Modifier</button><button class="btn outline" data-copy="'+esc(d.id)+'">Copier le texte</button><button type="button" class="btn outline" data-visual-preset="'+esc(d.theme)+'" data-visual-lang="'+esc(d.language)+'" data-visual-title="'+esc(d.title)+'" data-visual-platform="'+esc(d.platform)+'">Créer le visuel</button></div></article>').join(''):'<p>Aucun contenu. Préparez une idée de lancement ou créez un brouillon.</p>';
}
$('search').oninput=$('filterPlatform').onchange=$('filterStatus').onchange=render;
const fields=['title','platform','language','caption','visual_brief','planned_date','status'];
function open(d){editing=d?.id??null;const draft=d||buildDraft('relance','facebook','fr');$('editTitle').textContent=editing?'Modifier le contenu':'Préparer un contenu';$('theme').value=[...topics,...campaign].some(t=>t.id===draft.theme)?draft.theme:'relance';for(const key of fields)form.elements[key].value=draft[key]??'';editNote('');$('edit').showModal()}
$('newDraft').onclick=()=>open(null);
$('generate').onclick=()=>{const id=$('theme').value,platform=form.elements.platform.value,language=form.elements.language.value;const isCampaign=campaign.some(c=>c.id===id);const template=isCampaign?buildCampaignDraft(id,language,'',platform):buildDraft(id,platform,language);if(isCampaign)form.elements.platform.value=template.platform;for(const field of ['title','caption','visual_brief'])form.elements[field].value=template[field];editNote('Texte préparé. Relis et adapte avant publication.')}
async function copyText(value,isEdit=false){const say=isEdit?editNote:note;try{await navigator.clipboard.writeText(value);say('Texte copié.')}catch{say('Copie automatique indisponible. Sélectionne le texte pour le copier manuellement.',true);if(isEdit){form.elements.caption.focus();form.elements.caption.select()}}}
$('draftList').onclick=async e=>{const edit=e.target.closest('[data-edit]'),copy=e.target.closest('[data-copy]');if(edit)open(drafts.find(d=>d.id===edit.dataset.edit));if(copy){const d=drafts.find(v=>v.id===copy.dataset.copy);if(d)await copyText(d.caption)}};
$('copyCaption').onclick=()=>copyText(form.elements.caption.value,true);
$('copyBrief').onclick=async()=>{try{await navigator.clipboard.writeText(form.elements.visual_brief.value);editNote('Brief copié.')}catch{form.elements.visual_brief.focus();form.elements.visual_brief.select();editNote('Sélectionne le brief pour le copier.')}};
$('close').onclick=$('cancel').onclick=()=>$('edit').close();
form.onsubmit=async e=>{e.preventDefault();if(busy)return;busy=true;const button=form.querySelector('button[type=submit]');button.disabled=true;const b=Object.fromEntries(new FormData(form));b.theme=$('theme').value;b.planned_date=b.planned_date||null;if(editing)b.id=editing;try{const result=await api(editing?'PATCH':'PUT',b);drafts=[...drafts.filter(v=>v.id!==result.draft.id),result.draft];$('edit').close();render();note('Brouillon enregistré. Rien n’a été publié automatiquement.')}catch(err){editNote(err.message,true)}finally{busy=false;button.disabled=false}};
$('starterWeek').onclick=async()=>{if(busy)return;busy=true;$('starterWeek').disabled=true;let done=0;try{for(const t of topics){if(drafts.some(d=>d.theme===t.id&&d.language==='fr'&&d.status!=='archived'))continue;const result=await api('PUT',buildDraft(t.id,t.platform,'fr'));drafts.push(result.draft);done++}render();note(done?done+' brouillon(s) de lancement ajouté(s), dates à définir.':'Les sept thèmes sont déjà préparés.')}catch(err){render();note('Préparation interrompue : '+done+' contenu(s) enregistré(s). '+err.message,true)}finally{busy=false;$('starterWeek').disabled=false}};
const saved=sessionStorage.getItem(sessionKey);if(saved)login(saved);
