import {validate} from './validation.js';
import {validateMeeting} from './meeting-validation.js';
import {validateSupplier,supplierFields} from './supplier-validation.js';
import {validateCommercial} from './commercial-validation.js';
import {validateDraft} from './marketing.js';
import {identify,offerState,validateOffer,validateReview} from './offer-validation.js';
import {proposalToken,createToken,hashToken,snapshot,expiryDate,carnetSnapshot,carnetExpiry,carnetView} from './proposal.js';
const url=Deno.env.get('SUPABASE_URL');
const legacy=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
let secret;
try{secret=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}').default}catch{}
const dbKey=secret||legacy;
const baseHeaders={apikey:dbKey,'Content-Type':'application/json',...(secret?{}:{Authorization:'Bearer '+legacy})};
const priceIds=new Set(['orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','ville','spa','taxi','arrivee']);
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const fieldSelect='id,name,phone,hotel,hotel_room,arrival,departure,adults,children,tours,schedule,status,meeting_details';
function json(status,body){return new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}
async function db(path,method='GET',body,prefer='return=representation'){const r=await fetch(url+'/rest/v1/'+path,{method,headers:{...baseHeaders,Prefer:prefer},...(body===undefined?{}:{body:JSON.stringify(body)})});if(!r.ok){console.error('Database operation status '+r.status);throw Error('Database operation failed.')}return await r.json()}
async function roleFor(req){const token=req.headers.get('x-hp-access')||'';if(!/^[A-Za-z0-9_-]{24,64}$/.test(token))return null;const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join('');const rows=await db('team_access?select=role&enabled=eq.true&token_hash=eq.'+hash+'&limit=1');return rows[0]?.role||null}
async function bodyFor(req){if(!(req.headers.get('content-type')||'').includes('application/json'))throw Error('Format JSON requis.');let raw=await req.text();if(raw.length>16000)throw Error('Données invalides.');return JSON.parse(raw)}
const getSettings=async()=>((await db('hp_settings?id=eq.1&select=accepting_requests'))[0]||{accepting_requests:false});
const limit=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
Deno.serve(async req=>{
 try{
  if(!url||!dbKey)return json(503,{error:'Base partagée non configurée.'});
  const resource=new URL(req.url).searchParams.get('resource'),method=req.method;
  if(resource==='prices'&&method==='GET')return json(200,{prices:await db('excursion_prices?select=tour_id,amount,unit&order=tour_id')});
  if(resource==='requests'&&method==='GET'&&!req.headers.get('x-hp-access'))return json(200,{configured:true,...await getSettings()});
  if(resource==='requests'&&method==='POST'){
    if(!(await getSettings()).accepting_requests)return json(403,{error:'Les demandes publiques ne sont pas encore ouvertes.'});
    let clean;try{clean=validate(await bodyFor(req),false)}catch(e){return json(400,{error:e.message})}
    let rows=await db('travel_requests','POST',clean);return json(201,{id:rows[0].id});
  }
  if(resource==='proposal'&&method==='POST'){
    let b;try{b=await bodyFor(req)}catch{return json(404,{error:'Lien indisponible.'})}
    if(!proposalToken(b.token))return json(404,{error:'Lien indisponible.'});
    const hash=await hashToken(b.token),now=encodeURIComponent(new Date().toISOString());
    const rows=await db('proposal_links?select=payload,expires_at,travel_requests(status,arrival,departure,adults,children,style,tours,schedule,meeting_details)&token_hash=eq.'+hash+'&revoked=is.false&expires_at=gt.'+now+'&limit=1');
    if(!rows.length)return json(404,{error:'Lien indisponible.'});
    const link=rows[0],proposal=link.payload?.kind==='carnet'?carnetView(link.travel_requests,link.payload):link.payload;
    return proposal?json(200,{proposal,expires_at:link.expires_at}):json(404,{error:'Lien indisponible.'});
  }
  const role=await roleFor(req);if(!role)return json(401,{error:'Code d’accès incorrect.'});
  if(resource==='offers'){
    const priceFields='tour_id,amount,unit';
    if(method==='GET'){
      const [prices,checks,settings]=await Promise.all([db('excursion_prices?select='+priceFields+'&order=tour_id'),db('excursion_checks?select=*&order=tour_id'),getSettings()]);
      return json(200,{role,accepting_requests:settings.accepting_requests,offers:checks.map(check=>{const price=prices.find(p=>p.tour_id===check.tour_id);return {...check,price,state:offerState(check,price)}})});
    }
    if(method==='PATCH'||method==='PUT'){
      // Owner approval is a separate, owner-only operation.
      if(method==='PUT'&&role!=='owner')return json(403,{error:'forbidden'});
      let b,id;try{b=await bodyFor(req);id=identify(b)}catch(e){return json(400,{error:'invalid_reference'})}
      const [checks,prices]=await Promise.all([db('excursion_checks?tour_id=eq.'+id+'&limit=1'),db('excursion_prices?select='+priceFields+'&tour_id=eq.'+id+'&limit=1')]);
      if(!checks.length||!prices.length)return json(404,{error:'not_found'});
      const check=checks[0],price=prices[0];if(check.revision!==b.revision)return json(409,{error:'conflict'});
      let clean;try{clean=method==='PATCH'?validateOffer(b,price,role):validateReview(b,check,price,role)}catch(e){return json(e.message==='conflict'||e.message==='price_changed'?409:400,{error:e.message})}
      const rows=await db('excursion_checks?tour_id=eq.'+id+'&revision=eq.'+b.revision,'PATCH',clean);
      if(!rows.length)return json(409,{error:'conflict'});
      const finalPrice=(await db('excursion_prices?select='+priceFields+'&tour_id=eq.'+id+'&limit=1'))[0]||price;
      return json(200,{offer:{...rows[0],price:finalPrice,state:offerState(rows[0],finalPrice)}});
    }
    return json(405,{error:'invalid_method'});
  }
  if(resource==='field'&&method==='GET'){
    // Field may read/write supplier quote, currency and unit; other commercial data stays owner-only.
    const [requests,benchmarks,supplier_costs]=await Promise.all([
      db('travel_requests?select='+fieldSelect+'&order=arrival.asc&limit=1000'),
      db('excursion_costs?select=tour_id,benchmark_eur,benchmark_unit,benchmark_name,benchmark_url,benchmark_date&benchmark_eur=not.is.null&order=tour_id').catch(()=>[]),
      db('excursion_costs?select='+supplierFields+'&order=tour_id')
    ]);
    return json(200,{role,requests,benchmarks,supplier_costs});
  }
  if(resource==='field'&&method==='PUT'){
    let params;try{params=validateMeeting(await bodyFor(req))}catch(e){return json(400,{error:'invalid_meeting'})}
    const result=await db('rpc/hp_save_meeting','POST',params);
    if(result.error)return json(result.error==='meeting_conflict'?409:result.error==='not_found'?404:400,{error:result.error});
    return json(200,{meetings:result.meetings});
  }
  if(resource==='field'&&method==='PATCH'){
    let b;try{b=await bodyFor(req)}catch(e){return json(400,{error:e.message})}
    if(!uuid.test(b.id||''))return json(400,{error:'Référence invalide.'});
    const rows=await db('travel_requests?id=eq.'+b.id+'&select='+fieldSelect,'PATCH',{hotel:limit(b.hotel,160),hotel_room:limit(b.hotel_room,30),phone:limit(b.phone,40)});
    return rows.length?json(200,{request:rows[0]}):json(404,{error:'Dossier introuvable.'});
  }
  if(resource==='prices'&&method==='PUT'){
    let b;try{b=await bodyFor(req)}catch{return json(400,{error:'invalid_supplier'})}
    if(!priceIds.has(b?.tour_id))return json(400,{error:'invalid_supplier'});
    const found=await db('excursion_costs?tour_id=eq.'+b.tour_id+'&select='+supplierFields+'&limit=1');
    if(!found.length)return json(404,{error:'not_found'});
    let clean;try{clean=validateSupplier(b,found[0])}catch(e){return json(e.message==='supplier_conflict'?409:400,{error:e.message})}
    const rows=await db('excursion_costs?tour_id=eq.'+b.tour_id+'&updated_at=eq.'+encodeURIComponent(found[0].updated_at)+'&select='+supplierFields,'PATCH',clean);
    return rows.length?json(200,{supplier_cost:rows[0]}):json(409,{error:'supplier_conflict'});
  }
  if(resource==='prices'&&method==='PATCH'){
    let b;try{b=await bodyFor(req)}catch(e){return json(400,{error:e.message})}
    if(!priceIds.has(b.tour_id)||!['person','group'].includes(b.unit)||!(b.amount===null||(typeof b.amount==='number'&&Number.isFinite(b.amount)&&b.amount>0&&b.amount<=100000&&Math.abs(Math.round(b.amount*100)-b.amount*100)<1e-7)))return json(400,{error:'Tarif invalide.'});
    const rows=await db('excursion_prices?tour_id=eq.'+b.tour_id+'&select=tour_id,amount,unit','PATCH',{amount:b.amount,unit:b.unit,updated_at:new Date().toISOString(),updated_by:role});
    return rows.length?json(200,{price:rows[0]}):json(404,{error:'Activité introuvable.'});
  }
  if(resource==='proposal'){
    if(role!=='owner')return json(403,{error:'Accès administrateur requis.'});
    let b;try{b=await bodyFor(req)}catch(e){return json(400,{error:e.message})}
    if(!uuid.test(b.request_id||''))return json(400,{error:'Référence invalide.'});
    if(method==='PUT'){
      const rows=await db('travel_requests?select=arrival,departure,adults,children,tours,schedule,style,amount,status&id=eq.'+b.request_id+'&limit=1');
      if(!rows.length)return json(404,{error:'Dossier introuvable.'});
      const now=new Date(),confirmed=rows[0].status==='Confirmée';let proposal;
      if(b.expected_kind&&b.expected_kind!==(confirmed?'carnet':'proposal'))return json(409,{error:'Le statut du séjour a changé. Rouvre le dossier avant de partager.'});
      try{proposal=confirmed?carnetSnapshot(rows[0],b,now):snapshot(rows[0],b,now)}catch(e){return json(400,{error:e.message})}
      const token=createToken(),expires_at=confirmed?carnetExpiry(rows[0].departure):expiryDate(now);
      await db('proposal_links?on_conflict=request_id','POST',{request_id:b.request_id,token_hash:await hashToken(token),payload:proposal,created_at:now.toISOString(),expires_at,revoked:false},'resolution=merge-duplicates,return=representation');
      return json(201,{token,expires_at,kind:confirmed?'carnet':'proposal'});
    }
    if(method==='PATCH'){
      if(b.action==='status'){const rows=await db('proposal_links?select=created_at,expires_at,revoked&request_id=eq.'+b.request_id+'&limit=1');return json(200,{active:!!(rows.length&&!rows[0].revoked&&Date.parse(rows[0].expires_at)>Date.now()),expires_at:rows[0]?.expires_at||null})}
      if(b.action==='revoke'){await db('proposal_links?request_id=eq.'+b.request_id,'PATCH',{revoked:true});return json(200,{active:false})}
    }
    return json(405,{error:'Méthode non autorisée.'});
  }
  if(resource==='marketing'){
    if(role!=='owner')return json(403,{error:'Accès administrateur requis.'});
    if(method==='GET')return json(200,{drafts:await db('marketing_drafts?select=*&order=planned_date.asc.nullslast,updated_at.desc&limit=500')});
    if(method==='PUT'||method==='PATCH'){
      let b,clean;try{b=await bodyFor(req);clean=validateDraft(b)}catch(e){return json(400,{error:e.message})}
      if(method==='PATCH'&&!uuid.test(b.id||''))return json(400,{error:'Référence invalide.'});
      const rows=await db('marketing_drafts'+(method==='PATCH'?'?id=eq.'+b.id:''),method==='PATCH'?'PATCH':'POST',clean);
      return rows.length?json(method==='PUT'?201:200,{draft:rows[0]}):json(404,{error:'Brouillon introuvable.'});
    }
    return json(405,{error:'Méthode non autorisée.'});
  }
  if(resource==='commercial'){
    if(role!=='owner')return json(403,{error:'Accès administrateur requis.'});
    if(method==='GET'){
      const [prices,costs,bookings]=await Promise.all([db('excursion_prices?select=tour_id,amount,unit&order=tour_id'),db('excursion_costs?select=*&order=tour_id'),db('travel_requests?select=id,status,amount,direct_cost_eur&status=in.(Confirmée,Terminée)&limit=1000')]);
      return json(200,{prices,costs,bookings});
    }
    if(method==='PATCH'){
      let b,clean;try{b=await bodyFor(req);clean=validateCommercial(b)}catch(e){return json(400,{error:e.message})}
      if(typeof b.updated_at!=='string'||!Number.isFinite(Date.parse(b.updated_at)))return json(409,{error:'Actualise Commercial avant de modifier les coûts.'});
      const rows=await db('excursion_costs?tour_id=eq.'+b.tour_id+'&updated_at=eq.'+encodeURIComponent(b.updated_at),'PATCH',clean);
      return rows.length?json(200,{cost:rows[0]}):json(409,{error:'Le coût a été modifié. Ferme et actualise avant de réessayer.'});
    }
  }
  if(resource==='requests'){
    if(role!=='owner')return json(403,{error:'Accès administrateur requis.'});
    if(method==='GET')return json(200,{requests:await db('travel_requests?select=*&order=created_at.desc&limit=1000')});
    if(method==='PUT'||method==='PATCH'){
      let b,clean;try{b=await bodyFor(req);clean=validate(b,true)}catch(e){return json(400,{error:e.message})}
      if(method==='PATCH'&&!uuid.test(b.id||''))return json(400,{error:'Référence invalide.'});
      const rows=await db('travel_requests'+(method==='PATCH'?'?id=eq.'+b.id:''),method==='PATCH'?'PATCH':'POST',clean);
      return rows.length?json(method==='PATCH'?200:201,{id:rows[0].id}):json(404,{error:'Dossier introuvable.'});
    }
  }
  return json(405,{error:'Méthode non autorisée.'});
 }catch(e){console.error('Passion API error:',e?.name);return json(500,{error:'Service indisponible. Réessayez.'})}
});
