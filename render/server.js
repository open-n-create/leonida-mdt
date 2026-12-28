import http from 'node:http';
import crypto from 'node:crypto';
import {HTML} from './ui.js';
const cache=new Map(); const stops=[];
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
async function aiGenerate(plate,county,reason){
 if(!process.env.GROQ_API_KEY)throw new Error('AI not configured');
 const prompt=`Create one fictional GTA VI roleplay police MDT record. Plate ${plate}, county ${county}, stop reason: ${reason}. Return ONLY JSON with keys: registered_owner{name,dob,license_status,address}, vehicle{year,make,model,type,color,registration,insurance,stolen}, warrants[{type,issued,agency}], prior_record[{offense,year,disposition}], flags[string], officer_notes. Invent a believable Leonida resident and GTA-style vehicle. Sometimes warrants/priors, sometimes clean. No real people.`;
 const res=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${process.env.GROQ_API_KEY}`},body:JSON.stringify({model:process.env.AI_MODEL||process.env.GROQ_MODEL||'openai/gpt-oss-120b',messages:[{role:'system',content:'You generate fictional game records as strict JSON only.'},{role:'user',content:prompt}],temperature:0.9,max_tokens:900,response_format:{type:'json_object'}})});
 if(!res.ok)throw new Error('AI request failed '+res.status);
 const j=await res.json();const rec=JSON.parse(j.choices[0].message.content);
 if(!rec.registered_owner?.name||!rec.vehicle?.make)throw new Error('AI record invalid');
 return {fictional:true,plate,county,stop_reason:reason,generated_at:new Date().toISOString(),...rec,warrants:rec.warrants||[],prior_record:rec.prior_record||[],flags:rec.flags||[],source:'groq-ai:'+(process.env.AI_MODEL||'openai/gpt-oss-120b')};
}
const server=http.createServer(async(req,res)=>{
 const path=new URL(req.url,'http://x').pathname;
 res.setHeader('access-control-allow-origin','*');res.setHeader('access-control-allow-headers','content-type');res.setHeader('access-control-allow-methods','GET,POST,OPTIONS');
 if(req.method==='OPTIONS'){res.setHeader('content-type','application/json');res.end('{}');return}
 if(path==='/'&&req.method==='GET'){res.setHeader('content-type','text/html;charset=utf-8');res.end(HTML);return}
 res.setHeader('content-type','application/json');
 if(path==='/health'){res.end(JSON.stringify({ok:true,service:'leonida-mdt-ai'}));return}
 if(path==='/api/history'){res.end(JSON.stringify({stops:stops.slice(0,10)}));return}
 if(path==='/api/lookup'&&req.method==='POST'){
  let b='';for await(const c of req)b+=c;
  try{const {plate,county,reason}=JSON.parse(b);
   const p=String(plate||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10);
   const c=String(county||'').slice(0,60),r=String(reason||'').slice(0,200);
   if(!p||!c||!r)throw new Error('plate, county, reason required');
   stops.unshift({plate:p,county:c,stop_reason:r,created_at:new Date().toISOString()});
   const key=p+'|'+c.toUpperCase();
   if(cache.has(key)){res.end(JSON.stringify({...cache.get(key),stop_reason:r,cached:true}));return}
   const rec=await aiGenerate(p,c,r);cache.set(key,rec);
   res.end(JSON.stringify({...rec,cached:false}));
  }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
  return}
 if(path==='/generate'&&req.method==='POST'){
  let b='';for await(const c of req)b+=c;
  try{const {plate,county,reason}=JSON.parse(b);
   if(!plate||!county||!reason)throw new Error('plate, county, reason required');
   const rec=await aiGenerate(String(plate).toUpperCase().replace(/[^A-Z0-9]/g,''),String(county).slice(0,60),String(reason).slice(0,200));
   res.end(JSON.stringify(rec));
  }catch(e){res.statusCode=400;res.end(JSON.stringify({error:e.message}))}
  return}
 res.statusCode=404;res.end(JSON.stringify({error:'not found'}));
});
server.listen(PORT,()=>console.log('listening',PORT));
