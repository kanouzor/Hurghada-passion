import {estimate,bookingSummary} from './commercial-calc.js';
const $=id=>document.getElementById(id);
const tours=window.HP_TOURS.filter(t=>t.id!=='conseil');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>v===null||v===undefined?'—':new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(v);
const percent=v=>v===null?'—':new Intl.NumberFormat('fr-FR',{maximumFractionDigits:1}).format(v)+' %';
const unit=v=>v==='group'?'groupe':v==='person'?'pers.':'unité à vérifier';
let token='',prices=[],costs=[],bookings=[],editing=null,busy=false;
const sessionKey='hp-field-access',form=$('costForm');
function describe(e){return e.margin===null?'Non calculable':e.margin<0?'Marge négative':e.margin===0?'Marge nulle':'Marge positive'}
function note(txt,error=false){$('status').textContent=txt;$('status').classList.toggle('problem',error)}
async function request(method='GET',body){const r=await fetch('/api/commercial',{method,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},cache:'no-store',...(body?{body:JSON.stringify(body)}:{})});const j=await r.json();if(!r.ok)throw Error(j.error||'Service indisponible.');return j}
async function refresh(){const access=token;const result=await request();if(access!==token)return;prices=result.prices;costs=result.costs;bookings=result.bookings;render();note('Synchronisé à '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}))}
async function login(code){token=String(code).trim();try{await refresh();sessionStorage.setItem(sessionKey,token);$('gate').hidden=true;$('app').hidden=false;$('logout').hidden=false;$('loginError').textContent=''}catch(e){token='';$('loginError').textContent=e.message}}
$('login').onsubmit=async e=>{e.preventDefault();const button=e.target.querySelector('button');button.disabled=true;await login(new FormData(e.target).get('token'));e.target.reset();button.disabled=false};
$('logout').onclick=()=>{token='';prices=[];costs=[];bookings=[];editing=null;sessionStorage.removeItem(sessionKey);$('app').hidden=true;$('logout').hidden=true;$('gate').hidden=false;$('tourList').replaceChildren();$('bookMetrics').replaceChildren();$('summary').replaceChildren();if($('edit').open)$('edit').close()};
$('refresh').onclick=async()=>{if(busy)return;busy=true;$('refresh').disabled=true;try{await refresh()}catch(e){note('Actualisation impossible : '+e.message,true)}finally{busy=false;$('refresh').disabled=false}};
const stat=(label,value,detail='',negative=false)=>'<div class="stat"><small>'+esc(label)+'</small><strong class="'+(negative?'loss':'')+'">'+esc(value)+'</strong><span>'+esc(detail)+'</span></div>';
const lookup=id=>({price:prices.find(p=>p.tour_id===id)||{amount:null,unit:'person'},cost:costs.find(c=>c.tour_id===id)||{supplier_amount:null,supplier_currency:'EUR',fx_units_per_eur:null,cost_unit:'person',additional_eur:0,benchmark_eur:null,benchmark_unit:'unknown'}});
function render(){
 const b=bookingSummary(bookings);
 $('bookMetrics').innerHTML=stat('Montants confirmés / terminés',b.knownSales?money(b.sales):'—',b.knownSales+' / '+b.count+' dossiers chiffrés')+stat('Coûts directs renseignés',b.covered?money(b.costs):'—',b.covered+' / '+b.count+' dossiers complets')+stat('Marge brute estimée',b.covered?money(b.margin):'—','Sur '+b.covered+' dossier(s) complets',b.margin<0);
 const rows=tours.map(t=>{const {price,cost}=lookup(t.id);return {t,price,cost,e:estimate(price,cost)}});
 const missing=rows.filter(r=>r.e.margin===null).length,risk=rows.filter(r=>r.e.margin!==null&&r.e.margin<=0).length;
 $('summary').innerHTML=stat('À compléter',missing+' / '+rows.length)+stat('Marge nulle / négative',String(risk),'À contrôler',risk>0)+stat('Marge positive',String(rows.length-missing-risk));
 const q=$('search').value.toLowerCase(),f=$('filter').value;
 const matches=rows.filter(({t,cost,e})=>[t.name,t.cat,cost.benchmark_name].join(' ').toLowerCase().includes(q)&&(f==='all'||f==='missing'&&e.margin===null||f==='risk'&&e.margin!==null&&e.margin<=0||f==='ok'&&e.margin!==null&&e.margin>0));
 $('tourList').innerHTML=matches.length?matches.map(({t,price,cost,e})=>'<article class="commercial-row '+(e.margin!==null&&e.margin<=0?'risk':'')+'"><div><b>'+esc(t.name)+'</b><small>'+esc(t.cat)+'</small></div><div><small>Prix public / '+unit(price.unit)+'</small><b>'+esc(price.amount===null?'Sur demande':money(e.sale))+'</b></div><div><small>Coût direct / '+unit(cost.cost_unit)+'</small><b>'+esc(money(e.costEUR))+'</b><small>'+esc(!e.comparable?'Unités différentes':'')+'</small></div><div><small>Marge estimée</small><b class="'+(e.margin===null?'unknown':e.margin<=0?'loss':'gain')+'">'+esc(e.margin===null?'—':money(e.margin)+' · '+percent(e.marginPercent))+'</b><small>'+esc(cost.benchmark_eur!==null?cost.benchmark_name+' : '+money(cost.benchmark_eur)+' · '+unit(cost.benchmark_unit)+(cost.benchmark_date?' · '+cost.benchmark_date:'')+(e.delta!==null?' · Écart '+money(e.delta):' · Non comparable'):'Pas de relevé concurrent')+'</small></div><button class="btn outline" data-edit="'+esc(t.id)+'">Modifier</button></article>').join(''):'<p class="muted" style="padding:15px">Aucun résultat.</p>';
}
$('search').oninput=$('filter').onchange=render;
const fields=['supplier_amount','supplier_currency','fx_units_per_eur','cost_unit','additional_eur','benchmark_eur','benchmark_unit','benchmark_name','benchmark_url','benchmark_date','benchmark_note'];
const number=v=>v===''||v===undefined||v===null?null:Number(v);
function readForm(){const f=new FormData(form);return {tour_id:editing,updated_at:lookup(editing).cost.updated_at,supplier_amount:number(f.get('supplier_amount')),supplier_currency:f.get('supplier_currency'),fx_units_per_eur:number(f.get('fx_units_per_eur')),cost_unit:f.get('cost_unit'),additional_eur:number(f.get('additional_eur')),benchmark_eur:number(f.get('benchmark_eur')),benchmark_unit:f.get('benchmark_unit'),benchmark_name:f.get('benchmark_name'),benchmark_url:f.get('benchmark_url'),benchmark_date:f.get('benchmark_date')||null,benchmark_note:f.get('benchmark_note')}}
function renderEstimate(){
 const d=readForm(),price=lookup(editing).price;
 $('fxLabel').hidden=d.supplier_currency==='EUR';
 const simulation=number(form.elements.simulation.value),e=estimate(price,d,simulation);
 const text=e.margin===null?(!e.comparable?'Coût et prix avec des unités différentes : impossible de comparer.':e.costEUR===null?'Coût ou taux de conversion à compléter.':'Renseigner un prix public ou simuler un prix.'):describe(e)+' : '+money(e.margin)+' ('+percent(e.marginPercent)+')';
 $('estimate').textContent=text;$('estimate').classList.toggle('loss',e.margin!==null&&e.margin<=0)
}
$('tourList').onclick=e=>{const btn=e.target.closest('[data-edit]');if(!btn)return;editing=btn.dataset.edit;const {price,cost}=lookup(editing);$('tourTitle').textContent=tours.find(t=>t.id===editing).name;$('publicPrice').textContent='Prix public : '+(price.amount===null?'Sur demande':money(price.amount)+' / '+unit(price.unit));for(const key of fields){form.elements[key].value=cost[key]??''}form.elements.simulation.value='';$('error').textContent='';renderEstimate();$('edit').showModal()};
form.oninput=renderEstimate;form.onchange=renderEstimate;
$('close').onclick=$('cancel').onclick=()=>$('edit').close();
form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button[type=submit]');b.disabled=true;$('error').textContent='';try{const result=await request('PATCH',readForm());costs=costs.map(c=>c.tour_id===editing?result.cost:c);$('edit').close();render();note('Coûts et relevé enregistrés. Aucun tarif public modifié.')}catch(err){$('error').textContent=err.message}finally{b.disabled=false}};
const saved=sessionStorage.getItem(sessionKey);if(saved)login(saved);
