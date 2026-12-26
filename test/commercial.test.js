import {test} from 'node:test';
import assert from 'node:assert/strict';
import {estimate,bookingSummary} from '../public/commercial-calc.js';
import {validateCommercial} from '../supabase/functions/passion/commercial-validation.js';
import {validate} from '../lib/validation.js';
const price={amount:30,unit:'person'};
const cost={tour_id:'orange',supplier_amount:1000,supplier_currency:'EGP',fx_units_per_eur:50,cost_unit:'person',additional_eur:2,benchmark_eur:35,benchmark_unit:'person',benchmark_name:'Reference',benchmark_date:'2026-12-27',benchmark_url:'https://example.com/',benchmark_note:''};
test('commercial estimated margin and comparison use supplied rates and matched units only',()=>{
 let e=estimate(price,cost);assert.equal(e.costEUR,22);assert.equal(e.margin,8);assert.ok(Math.abs(e.marginPercent-26.6666667)<1e-5);assert.equal(e.delta,-5);
 assert.equal(estimate(price,cost,20).margin,-2);
 assert.equal(estimate(price,{...cost,cost_unit:'group'}).margin,null);
 assert.equal(estimate(price,{...cost,fx_units_per_eur:null}).margin,null);
 assert.equal(estimate(price,{...cost,supplier_amount:null}).margin,null);
 assert.equal(estimate({...price,amount:null},cost).margin,null);
 assert.equal(estimate(price,{...cost,benchmark_unit:'unknown'}).delta,null);
});
test('booking summary excludes incomplete and cancelled records from estimated gross margin',()=>{
 const s=bookingSummary([{status:'Confirmée',amount:120,direct_cost_eur:80},{status:'Terminée',amount:150,direct_cost_eur:null},{status:'Annulée',amount:100,direct_cost_eur:10},{status:'Nouvelle',amount:100,direct_cost_eur:20},{status:'Confirmée',amount:null,direct_cost_eur:10}]);
 assert.deepEqual(s,{count:3,knownSales:2,sales:270,covered:1,coveredSales:120,costs:80,margin:40});
});
test('commercial input validates costs, currency and comparison metadata; unknown units allowed',()=>{
 assert.equal(validateCommercial({...cost,benchmark_unit:'unknown'}).benchmark_unit,'unknown');
 assert.equal(validateCommercial({...cost,supplier_currency:'EUR'}).fx_units_per_eur,1);
 assert.throws(()=>validateCommercial({...cost,supplier_amount:-1}));
 assert.throws(()=>validateCommercial({...cost,benchmark_name:''}));
 assert.throws(()=>validateCommercial({...cost,benchmark_url:'javascript:alert(1)'}));
 assert.throws(()=>validateCommercial({...cost,benchmark_date:'2026-02-31'}));
});
test('owner direct cost validates and public request strips private cost',()=>{
 const b={name:'Fixture',email:'f@example.invalid',phone:'+20100000000',arrival:'2099-01-01',departure:'2099-01-08',adults:2,children:0,style:'Petit groupe',tours:['orange'],consent:true,status:'Confirmée',amount:100,direct_cost_eur:60};
 assert.equal(validate(b,true).direct_cost_eur,60);
 assert.equal(validate(b,false).direct_cost_eur,undefined);
 assert.throws(()=>validate({...b,direct_cost_eur:-1},true));
});
