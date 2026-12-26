import {timingSafeEqual} from 'node:crypto';
import {validate} from '../lib/validation.js';
const config=()=>({url:process.env.SUPABASE_URL,key:process.env.SUPABASE_SERVICE_ROLE_KEY,secret:process.env.STAFF_ACCESS_TOKEN});
function same(a,b){if(!a||!b)return false;const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
function json(res,status,body){res.status(status).json(body)}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');const {url,key,secret}=config(),configured=Boolean(url&&key&&secret&&secret.length>=24);
 const method=req.method,auth=req.headers.authorization;
 if(method==='GET'&&!auth)return json(res,200,{configured});
 if(!configured)return json(res,503,{error:'Base partagée non configurée.'});
 const staff=same(auth?.replace(/^Bearer /,''),secret);if(method!=='POST'&&!staff)return json(res,401,{error:'Code d’accès incorrect.'});
 if(!['GET','POST','PUT','PATCH'].includes(method))return json(res,405,{error:'Méthode non autorisée.'});
 if(method!=='GET'&&(!String(req.headers['content-type']||'').includes('application/json')))return json(res,415,{error:'Format JSON requis.'});
 try{
 let body=req.body;if(typeof body==='string')body=JSON.parse(body);
 const table=url.replace(/\/$/,'')+'/rest/v1/travel_requests',headers={apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'};
 let target=table,options={headers,method:'GET'};if(method==='GET')target+='?select=*&order=created_at.desc&limit=1000';
 else {let clean;try{clean=validate(body,method!=='POST')}catch(e){return json(res,400,{error:e.message})}
 if(method==='PATCH'){if(!/^[a-f0-9-]{36}$/i.test(body.id||''))return json(res,400,{error:'Référence invalide.'});target+='?id=eq.'+encodeURIComponent(body.id);options={headers,method:'PATCH',body:JSON.stringify(clean)}}
 else options={headers,method:'POST',body:JSON.stringify(clean)}}
 const result=await fetch(target,options);if(!result.ok){console.error('Database operation failed:',result.status);return json(res,502,{error:'Impossible d’enregistrer ou de consulter les demandes.'})}const rows=await result.json();if(method==='GET')return json(res,200,{requests:rows});if(!rows.length)return json(res,404,{error:'Dossier introuvable.'});return json(res,method==='PATCH'?200:201,{id:rows[0].id});
 }catch(e){console.error('Requests API error',e?.name);return json(res,500,{error:'Service indisponible. Réessayez.'})}
}
