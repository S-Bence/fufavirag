import {normalizeNotice} from '../../assets/notice-model-v45.js';
const ORIGIN='https://fufavirag-test.pages.dev';
const KEY='notice-v45';
function response(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
async function authorized(request){
 const auth=request.headers.get('Authorization')||'';
 if(!/^Bearer [A-Za-z0-9_\-]{10,512}$/.test(auth))return false;
 const headers={Authorization:auth,Accept:'application/vnd.github+json','User-Agent':'FuFaVirag-Notice','X-GitHub-Api-Version':'2022-11-28'};
 const user=await fetch('https://api.github.com/user',{headers});
 if(!user.ok)return false;
 const identity=await user.json();
 // Initial test: only the verified repository owner may change notices.
 if(identity.id!==178099783)return false;
 const repo=await fetch('https://api.github.com/repos/S-Bence/fufavirag',{headers});
 if(!repo.ok)return false;
 const data=await repo.json();
 return data.permissions?.push===true;
}
export async function onRequest({request,env}){
 if(!['GET','PUT'].includes(request.method))return response({error:'Nem támogatott művelet.'},405);
 if(request.method==='PUT'&&request.headers.get('Origin')!==ORIGIN)return response({error:'Nem engedélyezett tesztoldal.'},403);
 if(!env.FFV_NOTICE_TEST)return response({error:'A teszt KV-adattároló még nincs beállítva.'},503);
 try{
  if(request.method==='GET'){
   const stored=await env.FFV_NOTICE_TEST.get(KEY,'json');
   return response({notice:stored===null?null:normalizeNotice(stored)});
  }
  if(!await authorized(request))return response({error:'A mentéshez S-Bence GitHub-hozzáférés szükséges.'},403);
  if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||''))return response({error:'JSON szükséges.'},415);
  const reader=request.body?.getReader();if(!reader)return response({error:'Hiányzó adatok.'},400);
  const decoder=new TextDecoder();let raw='',size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>8192){await reader.cancel();return response({error:'Túl nagy kérés.'},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();
  let notice;try{notice=normalizeNotice(JSON.parse(raw));}catch(e){return response({error:e.message},400);}
  await env.FFV_NOTICE_TEST.put(KEY,JSON.stringify(notice));
  return response({notice});
 }catch{return response({error:'Az értesítésszolgáltatás átmenetileg nem elérhető.'},503);}
}
