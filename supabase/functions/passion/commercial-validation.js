const ids=new Set(['orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','ville','spa','taxi','arrivee']);
const units=['person','group'];
const money=(v,max=100000,zero=true)=>v===null||typeof v==='number'&&Number.isFinite(v)&&v>=(zero?0:0.01)&&v<=max&&Math.abs(Math.round(v*100)-v*100)<1e-5;
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
export function validateCommercial(b){
 if(!b||!ids.has(b.tour_id)||!units.includes(b.cost_unit)||!['person','group','unknown'].includes(b.benchmark_unit)||!['EUR','EGP','USD'].includes(b.supplier_currency)||!money(b.supplier_amount,10000000)||!money(b.additional_eur)||b.additional_eur===null||!money(b.benchmark_eur,100000,false))throw Error('Montant ou unité invalide.');
 let rate=b.supplier_currency==='EUR'?1:b.fx_units_per_eur;
 if(rate!==null&&(typeof rate!=='number'||!Number.isFinite(rate)||rate<0.000001||rate>100000||Math.abs(Math.round(rate*1e6)-rate*1e6)>1e-4))throw Error('Taux de conversion invalide.');
 const name=clean(b.benchmark_name,120),url=clean(b.benchmark_url,800),date=b.benchmark_date||null;
 if(date!==null&&(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))throw Error('Date du relevé invalide.');
 if(b.benchmark_eur!==null&&(!name||!date))throw Error('Indique le concurrent et la date du relevé.');
 if(url){let parsed;try{parsed=new URL(url)}catch{}if(!parsed||!['https:','http:'].includes(parsed.protocol)||parsed.username||parsed.password)throw Error('Lien de comparaison invalide.')}
 return {supplier_amount:b.supplier_amount,supplier_currency:b.supplier_currency,fx_units_per_eur:rate,cost_unit:b.cost_unit,additional_eur:b.additional_eur,benchmark_eur:b.benchmark_eur,benchmark_unit:b.benchmark_unit,benchmark_name:name,benchmark_url:url,benchmark_date:date,benchmark_note:clean(b.benchmark_note,500),updated_at:new Date().toISOString()};
}
