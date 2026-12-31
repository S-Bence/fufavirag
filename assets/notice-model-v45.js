// V45: shared notice schema and Budapest calendar logic.
export const DEFAULT_NOTICE=Object.freeze({
 enabled:true,title:'Ünnepi nyitvatartás',
 message:'December 31-én 14:00 óráig tartunk nyitva. Január 1–13. között zárva tartunk. Január 14-től ismét szeretettel várjuk Önöket!',
 greeting:'Boldog új évet kívánunk!',start:'2026-12-30',end:'2027-01-14',style:'green'
});
export function validDate(s){
 if(typeof s!=='string'||!/^20\d{2}-\d{2}-\d{2}$/.test(s))return false;
 const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
}
export function normalizeNotice(n){
 if(!n||typeof n!=='object'||Array.isArray(n)||typeof n.enabled!=='boolean')throw Error('Érvénytelen értesítés.');
 const out={enabled:n.enabled};
 for(const [k,max] of [['title',100],['message',600],['greeting',120]]){
  if(typeof n[k]!=='string'||n[k].trim().length>max)throw Error('Érvénytelen vagy túl hosszú szöveg.');
  out[k]=n[k].trim();
 }
 if(out.enabled&&!out.message)throw Error('Az értesítés szövege kötelező.');
 for(const k of ['start','end']){
  if(!validDate(n[k]))throw Error('Érvényes kezdő- és záródátum szükséges.');
  out[k]=n[k];
 }
 if(out.start>=out.end)throw Error('Az eltűnés napja a kezdőnap után legyen.');
 if(!['green','light','gold'].includes(n.style))throw Error('Ismeretlen megjelenés.');
 out.style=n.style;return out;
}
const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Budapest',year:'numeric',month:'2-digit',day:'2-digit'});
export function budapestDay(now=Date.now()){
 const p=Object.fromEntries(fmt.formatToParts(new Date(now)).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;
}
export function isVisible(n,now=Date.now()){
 const day=budapestDay(now);return n.enabled&&day>=n.start&&day<n.end;
}
export function nextMidnight(now=Date.now()){
 const day=budapestDay(now);let low=now,high=now+27*3600000;
 while(high-low>1){const mid=Math.floor((high+low)/2);if(budapestDay(mid)===day)low=mid;else high=mid;}
 return high;
}
