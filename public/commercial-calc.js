const number=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v));
export function estimate(price,cost,simulation=null){
 const sale=simulation!==null?Number(simulation):number(price?.amount)?Number(price.amount):null;
 const supplier=number(cost?.supplier_amount)?Number(cost.supplier_amount):null;
 const rate=cost?.supplier_currency==='EUR'?1:number(cost?.fx_units_per_eur)?Number(cost.fx_units_per_eur):null;
 const comparable=price?.unit===cost?.cost_unit;
 const costEUR=supplier!==null&&rate&&rate>0&&number(cost?.additional_eur)?supplier/rate+Number(cost.additional_eur):null;
 const margin=comparable&&sale!==null&&sale>0&&costEUR!==null?sale-costEUR:null;
 const benchmark=number(cost?.benchmark_eur)&&price?.unit===cost?.benchmark_unit?Number(cost.benchmark_eur):null;
 return {sale,costEUR,comparable,margin,marginPercent:margin!==null?margin/sale*100:null,benchmark,delta:sale!==null&&benchmark!==null?sale-benchmark:null};
}
export function bookingSummary(rows){
 const valid=rows.filter(r=>['Confirmée','Terminée'].includes(r.status));
 const quoted=valid.filter(r=>number(r.amount));
 const complete=quoted.filter(r=>number(r.direct_cost_eur));
 const sum=(arr,key)=>arr.reduce((s,r)=>s+Number(r[key]),0);
 return {count:valid.length,knownSales:quoted.length,sales:sum(quoted,'amount'),covered:complete.length,coveredSales:sum(complete,'amount'),costs:sum(complete,'direct_cost_eur'),margin:sum(complete,'amount')-sum(complete,'direct_cost_eur')};
}
