const HTML=`<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Leonida MDT — Police Terminal</title><style>
*{box-sizing:border-box}body{margin:0;background:#05080d;color:#c7d7e8;font-family:Consolas,Menlo,monospace}
header{background:#0a1420;border-bottom:2px solid #1d4e79;padding:10px 14px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.badge{background:#123a5c;color:#9fd0ff;padding:3px 8px;border:1px solid #2b6ea6}.warn{color:#ffd166}.red{color:#ff5c5c}.green{color:#54e08a}
main{display:grid;grid-template-columns:340px 1fr;gap:12px;padding:12px}@media(max-width:800px){main{grid-template-columns:1fr}}
.panel{background:#08111c;border:1px solid #1d3a52;padding:14px}h1{font-size:20px;margin:0;color:#eaf4ff}h2{font-size:14px;color:#7fb7e8;letter-spacing:1px}
label{display:block;margin:12px 0 5px;color:#8fb8d8;font-size:12px}input,select,textarea{width:100%;background:#02060b;color:#eaf4ff;border:1px solid #2b587d;padding:11px;font:inherit;text-transform:uppercase}
button{width:100%;margin-top:14px;background:#14558f;color:white;border:1px solid #4da3e8;padding:13px;font:inherit;font-weight:bold;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.card{background:#050d16;border:1px solid #1d3a52;padding:12px}.k{color:#7fa6c4;font-size:11px}.v{font-size:17px;color:#fff;margin-top:3px}
table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #17334a;padding:8px;text-align:left}pre{white-space:pre-wrap;color:#a9c8df}
.alert{border:1px solid #7a2b2b;background:#260b0b;color:#ffb3b3;padding:12px;margin-bottom:10px}.ok{border-color:#1f6b43;background:#071a10;color:#9df0bd}
footer{padding:10px 14px;color:#66849d;font-size:11px}
</style></head><body>
<header><div><h1>LEONIDA MDT</h1><div id=officer>UNIT 7L-42 · TERMINAL MDT-01 · <span class=green>● CONNECTED</span></div></div><div><span class=badge>FICTIONAL GTA VI ROLEPLAY</span><div id=clock></div></div></header>
<div id=signin style="position:fixed;inset:0;background:#02060bee;display:flex;align-items:center;justify-content:center;z-index:9"><div class=panel style="width:min(420px,92vw)"><h1>LEONIDA MDT</h1><p>Police Mobile Data Terminal sign-in</p><label>OFFICER NAME</label><input id=offname placeholder="J. Crockett"><label>BADGE / UNIT</label><input id=badge placeholder="7L-42"><label>COUNTY / JURISDICTION</label><select id=offcounty><option>Vice-Dale County</option><option>Leonida Keys</option><option>Port Gellhorn</option><option>Ambrosia</option><option>Mount Kalaga</option><option>Grassrivers</option></select><button id=login>SIGN IN</button><p class=k>Fictional GTA VI roleplay terminal</p></div></div><main><section class=panel><h2>PLATE QUERY / NCIC</h2>
<label>LICENSE PLATE</label><input id=plate placeholder="ABC123" maxlength=10>
<label>COUNTY</label><select id=county><option>Vice-Dale County</option><option>Leonida Keys</option><option>Port Gellhorn</option><option>Ambrosia</option><option>Mount Kalaga</option><option>Grassrivers</option></select>
<label>REASON FOR STOP</label><textarea id=reason rows=3 placeholder="Speeding 85 in a 55"></textarea>
<button id=run>RUN PLATE</button><p id=status>Awaiting query…</p>
<h2>RECENT STOPS</h2><div id=history>None</div></section>
<section class=panel><h2>RETURN</h2><div id=out><pre>NO RETURN LOADED

Enter plate, county, and stop reason.
Same plate + county returns same fictional person.</pre></div></section></main>
<footer>Not a real law-enforcement system. All people, warrants, and records are fictional for GTA VI roleplay.</footer>
<script>
const $=id=>document.getElementById(id);setInterval(()=>$('clock').textContent=new Date().toLocaleString(),500);
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function hist(){try{const r=await fetch('/api/history');const j=await r.json();$('history').innerHTML=j.stops?.length?j.stops.map(s=>'<div>'+esc(s.created_at)+' · '+esc(s.plate)+' · '+esc(s.county)+'<br><span class=warn>'+esc(s.stop_reason)+'</span></div><hr>').join(''):'None'}catch{}}
$('run').onclick=async()=>{const plate=$('plate').value.trim(),county=$('county').value,reason=$('reason').value.trim();
 if(!plate||!reason){$('status').textContent='Plate and stop reason required.';return}
 $('status').textContent='QUERYING LEONIDA / NCIC…';$('run').disabled=true;
 try{const r=await fetch('/api/lookup',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({plate,county,reason})});
 const j=await r.json();if(!r.ok)throw new Error(j.error||'Query failed');render(j);$('status').textContent='RETURN RECEIVED · '+(j.cached?'D1 RECORD':'NEW RECORD');hist();
 }catch(e){$('status').innerHTML='<span class=red>'+esc(e.message)+'</span>'}finally{$('run').disabled=false}};
function card(k,v,cls=''){return '<div class=card><div class=k>'+k+'</div><div class="v '+cls+'">'+esc(v)+'</div></div>'}
function render(j){const o=j.registered_owner,v=j.vehicle;
 $('out').innerHTML=(j.flags.length?'<div class=alert>⚠ '+j.flags.map(esc).join(' · ')+'</div>':'<div class="alert ok">NO ACTIVE FLAGS</div>')
 +'<div class=grid>'+card('PLATE',j.plate)+card('REGISTERED OWNER',o.name)+card('DOB',o.dob)+card('LICENSE',o.license_status,o.license_status==='Valid'?'green':'red')
 +card('VEHICLE',v.year+' '+v.make+' '+v.model)+card('COLOR / TYPE',v.color+' · '+v.type)+card('REGISTRATION',v.registration)+card('INSURANCE',v.insurance)+'</div>'
 +'<h2>ADDRESS</h2><p>'+esc(o.address)+'</p><h2>WARRANTS</h2>'+(j.warrants.length?'<table><tr><th>Type</th><th>Issued</th><th>Agency</th></tr>'+j.warrants.map(w=>'<tr><td class=red>'+esc(w.type)+'</td><td>'+esc(w.issued)+'</td><td>'+esc(w.agency)+'</td></tr>').join('')+'</table>':'<p class=green>NONE</p>')
 +'<h2>PRIOR RECORD</h2>'+(j.prior_record.length?'<table><tr><th>Offense</th><th>Year</th><th>Disposition</th></tr>'+j.prior_record.map(p=>'<tr><td>'+esc(p.offense)+'</td><td>'+p.year+'</td><td>'+esc(p.disposition)+'</td></tr>').join('')+'</table>':'<p>NONE ON FILE</p>')
 +'<h2>OFFICER NOTES</h2><pre>'+esc(j.officer_notes)+'</pre><p class=k>SOURCE: '+esc(j.source||'D1')+' · FICTIONAL RECORD</p>'}
$('login').onclick=()=>{const n=$('offname').value.trim()||'Officer',b=$('badge').value.trim()||'7L-42',c=$('offcounty').value;localStorage.setItem('mdt',JSON.stringify({n,b,c}));applySignin()};
function applySignin(){try{const j=JSON.parse(localStorage.getItem('mdt'));if(!j)return;$('signin').style.display='none';$('county').value=j.c;$('officer').textContent='OFFICER '+j.n.toUpperCase()+' · UNIT '+j.b.toUpperCase()+' · '+j.c.toUpperCase()+' · TERMINAL MDT-01'}catch{}}
applySignin();hist();
</script></body></html>`;
export default{async fetch(req,env){
 const url=new URL(req.url);
 if(url.pathname==='/')return new Response(HTML,{headers:{'content-type':'text/html;charset=utf-8'}});
 if(url.pathname==='/api/history'){
  const {results}=await env.DB.prepare('SELECT plate,county,stop_reason,created_at FROM stops ORDER BY id DESC LIMIT 10').all();
  return Response.json({stops:results});}
 if(url.pathname==='/api/lookup'&&req.method==='POST'){
  const {plate,county,reason}=await req.json().catch(()=>({}));
  const p=String(plate||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,10);
  const c=String(county||'').slice(0,60), r=String(reason||'').slice(0,200);
  if(!p||!c||!r)return Response.json({error:'plate, county, reason required'},{status:400});
  await env.DB.prepare('INSERT INTO stops(plate,county,stop_reason) VALUES(?,?,?)').bind(p,c,r).run();
  const existing=await env.DB.prepare('SELECT record_json FROM lookups WHERE plate=? AND county=?').bind(p,c).first();
  if(existing){const rec=JSON.parse(existing.record_json);rec.stop_reason=r;rec.cached=true;return Response.json(rec)}
  const ai=await fetch(env.RENDER_AI_URL+'/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({plate:p,county:c,reason:r})});
  if(!ai.ok)return Response.json({error:'AI generator unavailable'},{status:502});
  const rec=await ai.json();
  await env.DB.prepare('INSERT OR IGNORE INTO lookups(plate,county,stop_reason,record_json) VALUES(?,?,?,?)').bind(p,c,r,JSON.stringify(rec)).run();
  return Response.json({...rec,cached:false});}
 return new Response('Not found',{status:404});
}};
