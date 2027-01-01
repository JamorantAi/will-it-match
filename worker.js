// Cloudflare Worker proxy: Clothsy key stays in Worker secret CLOTHSY_API_KEY.
// POST multipart {person(file), garmentUrl, title, consent=true} -> {resultUrl, aiGenerated:true}
const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
export default{async fetch(req,env){
 if(req.method==='OPTIONS')return new Response(null,{headers:CORS});
 if(req.method!=='POST')return Response.json({error:'POST only'},{status:405,headers:CORS});
 const fd=await req.formData().catch(()=>null);
 const person=fd&&fd.get('person'),garment=fd&&fd.get('garment'),title=(fd&&fd.get('title'))||'garment';
 if(!person||!garment||fd.get('consent')!=='true')
  return Response.json({error:'person file, garment file and consent=true required'},{status:400,headers:CORS});
 const base='https://api.clothsyai.fabricvton.com/api/v1';
 const auth={Authorization:`Bearer ${env.CLOTHSY_API_KEY}`};
 const up=new FormData();up.append('file',person,'person.jpg');
 const upRes=await fetch(`${base}/images`,{method:'POST',headers:auth,body:up});
 const upJson=await upRes.json().catch(()=>({}));
 if(!upRes.ok||!upJson.id)return Response.json({error:'photo upload failed',detail:upJson},{status:502,headers:CORS});
 const up2=new FormData();up2.append('file',garment,'garment.jpg');
 const up2Res=await fetch(`${base}/images`,{method:'POST',headers:auth,body:up2});
 const up2Json=await up2Res.json().catch(()=>({}));
 if(!up2Res.ok||!up2Json.id)return Response.json({error:'garment upload failed',detail:up2Json},{status:502,headers:CORS});
 const start=await fetch(`${base}/tryons/sync`,{method:'POST',
  headers:{...auth,'Content-Type':'application/json','Idempotency-Key':crypto.randomUUID()},
  body:JSON.stringify({personImageId:upJson.id,garmentImageId:up2Json.id,title,consent:true})});
 let job=await start.json().catch(()=>({}));
 if(start.status===202&&job.id){
  for(let i=0;i<25;i++){await new Promise(r=>setTimeout(r,3000));
   const poll=await fetch(`${base}/tryons/${job.id}`,{headers:auth});
   job=await poll.json().catch(()=>({}));
   if(job.status==='success'||job.status==='failed')break;}}
 if(job.status==='success'&&job.resultUrl)
  return Response.json({resultUrl:job.resultUrl,aiGenerated:true},{headers:CORS});
 return Response.json({error:'try-on failed',detail:job},{status:502,headers:CORS});
}};
