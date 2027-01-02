import {test} from 'node:test';
import assert from 'node:assert/strict';
test('private supplier endpoint shares only the quote, requires authentication and rejects stale writes without touching prices',async()=>{
 const originalFetch=globalThis.fetch,originalDeno=globalThis.Deno;
 let handle,role='field',cost={tour_id:'orange',supplier_amount:null,supplier_currency:'EUR',cost_unit:'person',updated_at:'2027-01-02T10:00:00+00:00'},patches=[];
 globalThis.Deno={env:{get:k=>k==='SUPABASE_URL'?'https://example.invalid':k==='SUPABASE_SERVICE_ROLE_KEY'?'test':undefined},serve:fn=>{handle=fn}};
 globalThis.fetch=async (url,options)=>{
  const u=new URL(url),path=u.pathname,select=u.searchParams.get('select')||'';
  if(path.endsWith('/team_access'))return Response.json([{role}]);
  if(path.endsWith('/travel_requests'))return Response.json([]);
  if(path.endsWith('/excursion_prices'))return Response.json([{tour_id:'orange',amount:26,unit:'person'}]);
  if(path.endsWith('/excursion_costs')){
   if(select.startsWith('tour_id,benchmark'))return Response.json([]);
   assert.equal(select,'tour_id,supplier_amount,supplier_currency,cost_unit,updated_at');
   if(options.method==='PATCH'){
    if(u.searchParams.get('updated_at')!=='eq.'+cost.updated_at)return Response.json([]);
    const patch=JSON.parse(options.body);patches.push(patch);cost={...cost,...patch};delete cost.fx_units_per_eur;
   }
   return Response.json([cost])
  }
  throw Error('unexpected route '+path)
 };
 try{
  await import('../supabase/functions/passion/index.js');
  const call=(resource,method,body,access=true)=>handle(new Request('https://example.invalid/?resource='+resource,{method,headers:{'Content-Type':'application/json',...(access?{'x-hp-access':'a'.repeat(32)}:{})},...(body?{body:JSON.stringify(body)}:{})}));
  const payload={tour_id:'orange',supplier_amount:500,supplier_currency:'EGP',cost_unit:'person',updated_at:cost.updated_at,additional_eur:999};
  assert.equal((await call('prices','PUT',payload,false)).status,401);
  let r=await call('prices','GET',null,false);assert.doesNotMatch(JSON.stringify(await r.json()),/supplier/);
  r=await call('commercial','GET');assert.equal(r.status,403);
  r=await call('prices','PUT',payload);assert.equal(r.status,200);assert.equal((await r.json()).supplier_cost.supplier_amount,500);assert.equal(patches.length,1);assert.equal(patches[0].additional_eur,undefined);
  r=await call('prices','PUT',payload);assert.equal(r.status,409);assert.equal(patches.length,1);
  r=await call('field','GET');const data=await r.json();assert.equal(data.supplier_costs[0].supplier_amount,500);assert.doesNotMatch(JSON.stringify(data),/additional_eur|benchmark_note|direct_cost_eur/);
 }finally{globalThis.fetch=originalFetch;if(originalDeno===undefined)delete globalThis.Deno;else globalThis.Deno=originalDeno}
});
