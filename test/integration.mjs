// Run only against an isolated development database and running server.
// Requires DEV_SKIP_EMAIL_VERIFICATION=true. Never point this at production.
import assert from 'node:assert/strict';
const origin=process.env.TEST_ORIGIN||'http://localhost:3000';
let cookie='';
async function request(path,method='GET',body,status=200){const r=await fetch(origin+'/api'+path,{method,headers:{'Content-Type':'application/json',Origin:origin,...(cookie?{Cookie:cookie}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});const result=await r.json();assert.equal(r.status,status,JSON.stringify(result));const set=r.headers.get('set-cookie');if(set)cookie=set.split(';')[0];return result}
const email='test-'+crypto.randomUUID()+'@example.invalid',password='unique development pass';
try{
await request('/health');
await request('/me','GET',undefined,401);
await request('/auth/register','POST',{email,password,confirmPassword:password,name:'Integration test',college:'Test campus',campus:'Test campus'},201);
await request('/auth/login','POST',{email,password});
const profile=await request('/me');assert.equal(profile.email,email);
await request('/timetable','PUT',{classes:[{day:1,name:'A',start:'09:00',end:'10:00'},{day:1,name:'B',start:'11:00',end:'12:00'}]});
let t=await request('/timetable');assert.equal(t.gaps[0].duration,60);
const slot=await request('/breaks','POST',{day:1,name:'Lunch',start:'12:00',end:'13:00'},201);
await request('/breaks/'+slot.id,'PUT',{day:1,name:'Lunch',start:'12:00',end:'13:30'});
await request('/breaks/'+slot.id,'DELETE');
const menu=await request('/food?budget=1000000&duration=1440');assert(menu.items.length);
const o=await request('/orders','POST',{foodId:menu.items[0].id,quantity:1,pickupPoint:'Main Gate'},201);
assert.equal(o.status,'payment_pending');
const p=await request('/orders/'+o.id+'/sandbox-payment','POST',{outcome:'success'});
assert.equal(p.status,'succeeded');
const repeat=await request('/orders/'+o.id+'/sandbox-payment','POST',{outcome:'success'});assert.equal(p.id,repeat.id);
const budget=await request('/budget');assert.equal(budget.daily,o.total_paise);
await request('/orders/'+o.id+'/cancel','POST',{});assert.equal((await request('/budget')).daily,0);
await request('/admin/summary','GET',undefined,403);
await request('/auth/logout','POST',{});await request('/me','GET',undefined,401);
await request('/auth/login','POST',{email,password});await request('/me','DELETE',{password});
console.log('Integration flow passed');
}catch(e){if(cookie){try{await request('/me','DELETE',{password})}catch{}}throw e}
