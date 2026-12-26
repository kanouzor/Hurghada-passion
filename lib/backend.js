// The project URL and publishable key are safe to expose. Database service keys
// remain in the Supabase Edge Function runtime; no customer data is cached.
const endpoint='https://suewqbfuyqqxdkmcbkin.supabase.co/functions/v1/passion';
const publishable='sb_publishable_k8NQwzrXaIfWK5McQjmktg_gptbLo5_';
export function proxy(resource){
 return async function(req,res){
  res.setHeader('Cache-Control','no-store');
  const headers={apikey:publishable,'Content-Type':'application/json'};
  const token=String(req.headers.authorization||'').replace(/^Bearer /,'').trim();
  if(token)headers['X-HP-Access']=token;
  try{
   const r=await fetch(endpoint+'?resource='+resource,{method:req.method,headers,...(req.method==='GET'||req.method==='HEAD'?{}:{body:typeof req.body==='string'?req.body:JSON.stringify(req.body||{})})});
   const content=await r.json();return res.status(r.status).json(content);
  }catch{return res.status(502).json({error:'Service indisponible. Réessayez.'})}
 }
}
