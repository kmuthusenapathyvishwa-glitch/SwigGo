import test from 'node:test';import assert from 'node:assert/strict';import {minutes,gaps,validateSchedule,quote,sharedFee,recommend,canTransition,email,password,dateKey} from '../server/core.mjs';
test('strict times',()=>{assert.equal(minutes('12:30'),750);assert.throws(()=>minutes('24:00'));assert.throws(()=>minutes('9:00'))});
test('find free period',()=>assert.deepEqual(gaps([{day:1,name:'ML',start:'09:00',end:'12:30'},{day:1,name:'Go',start:'13:15',end:'15:00'}],1),[{day:1,start:'12:30',end:'13:15',duration:45}]));
test('overlap rejected',()=>assert.throws(()=>validateSchedule([{day:1,start:'09:00',end:'10:00'},{day:1,start:'09:30',end:'11:00'}])));
test('integer money and sharing',()=>{assert.equal(sharedFee(10),1350);assert.equal(sharedFee(2),3500);assert.equal(quote(11900,2,1350),25150);assert.throws(()=>quote(100,0,0))});
test('filter unavailable, budget, duration, vegan preference',()=>{let base={available:true,price_paise:1000,prep_minutes:5,wait_minutes:2,vegetarian:true};assert.deepEqual(recommend([base,{...base,available:false},{...base,price_paise:2000},{...base,wait_minutes:20},{...base,vegetarian:false}],{budget:1500,duration:10,vegetarian:true}),[base])});
test('order transitions',()=>{assert(canTransition('payment_pending','confirmed'));assert(!canTransition('payment_pending','completed'));assert(!canTransition('completed','cancelled'))});
test('auth validation',()=>{assert.equal(email(' A@B.COM '),'a@b.com');assert.throws(()=>email('bad'));assert.throws(()=>password('short'));assert.equal(password('long password'),'long password')});
test('valid calendar dates',()=>{assert.equal(dateKey('2026-12-22'),'2026-12-22');assert.throws(()=>dateKey('2026-02-31'))});
