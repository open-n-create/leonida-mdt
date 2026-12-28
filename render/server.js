import http from 'node:http';
import crypto from 'node:crypto';
const PORT=process.env.PORT||10000;
const first=['Marcus','Elena','Darius','Maya','Caleb','Rosa','Tyrone','Lena','Victor','Nina','Andre','Carmen','Jesse','Alina','Roman','Tessa'];
const last=['Vance','Morales','Kane','Delgado','Cross','Reyes','Holloway','Marsh','Vega','Stanton','Mercer','Alvarez','Boone','Castillo','Rourke','Navarro'];
const cars=[['Declasse','Granger','SUV'],['Vapid','Stanier','Sedan'],['Benefactor','Schafter','Sedan'],['Albany','Cavalcade','SUV'],['Bravado','Buffalo','Muscle'],['Karin','Asterope','Sedan'],['Gallivanter','Baller','SUV'],['Obey','Tailgater','Sedan']];
const colors=['Black','White','Silver','Midnight Blue','Crimson','Graphite','Sand','Dark Green'];
const crimes=['Reckless driving','Failure to appear','Petit theft','Trespassing','Driving on suspended license','Disorderly conduct','Possession of burglary tools','Street racing','Hit and run (property damage)','Probation violation'];
const warrants=['Failure to appear - traffic court','Probation violation','Unpaid fines','Bench warrant - misdemeanor'];
function rng(seed){let h=crypto.createHash('sha256').update(seed).digest();let i=0;return()=>{if(i>=h.length){h=crypto.createHash('sha256').update(h).digest();i=0}return h[i++]/255}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function generate(plate,county,reason){
 const r=rng(plate+'|'+county.toUpperCase());
 const name=pick(r,first)+' '+pick(r,last);
 const dob=`${1972+Math.floor(r()*34)}-${String(1+Math.floor(r()*12)).padStart(2,'0')}-${String(1+Math.floor(r()*28)).padStart(2,'0')}`;
 const car=pick(r,cars); const stolen=r()<0.08;
 const priors=[]; const n=Math.floor(r()*4);
 for(let i=0;i<n;i++)priors.push({offense:pick(r,crimes),year:2018+Math.floor(r()*8),disposition:pick(r,['Convicted','Dismissed','Probation','Fine paid','Pending'])});
 const hasWarrant=r()<0.28;
 return {fictional:true,plate,county,stop_reason:reason,generated_at:new Date().toISOString(),
  registered_owner:{name,dob,license_status:pick(r,['Valid','Valid','Suspended','Expired']),address:`${100+Math.floor(r()*8800)} ${pick(r,['Ocean Dr','Leonida Ave','Palm St','Bayshore Blvd','Vice Blvd'])}, ${county}`},
  vehicle:{year:2014+Math.floor(r()*12),make:car[0],model:car[1],type:car[2],color:pick(r,colors),registration:pick(r,['Valid','Valid','Expired']),insurance:pick(r,['Active','Active','Lapsed']),stolen},
  warrants:hasWarrant?[{type:pick(r,warrants),issued:`2026-${String(1+Math.floor(r()*11)).padStart(2,'0')}-${String(1+Math.floor(r()*28)).padStart(2,'0')}`,agency:county+' Sheriff'}]:[],
  prior_record:priors,
  flags:[...(stolen?['STOLEN VEHICLE']:[]),...(hasWarrant?['ACTIVE WARRANT']:[]),...(r()<0.2?['Known associate flagged']:[])],
  officer_notes:`Stop reason logged: ${reason}. ${hasWarrant?'Confirm warrant before custodial action.':'No active warrant return.'} Fictional GTA VI roleplay record.`};
}
async function aiEnhance(rec){
 if(!process.env.GROQ_API_KEY)return {...rec,source:'seeded-generator'};
 try{
  const res=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${process.env.GROQ_API_KEY}`},body:JSON.stringify({model:process.env.GROQ_MODEL||'openai/gpt-oss-120b',messages:[{role:'system',content:'You write one short fictional police MDT officer note for GTA VI roleplay. No real people.'},{role:'user',content:JSON.stringify(rec)}],max_tokens:180})});
  const j=await res.json(); const note=j.choices?.[0]?.message?.content;
  return note?{...rec,officer_notes:note,source:'groq-ai'}:{...rec,source:'seeded-generator'};
 }catch{return {...rec,source:'seeded-generator'}}
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('content-type','application/json');res.setHeader('access-control-allow-origin','*');res.setHeader('access-control-allow-headers','content-type');res.setHeader('access-control-allow-methods','GET,POST,OPTIONS');
 if(req.method==='OPTIONS'){res.end('{}');return}
 if(req.url==='/health'){res.end(JSON.stringify({ok:true,service:'leonida-mdt-ai'}));return}
 if(req.url==='/generate'&&req.method==='POST'){
  let b='';for await(const c of req)b+=c;
  try{const {plate,county,reason}=JSON.parse(b);
   if(!plate||!county||!reason)throw new Error('plate, county, reason required');
   const rec=await aiEnhance(generate(String(plate).toUpperCase().replace(/[^A-Z0-9]/g,''),String(county).slice(0,60),String(reason).slice(0,200)));
   res.end(JSON.stringify(rec));
  }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
  return}
 res.statusCode=404;res.end(JSON.stringify({error:'not found'}));
});
server.listen(PORT,()=>console.log('listening',PORT));
