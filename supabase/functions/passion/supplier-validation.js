const ids=new Set(['orange','dolphin','safari','louxor','caire','prive','mahmya','giftun','abu','ozirea','speedboat','quad','buggy','montgolfiere','ville','spa','taxi','arrivee']);
export const supplierFields='tour_id,supplier_amount,supplier_currency,cost_unit,updated_at';
export function validateSupplier(b,current,now=new Date().toISOString()){
 const amount=b?.supplier_amount;
 if(!b||!ids.has(b.tour_id)||!['EUR','EGP','USD'].includes(b.supplier_currency)||!['person','group'].includes(b.cost_unit)||!(amount===null||(typeof amount==='number'&&Number.isFinite(amount)&&amount>=0&&amount<=10000000&&Math.abs(Math.round(amount*100)-amount*100)<1e-5)))throw Error('invalid_supplier');
 if(!current||typeof b.updated_at!=='string'||b.updated_at!==current.updated_at)throw Error('supplier_conflict');
 // Do not let field staff set exchange rates, competitor data, extra costs or margins.
 // A changed currency invalidates any old conversion rate; EUR is always 1.
 const clean={supplier_amount:amount,supplier_currency:b.supplier_currency,cost_unit:b.cost_unit,updated_at:now};
 if(b.supplier_currency==='EUR')clean.fx_units_per_eur=1;
 else if(b.supplier_currency!==current.supplier_currency)clean.fx_units_per_eur=null;
 return clean;
}
