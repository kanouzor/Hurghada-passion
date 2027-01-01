import {test} from 'node:test';import assert from 'node:assert/strict';import {validate} from '../lib/validation.js';
const d=n=>{const v=new Date();v.setDate(v.getDate()+n);return v.toISOString().slice(0,10)};
const sample={name:'Test Client',email:'test@example.invalid',phone:'+33000000000',arrival:d(2),departure:d(9),adults:2,children:0,style:'Petit groupe',tours:['orange'],consent:true};
test('public request secure defaults',()=>{let x=validate({...sample,status:'Confirmée',amount:3,schedule:{orange:d(3)}});assert.equal(x.status,'Nouvelle');assert.equal(x.amount,undefined);assert.equal(x.schedule,undefined)});
test('reject invalid dates, unknown tours, missing consent',()=>{for(const x of [{departure:d(0)},{tours:['x']},{consent:false},{adults:0}])assert.throws(()=>validate({...sample,...x}))});
test('staff itinerary and status',()=>{let x=validate({...sample,status:'Confirmée',schedule:{orange:d(3)},amount:120},true);assert.equal(x.schedule.orange,d(3));assert.throws(()=>validate({...sample,status:'Confirmée',schedule:{orange:d(12)},amount:120},true))});

test('new local activities are accepted by travel requests, for public and staff flows',()=>{const tours=['ville','spa','taxi'];assert.deepEqual(validate({...sample,tours}).tours,tours);assert.deepEqual(validate({...sample,tours,status:'Nouvelle',amount:null},true).tours,tours)});
