import http from 'node:http';
import crypto from 'node:crypto';
import {HTML} from './ui.js';
const cache=new Map(); const stops=[]; const citations=[]; const arrests=[]; const radioLog=[];
const PORT=process.env.PORT||10000;
const COUNTIES=['Vice-Dale County','Leonida Keys','Port Gellhorn','Ambrosia','Mount Kalaga','Grassrivers'];
const GANGS=['Vice City Kings','Leonida Outlaw MC','Port Gellhorn Dock Crew','Ambrosia Ridge Runners','Keys Smugglers','Grassrivers Poachers'];
const AREAS={'Vice-Dale County':['Ocean Drive','Little Haiti','Vice Beach','Downtown Vice City','Stockyard'],'Leonida Keys':['Key Lento','Tavernier','Islamorada Stretch','Marina District'],'Port Gellhorn':['Harborfront','Old Cannery Row','Gellhorn Bay Bridge'],'Ambrosia':['Ambrosia Main St','Lake Leonida Shore','Route 4'],'Mount Kalaga':['Kalaga Pass','Pine Ridge','Summit Road'],'Grassrivers':['Swamp Road 9','Gator Creek','Airboat Landing']};
let seq=1000;
const now=()=>new Date().toISOString();
const id=p=>p+'-'+(++seq);
function rng(seed){let h=crypto.createHash('sha256').update(String(seed)).digest();let i=0;return()=>{if(i>=h.length){h=crypto.createHash('sha256').update(h).digest();i=0}return h[i++]/255}}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const clean=(s,n=200)=>String(s||'').replace(/[<>"']/g,'').slice(0,n).trim();
const plateClean=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10);

// Seeded fictional operational data
const bolos=[
 {id:id('BOLO'),created_at:now(),county:'Vice-Dale County',plate:'STLN42',subject:'Unknown driver',vehicle:'Black Bravado Buffalo',reason:'Stolen vehicle, fled traffic stop near Ocean Drive',priority:'HIGH',status:'ACTIVE',x:72,y:38},
 {id:id('BOLO'),created_at:now(),county:'Port Gellhorn',plate:'GHST17',subject:'Dock crew associate',vehicle:'White Declasse Granger',reason:'Wanted for questioning, warehouse break-in',priority:'MEDIUM',status:'ACTIVE',x:30,y:55},
 {id:id('BOLO'),created_at:now(),county:'Leonida Keys',plate:'',subject:'Keys Smugglers runner',vehicle:'Teal speedboat on trailer',reason:'Suspected contraband run, do not approach alone',priority:'HIGH',status:'ACTIVE',x:58,y:82}];
const stolenPlates=[
 {plate:'STLN42',county:'Vice-Dale County',vehicle:'Black Bravado Buffalo',reported_at:now(),status:'STOLEN'},
 {plate:'VCE991',county:'Grassrivers',vehicle:'Sand Karin Rebel',reported_at:now(),status:'STOLEN'}];
const dispatchCalls=[
 {id:id('CALL'),created_at:now(),county:'Vice-Dale County',type:'Traffic collision',location:'Ocean Drive and 12th',priority:2,status:'DISPATCHED',unit:'7L-42',details:'Two vehicles, minor injuries reported',x:74,y:36},
 {id:id('CALL'),created_at:now(),county:'Vice-Dale County',type:'Suspicious vehicle',location:'Little Haiti, Palm St',priority:3,status:'PENDING',unit:'',details:'Idling SUV, plates obscured',x:62,y:48},
 {id:id('CALL'),created_at:now(),county:'Port Gellhorn',type:'Break-in alarm',location:'Old Cannery Row warehouse',priority:1,status:'EN ROUTE',unit:'4G-11',details:'Silent alarm, rear door sensor',x:28,y:58},
 {id:id('CALL'),created_at:now(),county:'Leonida Keys',type:'Reckless boat',location:'Key Lento marina',priority:2,status:'PENDING',unit:'',details:'Speedboat weaving through moorings',x:55,y:85},
 {id:id('CALL'),created_at:now(),county:'Grassrivers',type:'Alligator on roadway',location:'Swamp Road 9, mile 4',priority:3,status:'DISPATCHED',unit:'9R-03',details:'Traffic backed up both directions',x:40,y:66}];
function radioSeed(){
 const lines=[
  ['DISPATCH','All units, BOLO STLN42 still active in Vice-Dale. Black Buffalo, do not pursue solo.'],
  ['4G-11','En route to Cannery Row alarm, ETA four minutes.'],
  ['DISPATCH','7L-42, collision at Ocean and 12th, EMS rolling.'],
  ['9R-03','Gator is off the roadway. Mostly. Reopening one lane.'],
  ['DISPATCH','Reminder: Keys bridge checkpoint until 0200.'],
  ['2K-08','Traffic stop, Leonida Keys, running a plate now.']];
 return lines.map((l,i)=>({id:'RADIO-'+(900+i),created_at:new Date(Date.now()-(lines.length-i)*180000).toISOString(),from:l[0],message:l[1]}));
}
radioLog.push(...radioSeed());
function pushRadio(from,message){radioLog.unshift({id:id('RADIO'),created_at:now(),from,message});}

function enrich(rec){
 const r=rng(rec.plate+'|'+(rec.registered_owner?.name||''));
 const gangKnown=r()<0.3;
 if(!rec.gang||!rec.gang.affiliation||/^(none|n\/a|no gang)/i.test(rec.gang.affiliation))rec.gang=gangKnown?{affiliation:pick(r,GANGS),status:pick(r,['Known member','Associate','Former associate']),since:2019+Math.floor(r()*7)}:{affiliation:'None on file',status:'No gang flag',since:null};
 if(rec.gang.affiliation!=='None on file'&&!rec.flags.some(f=>/gang/i.test(f)))rec.flags.push('GANG FLAG: '+rec.gang.affiliation);
 if(rec.vehicle?.stolen&&!rec.flags.some(f=>/stolen/i.test(f)))rec.flags.push('STOLEN VEHICLE');
 const skins=['#8d5524','#c68642','#e0ac69','#f1c27d','#ffdbac','#6b4423'];
 rec.mugshot={booking_no:'BK-'+crypto.createHash('sha256').update(rec.plate+rec.registered_owner.name).digest('hex').slice(0,8).toUpperCase(),
  skin:pick(r,skins),hair:pick(r,['#111111','#2b1d0e','#5a3a1a','#8a8a8a','#d9c27a','#7a1f1f']),
  shirt:pick(r,['#31435c','#5c3131','#315c3d','#555555','#6b5a2a','#3d315c']),
  hair_style:pick(r,['short','buzz','long','mohawk','bald','ponytail']),
  height_cm:160+Math.floor(r()*35),weight_kg:55+Math.floor(r()*55),
  eyes:pick(r,['Brown','Hazel','Green','Blue','Grey']),marks:pick(r,['None recorded','Scar, left cheek','Tattoo, right forearm','Tattoo, neck','Mole, chin'])};
 rec.descriptors={height_cm:rec.mugshot.height_cm,weight_kg:rec.mugshot.weight_kg,eyes:rec.mugshot.eyes,marks:rec.mugshot.marks};
 return rec;
}
function escalation(rec){
 const plateStops=stops.filter(s=>s.plate===rec.plate).length;
 const personCites=citations.filter(c=>c.plate===rec.plate||c.name===rec.registered_owner.name).length;
 const personArrests=arrests.filter(a=>a.plate===rec.plate||a.name===rec.registered_owner.name).length;
 const priors=(rec.prior_record||[]).length, warrants=(rec.warrants||[]).length;
 let score=plateStops+personCites*2+personArrests*3+priors+warrants*3+(rec.vehicle?.stolen?5:0)+(/member/i.test(rec.gang?.status||'')?2:0);
 const level=score>=12?'CRITICAL':score>=8?'HIGH':score>=4?'ELEVATED':score>=2?'WATCH':'LOW';
 const notes=[];
 if(plateStops>1)notes.push('Repeat stop: plate queried '+plateStops+' times this session.');
 if(personCites)notes.push(personCites+' citation/warning(s) issued this session.');
 if(personArrests)notes.push(personArrests+' arrest(s) logged this session.');
 if(priors>=3)notes.push('Repeat offender: '+priors+' priors on file.');
 if(warrants)notes.push('Active warrant. Confirm before custodial action.');
 if(rec.vehicle?.stolen)notes.push('Stolen vehicle return. Request backup.');
 if(level==='CRITICAL'||level==='HIGH')notes.push('Escalation protocol: notify supervisor, request backup before approach.');
 return {level,score,plate_stops:plateStops,citations:personCites,arrests:personArrests,priors,warrants,notes};
}
function withEscalation(rec){return {...rec,escalation:escalation(rec)};}

async function aiGenerate(plate,county,reason,extra=''){
 if(!process.env.GROQ_API_KEY)throw new Error('AI not configured');
 const prompt=`Create one fictional GTA VI roleplay police MDT record. Plate ${plate}, county ${county}, stop reason: ${reason}. ${extra} Return ONLY JSON with keys: registered_owner{name,dob,license_status,address}, vehicle{year,make,model,type,color,registration,insurance,stolen}, warrants[{type,issued,agency}], prior_record[{offense,year,disposition}], flags[string], gang{affiliation,status,since}, officer_notes. Invent a believable Leonida resident and GTA-style vehicle. Sometimes warrants/priors/gang flag, sometimes clean. No real people.`;
 const res=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'content-type':'application/json',authorization:`Bearer ${process.env.GROQ_API_KEY}`},body:JSON.stringify({model:process.env.AI_MODEL||process.env.GROQ_MODEL||'openai/gpt-oss-120b',messages:[{role:'system',content:'You generate fictional game records as strict JSON only.'},{role:'user',content:prompt}],temperature:0.9,max_tokens:900,response_format:{type:'json_object'}})});
 if(!res.ok)throw new Error('AI request failed '+res.status);
 const j=await res.json();const rec=JSON.parse(j.choices[0].message.content);
 if(!rec.registered_owner?.name||!rec.vehicle?.make)throw new Error('AI record invalid');
 const arr=v=>Array.isArray(v)?v:(v?[v]:[]);
 return enrich({fictional:true,plate,county,stop_reason:reason,generated_at:now(),...rec,warrants:arr(rec.warrants),prior_record:arr(rec.prior_record),flags:arr(rec.flags).map(String),source:'groq-ai:'+(process.env.AI_MODEL||'openai/gpt-oss-120b')});
}
async function lookup(plate,county,reason,extra=''){
 const key=plate+'|'+county.toUpperCase();
 if(cache.has(key))return {...cache.get(key),stop_reason:reason,cached:true};
 const rec=await aiGenerate(plate,county,reason,extra);cache.set(key,rec);
 if(rec.vehicle?.stolen&&!stolenPlates.some(s=>s.plate===plate))stolenPlates.unshift({plate,county,vehicle:rec.vehicle.color+' '+rec.vehicle.make+' '+rec.vehicle.model,reported_at:now(),status:'STOLEN'});
 return {...rec,cached:false};
}
function mugshotSVG(rec){
 const m=rec.mugshot||enrich(rec).mugshot;const name=rec.registered_owner.name;
 const hair=m.hair_style==='bald'?'':m.hair_style==='mohawk'?`<rect x="145" y="35" width="30" height="70" rx="12" fill="${m.hair}"/>`:m.hair_style==='long'||m.hair_style==='ponytail'?`<path d="M105 150 Q95 55 160 50 Q225 55 215 150 L205 235 L190 150 L130 150 L115 235 Z" fill="${m.hair}"/>`:`<path d="M108 118 Q112 52 160 50 Q208 52 212 118 Q190 82 160 84 Q128 82 108 118Z" fill="${m.hair}"/>`;
 let lines='';for(let y=40;y<300;y+=40)lines+=`<line x1="0" y1="${y}" x2="320" y2="${y}" stroke="#9db4c8" stroke-width="1"/><text x="6" y="${y-4}" font-size="11" fill="#456">${200-y/2}cm</text>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="400" viewBox="0 0 320 400"><rect width="320" height="400" fill="#c9d6e2"/>${lines}${hair}<ellipse cx="160" cy="145" rx="52" ry="62" fill="${m.skin}"/><circle cx="140" cy="140" r="5" fill="#222"/><circle cx="180" cy="140" r="5" fill="#222"/><path d="M138 178 Q160 188 182 178" stroke="#6b3a2a" stroke-width="4" fill="none"/><path d="M70 400 Q78 300 160 292 Q242 300 250 400Z" fill="${m.shirt}"/><rect x="82" y="318" width="156" height="52" fill="#111"/><text x="160" y="340" text-anchor="middle" font-family="monospace" font-size="15" fill="#fff">${name.toUpperCase()}</text><text x="160" y="360" text-anchor="middle" font-family="monospace" font-size="13" fill="#ffd166">${m.booking_no}</text></svg>`;
}
async function body(req){let b='';for await(const c of req)b+=c;return b?JSON.parse(b):{};}
function send(res,obj,code=200){res.statusCode=code;res.setHeader('content-type','application/json');res.end(JSON.stringify(obj));}

const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://x');const path=url.pathname;
 res.setHeader('access-control-allow-origin','*');res.setHeader('access-control-allow-headers','content-type');res.setHeader('access-control-allow-methods','GET,POST,OPTIONS');
 if(req.method==='OPTIONS'){send(res,{});return}
 try{
 if(path==='/'&&req.method==='GET'){res.setHeader('content-type','text/html;charset=utf-8');res.end(HTML);return}
 if(path==='/health')return send(res,{ok:true,service:'leonida-mdt-ai',features:['plate','name-search','vehicle-search','dispatch','bolos','citations','arrests','map','radio','mugshots','gang-flags','stolen-plates','repeat-escalation']});
 if(path==='/api/history')return send(res,{stops:stops.slice(0,15)});
 if(path==='/api/lookup'&&req.method==='POST'){
   const {plate,county,reason}=await body(req);
   const p=plateClean(plate),c=clean(county,60),r=clean(reason,200);
   if(!p||!c||!r)throw new Error('plate, county, reason required');
   stops.unshift({id:id('STOP'),plate:p,county:c,stop_reason:r,created_at:now(),x:20+Math.random()*60,y:20+Math.random()*60});
   pushRadio('DISPATCH','Plate query '+p+' in '+c+'. Reason: '+r);
   return send(res,withEscalation(await lookup(p,c,r)));
 }
 if(path==='/generate'&&req.method==='POST'){
   const {plate,county,reason}=await body(req);
   if(!plate||!county||!reason)throw new Error('plate, county, reason required');
   return send(res,withEscalation(await lookup(plateClean(plate),clean(county,60),clean(reason,200))));
 }
 if(path==='/api/search'&&req.method==='GET'){
   const name=clean(url.searchParams.get('name'),80),vehicle=clean(url.searchParams.get('vehicle'),80),county=clean(url.searchParams.get('county')||'Vice-Dale County',60);
   if(!name&&!vehicle)throw new Error('name or vehicle required');
   let results=[...cache.values()].filter(rec=>
     (!name||rec.registered_owner.name.toLowerCase().includes(name.toLowerCase()))&&
     (!vehicle||(rec.vehicle.make+' '+rec.vehicle.model+' '+rec.vehicle.color+' '+rec.vehicle.type).toLowerCase().includes(vehicle.toLowerCase())));
   if(!results.length){
     const r=rng(name+vehicle+county);let p='';const L='ABCDEFGHJKLMNPRSTUVWXYZ';
     for(let i=0;i<3;i++)p+=L[Math.floor(r()*L.length)];p+=String(100+Math.floor(r()*900));
     const extra=name?`The registered owner name must be exactly "${name}".`:`The vehicle must match "${vehicle}" as closely as possible using GTA-style makes/models.`;
     results=[await lookup(p,county,name?'Name search':'Vehicle search',extra)];
   }
   return send(res,{results:results.map(withEscalation)});
 }
 if(path==='/api/mugshot'&&req.method==='GET'){
   const p=plateClean(url.searchParams.get('plate'));const rec=[...cache.values()].find(x=>x.plate===p);
   if(!rec)return send(res,{error:'run plate first'},404);
   res.setHeader('content-type','image/svg+xml');res.end(mugshotSVG(rec));return;
 }
 if(path==='/api/dispatch'&&req.method==='GET'){
   const county=clean(url.searchParams.get('county'),60);
   return send(res,{calls:dispatchCalls.filter(c=>!county||c.county===county)});
 }
 if(path==='/api/dispatch'&&req.method==='POST'){
   const b=await body(req);
   const call={id:id('CALL'),created_at:now(),county:clean(b.county||'Vice-Dale County',60),type:clean(b.type||'Call for service',80),location:clean(b.location||'Unknown',120),priority:[1,2,3].includes(+b.priority)?+b.priority:2,status:'PENDING',unit:clean(b.unit,30),details:clean(b.details,300),x:15+Math.random()*70,y:15+Math.random()*70};
   dispatchCalls.unshift(call);pushRadio('DISPATCH','New call '+call.id+': '+call.type+' at '+call.location+', '+call.county+'. Priority '+call.priority+'.');
   return send(res,{call});
 }
 if(path==='/api/dispatch/status'&&req.method==='POST'){
   const b=await body(req);const call=dispatchCalls.find(c=>c.id===b.id);
   if(!call)throw new Error('call not found');
   call.status=clean(b.status,30).toUpperCase();if(b.unit)call.unit=clean(b.unit,30);
   pushRadio(call.unit||'DISPATCH','Call '+call.id+' now '+call.status+'.');
   return send(res,{call});
 }
 if(path==='/api/bolos'&&req.method==='GET')return send(res,{bolos});
 if(path==='/api/bolos'&&req.method==='POST'){
   const b=await body(req);
   const bolo={id:id('BOLO'),created_at:now(),county:clean(b.county||'Vice-Dale County',60),plate:plateClean(b.plate),subject:clean(b.subject||'Unknown',100),vehicle:clean(b.vehicle,120),reason:clean(b.reason||'BOLO issued',300),priority:clean(b.priority||'MEDIUM',20).toUpperCase(),status:'ACTIVE',x:15+Math.random()*70,y:15+Math.random()*70};
   bolos.unshift(bolo);pushRadio('DISPATCH','BOLO '+bolo.id+': '+(bolo.plate||bolo.subject)+' - '+bolo.reason);
   return send(res,{bolo});
 }
 if(path==='/api/bolos/close'&&req.method==='POST'){
   const b=await body(req);const bolo=bolos.find(x=>x.id===b.id);if(!bolo)throw new Error('bolo not found');
   bolo.status='CLEARED';pushRadio('DISPATCH','BOLO '+bolo.id+' cleared.');return send(res,{bolo});
 }
 if(path==='/api/citations'&&req.method==='GET')return send(res,{citations});
 if(path==='/api/citations'&&req.method==='POST'){
   const b=await body(req);
   const cite={id:id(b.type==='warning'?'WARN':'CITE'),created_at:now(),type:b.type==='warning'?'warning':'citation',plate:plateClean(b.plate),name:clean(b.name,100),county:clean(b.county,60),offense:clean(b.offense||'Traffic violation',200),fine:b.type==='warning'?0:(+b.fine||150),officer:clean(b.officer,80),status:b.type==='warning'?'ISSUED':'UNPAID'};
   citations.unshift(cite);pushRadio(cite.officer||'UNIT',(cite.type==='warning'?'Warning':'Citation')+' '+cite.id+' issued to '+(cite.name||cite.plate)+' for '+cite.offense+'.');
   return send(res,{citation:cite});
 }
 if(path==='/api/arrests'&&req.method==='GET')return send(res,{arrests});
 if(path==='/api/arrests'&&req.method==='POST'){
   const b=await body(req);
   const arr={id:id('ARR'),created_at:now(),plate:plateClean(b.plate),name:clean(b.name,100),county:clean(b.county,60),charges:clean(b.charges||'Charges pending',300),officer:clean(b.officer,80),booking_no:'BK-'+crypto.randomBytes(4).toString('hex').toUpperCase(),status:'IN CUSTODY'};
   arrests.unshift(arr);pushRadio(arr.officer||'UNIT','Arrest '+arr.id+': '+(arr.name||arr.plate)+' in custody. '+arr.charges);
   return send(res,{arrest:arr});
 }
 if(path==='/api/stolen'&&req.method==='GET')return send(res,{stolen:stolenPlates});
 if(path==='/api/stolen'&&req.method==='POST'){
   const b=await body(req);const p=plateClean(b.plate);if(!p)throw new Error('plate required');
   const s={plate:p,county:clean(b.county||'Vice-Dale County',60),vehicle:clean(b.vehicle,120),reported_at:now(),status:'STOLEN'};
   if(!stolenPlates.some(x=>x.plate===p))stolenPlates.unshift(s);
   bolos.unshift({id:id('BOLO'),created_at:now(),county:s.county,plate:p,subject:'Stolen vehicle',vehicle:s.vehicle,reason:'Reported stolen',priority:'HIGH',status:'ACTIVE',x:15+Math.random()*70,y:15+Math.random()*70});
   pushRadio('DISPATCH','Stolen plate '+p+' reported in '+s.county+'. BOLO issued.');
   return send(res,{stolen:s});
 }
 if(path==='/api/radio'&&req.method==='GET')return send(res,{radio:radioLog.slice(0,40)});
 if(path==='/api/radio'&&req.method==='POST'){
   const b=await body(req);if(!clean(b.message,300))throw new Error('message required');
   pushRadio(clean(b.from||'UNIT',40),clean(b.message,300));return send(res,{radio:radioLog.slice(0,40)});
 }
 if(path==='/api/map'&&req.method==='GET'){
   const county=clean(url.searchParams.get('county'),60);
   const pins=[
    ...dispatchCalls.filter(c=>c.status!=='CLEARED'&&(!county||c.county===county)).map(c=>({kind:'call',label:c.type,sub:c.location+' · '+c.status,x:c.x,y:c.y,priority:c.priority})),
    ...bolos.filter(b=>b.status==='ACTIVE'&&(!county||b.county===county)).map(b=>({kind:'bolo',label:'BOLO '+(b.plate||b.subject),sub:b.reason,x:b.x,y:b.y,priority:b.priority==='HIGH'?1:2})),
    ...stops.filter(s=>!county||s.county===county).slice(0,10).map(s=>({kind:'stop',label:'Stop '+s.plate,sub:s.stop_reason,x:s.x,y:s.y,priority:3}))];
   return send(res,{county:county||'Leonida',areas:AREAS[county]||Object.values(AREAS).flat(),pins});
 }
 if(path==='/api/stats')return send(res,{records:cache.size,stops:stops.length,citations:citations.length,arrests:arrests.length,active_bolos:bolos.filter(b=>b.status==='ACTIVE').length,open_calls:dispatchCalls.filter(c=>c.status!=='CLEARED').length,stolen:stolenPlates.length,counties:COUNTIES});
 return send(res,{error:'not found'},404);
 }catch(e){return send(res,{error:e.message},400);}
});
server.listen(PORT,()=>console.log('listening',PORT));
