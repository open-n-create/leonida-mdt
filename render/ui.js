export const HTML=`<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Leonida MDT — Police Terminal</title><style>
*{box-sizing:border-box}body{margin:0;background:#05080d;color:#c7d7e8;font-family:Consolas,Menlo,monospace}
header{background:#0a1420;border-bottom:2px solid #1d4e79;padding:10px 14px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.badge{background:#123a5c;color:#9fd0ff;padding:3px 8px;border:1px solid #2b6ea6}.warn{color:#ffd166}.red{color:#ff5c5c}.green{color:#54e08a}.small{font-size:12px;color:#8fb8d8}
nav{display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px 0}nav button{width:auto;margin:0;padding:9px 13px;background:#08111c}nav button.on{background:#14558f}
main{display:grid;grid-template-columns:350px 1fr;gap:12px;padding:12px}@media(max-width:850px){main{grid-template-columns:1fr}}
.panel{background:#08111c;border:1px solid #1d3a52;padding:14px}h1{font-size:20px;margin:0;color:#eaf4ff}h2{font-size:14px;color:#7fb7e8;letter-spacing:1px}h3{font-size:13px;color:#9fd0ff}
label{display:block;margin:12px 0 5px;color:#8fb8d8;font-size:12px}input,select,textarea{width:100%;background:#02060b;color:#eaf4ff;border:1px solid #2b587d;padding:11px;font:inherit}
button{width:100%;margin-top:12px;background:#14558f;color:white;border:1px solid #4da3e8;padding:12px;font:inherit;font-weight:bold;cursor:pointer}
button.alt{background:#0b2238}button.danger{background:#6e1d1d;border-color:#c44}button:disabled{opacity:.5}
.rowbtns{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}.card{background:#050d16;border:1px solid #1d3a52;padding:12px}.k{color:#7fa6c4;font-size:11px}.v{font-size:16px;color:#fff;margin-top:3px;word-break:break-word}
table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #17334a;padding:8px;text-align:left;vertical-align:top}pre{white-space:pre-wrap;color:#a9c8df}
.alert{border:1px solid #7a2b2b;background:#260b0b;color:#ffb3b3;padding:12px;margin-bottom:10px}.ok{border-color:#1f6b43;background:#071a10;color:#9df0bd}.esc{border-color:#8a6d1d;background:#241b05;color:#ffe29a}
.item{border:1px solid #1d3a52;background:#050d16;padding:10px;margin:8px 0}.item button{width:auto;padding:6px 10px;margin:6px 6px 0 0;font-size:12px}
.pill{display:inline-block;padding:2px 7px;border:1px solid #2b6ea6;color:#9fd0ff;font-size:11px;margin-right:5px}.p1{border-color:#c44;color:#ffb3b3}.p2{border-color:#a8842b;color:#ffe29a}
.mug{width:190px;max-width:100%;border:2px solid #2b587d;background:#c9d6e2}
.flex{display:flex;gap:14px;flex-wrap:wrap}.flex>div{flex:1;min-width:230px}
#mapwrap{background:#071522;border:1px solid #1d3a52}svg text{font-family:Consolas,monospace}
.radio-line{border-bottom:1px solid #17334a;padding:8px 0}.radio-line b{color:#9fd0ff}
footer{padding:10px 14px;color:#66849d;font-size:11px}.hidden{display:none}
</style></head><body>
<header><div><h1>LEONIDA MDT</h1><div id=officer>UNIT 7L-42 · TERMINAL MDT-01 · <span class=green>● CONNECTED</span></div><div id=stats class=small></div></div><div><span class=badge>FICTIONAL GTA VI ROLEPLAY</span><div id=clock></div></div></header>
<div id=signin style="position:fixed;inset:0;background:#02060bee;display:flex;align-items:center;justify-content:center;z-index:9"><div class=panel style="width:min(420px,92vw)"><h1>LEONIDA MDT</h1><p>Police Mobile Data Terminal sign-in</p><label>OFFICER NAME</label><input id=offname placeholder="J. Crockett"><label>BADGE / UNIT</label><input id=badge placeholder="7L-42"><label>COUNTY / JURISDICTION</label><select id=offcounty class=counties></select><button id=login>SIGN IN</button><p class=small>Fictional GTA VI roleplay terminal</p></div></div>
<nav id=tabs></nav>
<main>
<section class=panel id=left></section>
<section class=panel><h2 id=righttitle>RETURN</h2><div id=out><pre>NO RETURN LOADED

Run a plate, search a name or vehicle, or open dispatch.
Same plate + county returns the same fictional person.</pre></div></section>
</main>
<footer>Not a real law-enforcement system. All people, warrants, calls, and records are fictional for GTA VI roleplay. Session data resets when the server restarts.</footer>
<script>
var $=function(id){return document.getElementById(id)};
var COUNTIES=['Vice-Dale County','Leonida Keys','Port Gellhorn','Ambrosia','Mount Kalaga','Grassrivers'];
var TABS=[['query','PLATE QUERY'],['search','NAME / VEHICLE'],['dispatch','DISPATCH'],['bolos','BOLOs'],['enforce','CITATIONS / ARRESTS'],['map','MAP'],['radio','RADIO']];
var officer={n:'Officer',b:'7L-42',c:'Vice-Dale County'};var current=null;var tab='query';
setInterval(function(){$('clock').textContent=new Date().toLocaleString()},500);
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function countyOptions(sel){return COUNTIES.map(function(c){return '<option'+(c===sel?' selected':'')+'>'+c+'</option>'}).join('')}
document.querySelectorAll('.counties').forEach(function(s){s.innerHTML=countyOptions(officer.c)});
async function api(path,opts){var r=await fetch(path,opts);var j=await r.json();if(!r.ok)throw new Error(j.error||'Request failed');return j}
function post(path,data){return api(path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data)})}
async function stats(){try{var j=await api('/api/stats');$('stats').textContent=j.open_calls+' open calls · '+j.active_bolos+' active BOLOs · '+j.stolen+' stolen plates · '+j.stops+' stops · '+j.citations+' citations · '+j.arrests+' arrests'}catch(e){}}
function setTab(t){tab=t;document.querySelectorAll('#tabs button').forEach(function(b){b.className=b.dataset.t===t?'on':''});views[t]();stats()}
$('tabs').innerHTML=TABS.map(function(t){return '<button data-t="'+t[0]+'">'+t[1]+'</button>'}).join('');
document.querySelectorAll('#tabs button').forEach(function(b){b.onclick=function(){setTab(b.dataset.t)}});
function card(k,v,cls){return '<div class=card><div class=k>'+k+'</div><div class="v '+(cls||'')+'">'+esc(v)+'</div></div>'}
function status(msg,err){var el=$('status');if(el)el.innerHTML=err?'<span class=red>'+esc(msg)+'</span>':esc(msg)}
async function hist(){try{var j=await api('/api/history');var el=$('history');if(el)el.innerHTML=j.stops&&j.stops.length?j.stops.map(function(s){return '<div class=item>'+esc(s.plate)+' · '+esc(s.county)+'<br><span class=warn>'+esc(s.stop_reason)+'</span><br><span class=small>'+esc(new Date(s.created_at).toLocaleString())+'</span></div>'}).join(''):'None'}catch(e){}}

var views={
query:function(){$('left').innerHTML='<h2>PLATE QUERY / NCIC</h2><label>LICENSE PLATE</label><input id=plate placeholder="ABC123" maxlength=10 style="text-transform:uppercase"><label>COUNTY</label><select id=county>'+countyOptions(officer.c)+'</select><label>REASON FOR STOP</label><textarea id=reason rows=3 placeholder="Speeding 85 in a 55"></textarea><button id=run>RUN PLATE</button><p id=status>Awaiting query…</p><h2>RECENT STOPS</h2><div id=history>None</div>';
 $('run').onclick=async function(){var plate=$('plate').value.trim(),county=$('county').value,reason=$('reason').value.trim();
  if(!plate||!reason){status('Plate and stop reason required.',1);return}
  status('QUERYING LEONIDA / NCIC…');$('run').disabled=true;
  try{var j=await post('/api/lookup',{plate:plate,county:county,reason:reason});render(j);status('RETURN RECEIVED · '+(j.cached?'CACHED RECORD':'NEW RECORD'));hist();stats()}
  catch(e){status(e.message,1)}finally{$('run').disabled=false}};hist()},
search:function(){$('left').innerHTML='<h2>NAME SEARCH</h2><label>FULL NAME</label><input id=sname placeholder="Marcus Vance"><label>COUNTY</label><select id=scounty>'+countyOptions(officer.c)+'</select><button id=runname>SEARCH NAME</button><h2>VEHICLE SEARCH</h2><label>MAKE / MODEL / COLOR / TYPE</label><input id=svehicle placeholder="Black Buffalo"><button id=runvehicle class=alt>SEARCH VEHICLE</button><p id=status>Searches known records first, generates a fictional record if none match.</p><h2>STOLEN PLATES</h2><div id=stolenlist>Loading…</div>';
 async function go(q){status('SEARCHING…');try{var j=await api('/api/search?'+q);if(j.results.length===1)render(j.results[0]);else $('out').innerHTML=j.results.map(function(r){return '<div class=item><b>'+esc(r.registered_owner.name)+'</b> · '+esc(r.plate)+'<br>'+esc(r.vehicle.year+' '+r.vehicle.color+' '+r.vehicle.make+' '+r.vehicle.model)+'</div>'}).join('');status(j.results.length+' result(s)');stats()}catch(e){status(e.message,1)}}
 $('runname').onclick=function(){var n=$('sname').value.trim();if(!n){status('Enter a name.',1);return}go('name='+encodeURIComponent(n)+'&county='+encodeURIComponent($('scounty').value))};
 $('runvehicle').onclick=function(){var v=$('svehicle').value.trim();if(!v){status('Enter a vehicle.',1);return}go('vehicle='+encodeURIComponent(v)+'&county='+encodeURIComponent($('scounty').value))};
 api('/api/stolen').then(function(j){$('stolenlist').innerHTML=j.stolen.map(function(s){return '<div class=item><span class="pill p1">STOLEN</span><b>'+esc(s.plate)+'</b> · '+esc(s.county)+'<br>'+esc(s.vehicle)+'</div>'}).join('')||'None'})},
dispatch:function(){$('left').innerHTML='<h2>NEW DISPATCH CALL</h2><label>TYPE</label><input id=ctype placeholder="Traffic collision"><label>LOCATION</label><input id=cloc placeholder="Ocean Drive and 12th"><label>COUNTY</label><select id=ccounty>'+countyOptions(officer.c)+'</select><label>PRIORITY</label><select id=cprio><option value=1>1 - Emergency</option><option value=2 selected>2 - Urgent</option><option value=3>3 - Routine</option></select><label>DETAILS</label><textarea id=cdetails rows=3></textarea><button id=addcall>CREATE CALL</button><p id=status></p><button class=alt id=refreshcalls>REFRESH BOARD</button>';
 $('addcall').onclick=async function(){try{await post('/api/dispatch',{type:$('ctype').value,location:$('cloc').value,county:$('ccounty').value,priority:$('cprio').value,details:$('cdetails').value});status('Call created.');loadCalls();stats()}catch(e){status(e.message,1)}};
 $('refreshcalls').onclick=loadCalls;loadCalls()},
bolos:function(){$('left').innerHTML='<h2>ISSUE BOLO</h2><label>PLATE (OPTIONAL)</label><input id=bplate maxlength=10 style="text-transform:uppercase"><label>SUBJECT</label><input id=bsubject placeholder="Unknown driver"><label>VEHICLE</label><input id=bvehicle placeholder="Black Bravado Buffalo"><label>COUNTY</label><select id=bcounty>'+countyOptions(officer.c)+'</select><label>PRIORITY</label><select id=bprio><option>HIGH</option><option selected>MEDIUM</option><option>LOW</option></select><label>REASON</label><textarea id=breason rows=3></textarea><button id=addbolo>ISSUE BOLO</button><h2>REPORT STOLEN PLATE</h2><label>PLATE</label><input id=stplate maxlength=10 style="text-transform:uppercase"><label>VEHICLE</label><input id=stvehicle><button id=addstolen class=danger>REPORT STOLEN + BOLO</button><p id=status></p>';
 $('addbolo').onclick=async function(){try{await post('/api/bolos',{plate:$('bplate').value,subject:$('bsubject').value,vehicle:$('bvehicle').value,county:$('bcounty').value,priority:$('bprio').value,reason:$('breason').value});status('BOLO issued.');loadBolos();stats()}catch(e){status(e.message,1)}};
 $('addstolen').onclick=async function(){try{await post('/api/stolen',{plate:$('stplate').value,vehicle:$('stvehicle').value,county:$('bcounty').value});status('Stolen plate reported, BOLO issued.');loadBolos();stats()}catch(e){status(e.message,1)}};loadBolos()},
enforce:function(){$('left').innerHTML='<h2>CITATION / WARNING</h2><label>PLATE</label><input id=eplate maxlength=10 style="text-transform:uppercase"><label>NAME</label><input id=ename><label>OFFENSE</label><input id=eoffense placeholder="Speeding 85 in a 55"><label>FINE ($)</label><input id=efine type=number value=150><div class=rowbtns><button id=addcite>ISSUE CITATION</button><button id=addwarn class=alt>ISSUE WARNING</button></div><h2>ARREST</h2><label>CHARGES</label><textarea id=echarges rows=3 placeholder="Active warrant, reckless driving"></textarea><button id=addarrest class=danger>LOG ARREST</button><p id=status>Tip: run a plate first and these fields prefill from the return actions.</p>';
 if(current){$('eplate').value=current.plate;$('ename').value=current.registered_owner.name}
 async function cite(type){try{var j=await post('/api/citations',{type:type,plate:$('eplate').value,name:$('ename').value,county:officer.c,offense:$('eoffense').value,fine:$('efine').value,officer:officer.n+' '+officer.b});status(j.citation.id+' issued.');loadEnforce();stats()}catch(e){status(e.message,1)}}
 $('addcite').onclick=function(){cite('citation')};$('addwarn').onclick=function(){cite('warning')};
 $('addarrest').onclick=async function(){try{var j=await post('/api/arrests',{plate:$('eplate').value,name:$('ename').value,county:officer.c,charges:$('echarges').value,officer:officer.n+' '+officer.b});status('Arrest '+j.arrest.id+' logged, booking '+j.arrest.booking_no);loadEnforce();stats()}catch(e){status(e.message,1)}};loadEnforce()},
map:function(){$('left').innerHTML='<h2>LEONIDA MAP</h2><label>COUNTY</label><select id=mcounty><option value="">All Leonida</option>'+countyOptions(officer.c)+'</select><button id=loadmap>LOAD MAP</button><p class=small><span class=red>●</span> Priority / BOLO &nbsp;<span class=warn>●</span> Call &nbsp;<span class=green>●</span> Stop</p><p id=status></p><div id=areas></div>';
 $('loadmap').onclick=loadMap;$('mcounty').value=officer.c;loadMap()},
radio:function(){$('left').innerHTML='<h2>RADIO</h2><label>TRANSMIT AS</label><input id=rfrom value="'+esc(officer.b)+'"><label>MESSAGE</label><textarea id=rmsg rows=3 placeholder="10-4, show me en route"></textarea><button id=sendradio>TRANSMIT</button><button id=refreshradio class=alt>REFRESH CHANNEL</button><p id=status>Dispatch traffic from queries, calls, BOLOs, citations, and arrests lands here.</p>';
 $('sendradio').onclick=async function(){try{await post('/api/radio',{from:$('rfrom').value,message:$('rmsg').value});$('rmsg').value='';loadRadio()}catch(e){status(e.message,1)}};
 $('refreshradio').onclick=loadRadio;loadRadio()}
};
async function loadCalls(){try{var j=await api('/api/dispatch');$('righttitle').textContent='DISPATCH BOARD';
 $('out').innerHTML=j.calls.map(function(c){return '<div class=item><span class="pill p'+c.priority+'">P'+c.priority+'</span><span class=pill>'+esc(c.status)+'</span><b>'+esc(c.type)+'</b> · '+esc(c.id)+'<br>'+esc(c.location)+' · '+esc(c.county)+(c.unit?' · Unit '+esc(c.unit):'')+'<br><span class=small>'+esc(c.details)+' · '+esc(new Date(c.created_at).toLocaleString())+'</span><br>'+['DISPATCHED','EN ROUTE','ON SCENE','CLEARED'].map(function(s){return '<button data-call="'+c.id+'" data-s="'+s+'">'+s+'</button>'}).join('')+'</div>'}).join('')||'No calls';
 document.querySelectorAll('[data-call]').forEach(function(b){b.onclick=async function(){await post('/api/dispatch/status',{id:b.dataset.call,status:b.dataset.s,unit:officer.b});loadCalls();stats()}})}catch(e){$('out').innerHTML='<span class=red>'+esc(e.message)+'</span>'}}
async function loadBolos(){try{var j=await api('/api/bolos');$('righttitle').textContent='BE ON THE LOOKOUT';
 $('out').innerHTML=j.bolos.map(function(b){return '<div class=item><span class="pill '+(b.priority==='HIGH'?'p1':'p2')+'">'+esc(b.priority)+'</span><span class=pill>'+esc(b.status)+'</span><b>'+esc(b.plate||b.subject)+'</b> · '+esc(b.id)+'<br>'+esc(b.vehicle)+' · '+esc(b.county)+'<br><span class=warn>'+esc(b.reason)+'</span>'+(b.status==='ACTIVE'?'<br><button data-bolo="'+b.id+'">CLEAR BOLO</button>':'')+'</div>'}).join('')||'No BOLOs';
 document.querySelectorAll('[data-bolo]').forEach(function(btn){btn.onclick=async function(){await post('/api/bolos/close',{id:btn.dataset.bolo});loadBolos();stats()}})}catch(e){$('out').innerHTML='<span class=red>'+esc(e.message)+'</span>'}}
async function loadEnforce(){try{var c=await api('/api/citations'),a=await api('/api/arrests');$('righttitle').textContent='CITATIONS / WARNINGS / ARRESTS';
 $('out').innerHTML='<h3>CITATIONS AND WARNINGS</h3>'+(c.citations.map(function(x){return '<div class=item><span class=pill>'+esc(x.type.toUpperCase())+'</span><b>'+esc(x.id)+'</b> · '+esc(x.name||x.plate)+' ('+esc(x.plate)+')<br>'+esc(x.offense)+(x.fine?' · $'+x.fine+' · '+esc(x.status):'')+'<br><span class=small>'+esc(x.officer)+' · '+esc(new Date(x.created_at).toLocaleString())+'</span></div>'}).join('')||'<p>None issued.</p>')
 +'<h3>ARRESTS</h3>'+(a.arrests.map(function(x){return '<div class=item><span class="pill p1">'+esc(x.status)+'</span><b>'+esc(x.id)+'</b> · '+esc(x.name||x.plate)+' ('+esc(x.plate)+')<br>'+esc(x.charges)+'<br><span class=small>Booking '+esc(x.booking_no)+' · '+esc(x.officer)+' · '+esc(new Date(x.created_at).toLocaleString())+'</span></div>'}).join('')||'<p>None logged.</p>')}catch(e){$('out').innerHTML='<span class=red>'+esc(e.message)+'</span>'}}
async function loadMap(){try{var county=$('mcounty')?$('mcounty').value:officer.c;var j=await api('/api/map?county='+encodeURIComponent(county));$('righttitle').textContent='MAP · '+j.county.toUpperCase();
 var pins=j.pins.map(function(p){var col=p.priority===1?'#ff5c5c':p.kind==='stop'?'#54e08a':'#ffd166';return '<circle cx="'+(p.x*8)+'" cy="'+(p.y*5.2)+'" r="9" fill="'+col+'" stroke="#04101c" stroke-width="2"><title>'+esc(p.label+' - '+p.sub)+'</title></circle><text x="'+(p.x*8+13)+'" y="'+(p.y*5.2+4)+'" font-size="13" fill="#dceeff">'+esc(p.label)+'</text>'}).join('');
 $('out').innerHTML='<div id=mapwrap><svg viewBox="0 0 800 520" width="100%"><rect width="800" height="520" fill="#0a2e45"/><path d="M90 60 Q300 10 520 70 Q720 120 700 260 Q690 420 520 470 Q300 520 150 450 Q40 380 60 220 Q70 110 90 60Z" fill="#173d2a" stroke="#3f7d55" stroke-width="3"/><path d="M80 300 Q300 250 720 330" stroke="#c9b458" stroke-width="5" fill="none" opacity=".7"/><path d="M300 40 Q340 260 300 500" stroke="#8fa8ba" stroke-width="4" fill="none" opacity=".6"/><text x="330" y="90" font-size="24" fill="#9fd0ff">LEONIDA</text><text x="560" y="470" font-size="15" fill="#7fb7e8">LEONIDA KEYS</text><text x="90" y="500" font-size="15" fill="#7fb7e8">GRASSRIVERS</text>'+pins+'</svg></div>'
 +j.pins.map(function(p){return '<div class=item><span class="pill p'+p.priority+'">'+esc(p.kind.toUpperCase())+'</span><b>'+esc(p.label)+'</b><br><span class=small>'+esc(p.sub)+'</span></div>'}).join('');
 if($('areas'))$('areas').innerHTML='<h2>AREAS</h2>'+j.areas.map(function(a){return '<div class=small>· '+esc(a)+'</div>'}).join('');
 }catch(e){$('out').innerHTML='<span class=red>'+esc(e.message)+'</span>'}}
async function loadRadio(){try{var j=await api('/api/radio');$('righttitle').textContent='RADIO CHANNEL · LEONIDA DISPATCH';
 $('out').innerHTML=j.radio.map(function(r){return '<div class=radio-line><b>'+esc(r.from)+'</b> <span class=small>'+esc(new Date(r.created_at).toLocaleTimeString())+'</span><br>'+esc(r.message)+'</div>'}).join('')||'Channel quiet.'}catch(e){$('out').innerHTML='<span class=red>'+esc(e.message)+'</span>'}}
function render(j){current=j;$('righttitle').textContent='RETURN · '+j.plate;var o=j.registered_owner,v=j.vehicle,e=j.escalation||{level:'LOW',notes:[]};
 var escCls=(e.level==='HIGH'||e.level==='CRITICAL')?'alert':(e.level==='ELEVATED'||e.level==='WATCH')?'alert esc':'alert ok';
 $('out').innerHTML=(j.flags.length?'<div class=alert>⚠ '+j.flags.map(esc).join(' · ')+'</div>':'<div class="alert ok">NO ACTIVE FLAGS</div>')
 +'<div class="'+escCls+'">REPEAT / ESCALATION: '+esc(e.level)+' · score '+esc(e.score)+' · '+esc(e.plate_stops||0)+' stop(s) · '+esc(e.citations||0)+' citation(s) · '+esc(e.arrests||0)+' arrest(s)'+(e.notes&&e.notes.length?'<br>'+e.notes.map(esc).join('<br>'):'')+'</div>'
 +'<div class=flex><div><h2>MUGSHOT</h2><img class=mug alt="Fictional mugshot" src="/api/mugshot?plate='+encodeURIComponent(j.plate)+'"><p class=small>Booking '+esc(j.mugshot?j.mugshot.booking_no:'')+' · fictional generated portrait</p></div>'
 +'<div><div class=grid>'+card('PLATE',j.plate)+card('REGISTERED OWNER',o.name)+card('DOB',o.dob)+card('LICENSE',o.license_status,o.license_status==='Valid'?'green':'red')
 +card('VEHICLE',v.year+' '+v.make+' '+v.model)+card('COLOR / TYPE',v.color+' · '+v.type)+card('REGISTRATION',v.registration)+card('INSURANCE',v.insurance)
 +card('STOLEN',v.stolen?'YES - STOLEN':'No',v.stolen?'red':'green')
 +card('GANG FLAG',j.gang?j.gang.affiliation:'None on file',j.gang&&j.gang.affiliation!=='None on file'?'red':'')
 +card('GANG STATUS',j.gang?j.gang.status+(j.gang.since?' since '+j.gang.since:''):'')
 +card('DESCRIPTORS',j.descriptors?j.descriptors.height_cm+'cm · '+j.descriptors.weight_kg+'kg · '+j.descriptors.eyes+' eyes':'')
 +'</div><p class=small>Marks: '+esc(j.descriptors?j.descriptors.marks:'')+'</p></div></div>'
 +'<h2>ADDRESS</h2><p>'+esc(o.address)+'</p><h2>WARRANTS</h2>'+(j.warrants.length?'<table><tr><th>Type</th><th>Issued</th><th>Agency</th></tr>'+j.warrants.map(function(w){return '<tr><td class=red>'+esc(w.type)+'</td><td>'+esc(w.issued)+'</td><td>'+esc(w.agency)+'</td></tr>'}).join('')+'</table>':'<p class=green>NONE</p>')
 +'<h2>PRIOR RECORD</h2>'+(j.prior_record.length?'<table><tr><th>Offense</th><th>Year</th><th>Disposition</th></tr>'+j.prior_record.map(function(p){return '<tr><td>'+esc(p.offense)+'</td><td>'+esc(p.year)+'</td><td>'+esc(p.disposition)+'</td></tr>'}).join('')+'</table>':'<p>NONE ON FILE</p>')
 +'<h2>OFFICER NOTES</h2><pre>'+esc(j.officer_notes)+'</pre>'
 +'<h2>ACTIONS</h2><div class=rowbtns><button id=actcite>ISSUE CITATION / WARNING</button><button id=actarrest class=danger>LOG ARREST</button><button id=actbolo class=alt>ADD BOLO</button><button id=actstolen class=alt>REPORT STOLEN</button></div><p id=actstatus></p>'
 +'<p class=small>SOURCE: '+esc(j.source||'CACHE')+' · FICTIONAL RECORD</p>';
 $('actcite').onclick=function(){setTab('enforce')};
 $('actarrest').onclick=function(){setTab('enforce');if($('echarges'))$('echarges').value=(j.warrants.length?'Active warrant. ':'')+(j.stop_reason||'')};
 $('actbolo').onclick=async function(){try{await post('/api/bolos',{plate:j.plate,subject:o.name,vehicle:v.color+' '+v.make+' '+v.model,county:j.county,priority:e.level==='HIGH'||e.level==='CRITICAL'?'HIGH':'MEDIUM',reason:'Officer BOLO from stop: '+(j.stop_reason||'')});$('actstatus').textContent='BOLO issued for '+j.plate;stats()}catch(err){$('actstatus').innerHTML='<span class=red>'+esc(err.message)+'</span>'}};
 $('actstolen').onclick=async function(){try{await post('/api/stolen',{plate:j.plate,vehicle:v.color+' '+v.make+' '+v.model,county:j.county});$('actstatus').textContent=j.plate+' reported stolen, BOLO issued.';stats()}catch(err){$('actstatus').innerHTML='<span class=red>'+esc(err.message)+'</span>'}};
}
$('login').onclick=function(){officer={n:$('offname').value.trim()||'Officer',b:$('badge').value.trim()||'7L-42',c:$('offcounty').value};localStorage.setItem('mdt',JSON.stringify(officer));applySignin();setTab('query')};
function applySignin(){try{var j=JSON.parse(localStorage.getItem('mdt'));if(!j)return;officer=j;$('signin').style.display='none';$('officer').textContent='OFFICER '+j.n.toUpperCase()+' · UNIT '+j.b.toUpperCase()+' · '+j.c.toUpperCase()+' · TERMINAL MDT-01'}catch(e){}}
applySignin();setTab('query');
</script></body></html>`;
