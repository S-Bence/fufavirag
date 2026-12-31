/* V45 – remote notice; V44 remains available if the test API is unavailable. */
(function(){
 'use strict';
 const notice=document.getElementById('ffv-holiday-notice');if(!notice)return;
 const start=Date.parse('2026-12-30T00:00:00+01:00'),end=Date.parse('2027-01-14T00:00:00+01:00');
 let timer;
 function fallback(){const now=Date.now();notice.hidden=!(now>=start&&now<end);clearTimeout(timer);const next=now<start?start:now<end?end:null;if(next!==null)timer=setTimeout(fallback,Math.min(next-now,2147483647));}
 fallback();
 // Safety: this version only contacts the isolated test Pages endpoint.
 if(location.origin!=='https://fufavirag-test.pages.dev')return;
 import('./notice-model-v45.js').then(model=>{
  let current=null,loading=false,poll;
  function refresh(){if(!current){fallback();return;}clearTimeout(timer);notice.hidden=!model.isVisible(current);timer=setTimeout(refresh,Math.min(model.nextMidnight()-Date.now()+25,2147483647));}
  function apply(n){
   current=n;notice.dataset.style=n.style;
   for(const [suffix,field] of [['title','title'],['hours','message'],['greeting','greeting']]){
    const node=notice.querySelector('.ffv-holiday-notice__'+suffix);node.textContent=n[field];node.hidden=!n[field];
   }
   notice.setAttribute('aria-label',n.title||'Üzleti értesítés');refresh();
  }
  async function load(){
   if(loading||document.hidden)return;loading=true;
   const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),5000);
   try{const r=await fetch('/api/notice',{cache:'no-store',signal:ctrl.signal});if(!r.ok)throw Error();const payload=await r.json();if(payload.notice!==null)apply(model.normalizeNotice(payload.notice));}catch{}finally{clearTimeout(timeout);loading=false;refresh();clearTimeout(poll);poll=setTimeout(load,120000);}
  }
  function resume(){refresh();load();}
  window.addEventListener('pageshow',resume);window.addEventListener('focus',resume);document.addEventListener('visibilitychange',resume);load();
 }).catch(()=>{});
})();
