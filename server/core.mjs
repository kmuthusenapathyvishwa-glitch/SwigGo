export const languageCodes = ['en','hi','kn','ta','te','ml','bn','mr'];
export const fail = (status, message) => Object.assign(new Error(message),{status});
export function str(x,label,max=120){if(typeof x!=='string'||!x.trim()||x.trim().length>max)throw fail(400,'Invalid '+label);return x.trim()}
export function integer(x,label,min,max){if(!Number.isInteger(x)||x<min||x>max)throw fail(400,'Invalid '+label);return x}
export function email(x){const v=str(x,'email',254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))throw fail(400,'Invalid email');return v}
export function password(x){if(typeof x!=='string'||x.length<12||Buffer.byteLength(x)>72)throw fail(400,'Password must be at least 12 characters and at most 72 bytes');return x}
export function minutes(t){if(typeof t!=='string'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t))throw fail(400,'Invalid time');return Number(t.slice(0,2))*60+Number(t.slice(3))}
export function time(t){return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
export function period(x){const day=integer(x.day,'day',1,7),start=minutes(x.start),end=minutes(x.end);if(start>=end)throw fail(400,'End time must be after start');return {day,start,end,name:str(x.name||'Break','name',80)}}
export function validateSchedule(rows){if(!Array.isArray(rows)||rows.length>200)throw fail(400,'Invalid schedule');const sorted=rows.map(period).sort((a,b)=>a.day-b.day||a.start-b.start);for(let i=1;i<sorted.length;i++)if(sorted[i].day===sorted[i-1].day&&sorted[i].start<sorted[i-1].end)throw fail(400,'Overlapping classes');return sorted}
export function gaps(rows,day,min=15){integer(day,'day',1,7);const list=validateSchedule(rows).filter(x=>x.day===day);return list.slice(1).flatMap((x,i)=>x.start-list[i].end>=min?[{day,start:time(list[i].end),end:time(x.start),duration:x.start-list[i].end}]:[])}
export function recommend(items,{budget,duration,vegetarian=false}){return items.filter(i=>i.available&&i.price_paise<=budget&&i.prep_minutes+i.wait_minutes<=duration&&(!vegetarian||i.vegetarian)).sort((a,b)=>a.prep_minutes+a.wait_minutes-b.prep_minutes-b.wait_minutes||a.price_paise-b.price_paise)}
export function quote(price,qty,fee){integer(price,'price',0,10000000);integer(qty,'quantity',1,10);integer(fee,'fee',0,100000);return price*qty+fee}
export function sharedFee(count){return Math.min(3500,Math.ceil(13500/integer(count,'participants',1,100)))}
export function canTransition(from,to){return ({payment_pending:['confirmed','payment_failed','cancelled'],confirmed:['preparing','cancelled'],preparing:['ready'],ready:['completed'],completed:[],cancelled:[],payment_failed:[],refunded:[]}[from]||[]).includes(to)}
export const dateKey=x=>{if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||Number.isNaN(Date.parse(x))||new Date(x).toISOString().slice(0,10)!==x)throw fail(400,'Invalid date');return x};
