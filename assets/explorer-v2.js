'use strict';
// Representative aircraft class data, example manufacturer maximum ranges.
// Seat assumptions are illustrative cabin configurations, not model maxima.
const CLASSES=[
{id:'entry',name:'Very light jet',example:'Phenom 100EX',range:1178,pax:4,referencePax:2,referenceNote:'Published range at 4 total occupants; screening assumes two crew.',source:'https://www.embraer.com/media/rkym1sp4/phenom-100ex-brochure-final.pdf',color:'#f0bbda'},
{id:'light',name:'Light jet',example:'Phenom 300E',range:2010,pax:6,referencePax:3,referenceNote:'Published range at 5 total occupants; screening assumes two crew.',source:'https://www.embraer.com/media/rboe5b55/brochure-phenom-300e-18-fb-eletronic.pdf',color:'#f7d190'},
{id:'midsize',name:'Midsize jet',example:'Praetor 500',range:3340,pax:8,referencePax:4,source:'https://embraer.com/media/gs1dmsid/brochure-praetor-500e-electronic-1.pdf',color:'#96d7d2'},
{id:'super',name:'Super-midsize jet',example:'Praetor 600',range:4018,pax:9,referencePax:4,source:'https://embraer.com/media/yfufdghb/brochure-praetor-600e-digital.pdf',color:'#c1b1ff'},
{id:'heavy',name:'Large cabin / long-range',example:'Gulfstream G600',range:6600,pax:12,referencePax:8,source:'https://www.gulfstream.com/en/g600/',color:'#a1c4fb'},
{id:'ultra',name:'Ultra-long-range jet',example:'Gulfstream G650ER',range:7500,pax:16,referencePax:8,source:'https://assets.gulfstream.aero/downloads/22_464552_G650ER_Product_Sheet_PROD_DAM.pdf',color:'#f2a79e'}];
const $=id=>document.getElementById(id),R=3440.065,toRad=Math.PI/180, toDeg=180/Math.PI;
const airportLabel=a=>a[0]+' — '+a[2]+' ('+a[1]+')';
// Exact displayed labels disambiguate duplicate codes across identifier systems.
// Prefer the primary catalogue code when a bare code matches another site's alternate identifier.
const AIRPORT_BY_CODE=new Map(),AIRPORT_BY_ALT=new Map(),AIRPORT_BY_NAME=new Map(),AIRPORT_BY_LABEL=new Map();
for(const a of AIRPORTS){AIRPORT_BY_CODE.set(a[0].toLowerCase(),a);AIRPORT_BY_ALT.set(a[1].toLowerCase(),a);AIRPORT_BY_LABEL.set(airportLabel(a).toLowerCase(),a);const n=a[2].toLowerCase();if(!AIRPORT_BY_NAME.has(n))AIRPORT_BY_NAME.set(n,a);}
function findAirport(s){s=String(s||'').trim().toLowerCase();if(!s)return null;
 const exact=AIRPORT_BY_LABEL.get(s)||AIRPORT_BY_CODE.get(s)||AIRPORT_BY_ALT.get(s)||AIRPORT_BY_NAME.get(s);if(exact)return exact;
 const label=s.match(/^([^ ]+) — .+ \(([^)]+)\)$/),candidate=label&&AIRPORT_BY_CODE.get(label[1]);
 return candidate&&candidate[1].toLowerCase()===label[2]?candidate:null;
}
function distance(a,b){const f1=a[3]*toRad,f2=b[3]*toRad,df=f2-f1,dl=(b[4]-a[4])*toRad;const z=Math.sin(df/2)**2+Math.cos(f1)*Math.cos(f2)*Math.sin(dl/2)**2;return 2*R*Math.asin(Math.sqrt(Math.min(1,z)));}
// Manufacturer maximum ranges assume specified payload and reserve conditions. Larger
// passenger groups require operator review rather than a promise of full brochure range.
const status=(jet,dist,pax)=>pax>jet.pax?['red','Illustrative cabin capacity exceeded']:dist>jet.range?['red','Beyond published example range']:pax>jet.referencePax?['amber','Higher payload — operator review']:dist>jet.range*.8?['amber','Near published range — review']:['green','Within initial range screen'];
let route={a:findAirport('INV'),b:findAirport('BCN'),pax:4,date:''},selected=new Set(['light']),zoom=1,pan={x:0,y:0};
const canvas=$('range-map'),focus=$('focus-jet');
let hits=[],renderFrame=0,drag=null;
// A 12,000-option datalist stalls mobile browsers. Only render the best 30 matches
// as the visitor types; code lookups are indexed and case-insensitive.
const airportSuggestions=$('airports'),maxSuggestions=30;
const kindName={L:'International / large',M:'Regional / medium',S:'Small airfield',W:'Seaplane base',H:'Heliport'};
function updateAirportSuggestions(input){
 const term=input.value.trim().toLowerCase(),results=[];
 if(!term){for(const key of ['INV','LHR','FAB','BQH','TEB','JFK','NCE','BCN','DXB','DOH']){const a=findAirport(key);if(a)results.push(a);}}
 else if(term.length>=2){
  const direct=findAirport(term);if(direct)results.push(direct);
  for(const a of AIRPORTS){
   if(results.length>=maxSuggestions)break;
   if(results.includes(a))continue;
   const name=a[2].toLowerCase();
   if(a[0].toLowerCase().startsWith(term)||a[1].toLowerCase().startsWith(term)||name.startsWith(term)||name.includes(term))results.push(a);
  }
 }
 const fragment=document.createDocumentFragment();
 for(const a of results){const option=document.createElement('option');option.value=airportLabel(a);option.label=kindName[a[5]]||'Airport';fragment.appendChild(option);}
 airportSuggestions.replaceChildren(fragment);
}
for(const id of ['origin','destination']){
 const input=$(id);input.setAttribute('autocomplete','off');
 input.addEventListener('input',()=>updateAirportSuggestions(input));
 input.addEventListener('focus',()=>updateAirportSuggestions(input));
}
updateAirportSuggestions($('origin'));
const now=new Date();$('date').min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
function resetView(){zoom=1;pan={x:0,y:0};requestDraw();}
function autoFocus(){const one=[...selected];focus.value=one.length===1?one[0]:one.length===CLASSES.length?'all':'custom';}
function readRoute(){
 const a=findAirport($('origin').value),b=findAirport($('destination').value),pax=Number($('pax').value),date=$('date').value;
 if(!a||!b||a===b||!Number.isInteger(pax)||pax<1||pax>19){$('route-error').textContent='Choose two different airports from the catalogue and enter 1–19 passengers.';$('route-error').hidden=false;return false;}
 $('route-error').hidden=true;route={a,b,pax,date};$('origin').value=airportLabel(a);$('destination').value=airportLabel(b);return true;
}
function setDestination(a){if(a===route.a)return;$('destination').value=airportLabel(a);if(readRoute())render();}
$('route-form').addEventListener('submit',e=>{e.preventDefault();if(!readRoute())return;resetView();render();});
$('swap').addEventListener('click',()=>{const a=$('origin').value;$('origin').value=$('destination').value;$('destination').value=a;if(readRoute()){resetView();render();}});
$('reset-inverness').addEventListener('click',()=>{const inv=findAirport('INV');$('origin').value=airportLabel(inv);if(findAirport($('destination').value)===inv)$('destination').value=airportLabel(findAirport('BCN'));if(readRoute()){resetView();render();}});
for(const id of ['origin','destination','pax','date'])$(id).addEventListener('change',()=>{if(readRoute()){if(id==='origin'||id==='destination')resetView();render();}});
focus.addEventListener('change',()=>{selected=new Set(focus.value==='all'?CLASSES.map(j=>j.id):[focus.value]);resetView();render();});
function adjustZoom(factor){zoom=Math.min(8,Math.max(.35,zoom*factor));requestDraw();}
$('zoom-in').onclick=()=>adjustZoom(1.3);$('zoom-out').onclick=()=>adjustZoom(1/1.3);$('zoom-reset').onclick=resetView;
canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:pan.x,py:pan.y,moved:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(Math.hypot(dx,dy)>5)drag.moved=true;
 if(drag.moved){pan={x:drag.px+dx,y:drag.py+dy};requestDraw();}
});
canvas.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.moved){const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
   const closest=hits.map(h=>({...h,d:Math.hypot(x-h.x,y-h.y)})).sort((a,b)=>a.d-b.d)[0];
   if(closest&&closest.d<18)setDestination(closest.airport);
 }
 drag=null;
});
canvas.addEventListener('pointercancel',()=>{drag=null;});
canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();adjustZoom(e.deltaY<0?1.2:1/1.2);},{passive:false});
canvas.addEventListener('keydown',e=>{const moves={ArrowUp:[0,45],ArrowDown:[0,-45],ArrowLeft:[45,0],ArrowRight:[-45,0]};if(e.key==='+'||e.key==='='){e.preventDefault();adjustZoom(1.25);}else if(e.key==='-'){e.preventDefault();adjustZoom(.8);}else if(moves[e.key]){e.preventDefault();pan.x+=moves[e.key][0];pan.y+=moves[e.key][1];requestDraw();}else if(e.key==='Home'){e.preventDefault();resetView();}});
function render(){
 const dist=distance(route.a,route.b),active=CLASSES.filter(j=>selected.has(j.id));
 $('route-name').textContent=route.a[0]+' → '+route.b[0];$('distance').textContent=Math.round(dist).toLocaleString('en-GB');
 $('route-cities').textContent=route.a[2]+' to '+route.b[2];$('route-pax').textContent=route.pax;const suitable=CLASSES.filter(j=>status(j,dist,route.pax)[0]==='green').length;$('aircraft-summary').textContent=suitable+' of '+CLASSES.length+' classes within initial screening range';
 $('map-origin-label').textContent='Centred on '+route.a[2]+' ('+route.a[0]+')';
 const quote=new URLSearchParams({type:'private',from:airportLabel(route.a),to:airportLabel(route.b),pax:route.pax,date:route.date});
 if(active.length===1)quote.set('aircraft',active[0].name);
 $('quote-route').href='enquire.html?'+quote.toString();
 autoFocus();
 const list=$('aircraft-list'),lastFocused=document.activeElement?.dataset?.jet;
 list.replaceChildren();for(const jet of CLASSES){
   const [kind,label]=status(jet,dist,route.pax),row=document.createElement('label');row.className='aircraft-item'+(selected.has(jet.id)?' active':'');row.style.setProperty('--jet-color',jet.color);
   const pct=Math.round(100*dist/jet.range);
   row.innerHTML='<input type="checkbox" '+(selected.has(jet.id)?'checked':'')+' aria-label="Plot '+jet.name+'" data-jet="'+jet.id+'"><span class="aircraft-detail"><span class="aircraft-title"><i class="class-key" aria-hidden="true"></i>'+jet.name+'</span><span class="spec">'+jet.example+'</span><span class="aircraft-metrics"><span><strong>'+jet.range.toLocaleString('en-GB')+'</strong> NM</span><span><strong>'+jet.pax+'</strong> seats*</span></span><span class="range-use"><span>Route vs published range</span><strong>'+pct+'%</strong></span><span class="range-meter" aria-hidden="true"><i style="width:'+Math.min(100,pct)+'%"></i></span><span class="state '+kind+'"><i class="dot '+kind+'"></i>'+label+'</span><span class="spec">'+(jet.referenceNote||('Published range at '+jet.referencePax+' passengers under manufacturer test conditions.'))+'</span><a class="source" href="'+jet.source+'" target="_blank" rel="noopener noreferrer">Manufacturer specification ↗</a></span>';
   const box=row.querySelector('input');
   box.addEventListener('change',()=>{if(box.checked)selected.add(jet.id);else if(selected.size>1)selected.delete(jet.id);else{box.checked=true;return;}resetView();render();});list.append(row);
 }
 if(lastFocused)list.querySelector('input[data-jet="'+lastFocused+'"]')?.focus({preventScroll:true});
 $('map-legend').replaceChildren();for(const jet of active){let entry=document.createElement('span'),bar=document.createElement('i');bar.style.borderColor=jet.color;entry.append(bar,document.createTextNode(jet.name+' · '+jet.range.toLocaleString('en-GB')+' NM'));$('map-legend').append(entry);}
 requestDraw();
}
// Azimuthal equidistant projection: distance from the departure remains proportional to pixel distance, in NM.
function project(lat,lon){
 const f=lat*toRad,l=lon*toRad,f0=route.a[3]*toRad,l0=route.a[4]*toRad,dl=l-l0;
 const cosc=Math.min(1,Math.max(-1,Math.sin(f0)*Math.sin(f)+Math.cos(f0)*Math.cos(f)*Math.cos(dl))),c=Math.acos(cosc);
 if(c>Math.PI-1e-6)return null;
 const k=c<1e-7?1:c/Math.max(1e-7,Math.sin(c));
 return [R*k*Math.cos(f)*Math.sin(dl),-R*k*(Math.cos(f0)*Math.sin(f)-Math.sin(f0)*Math.cos(f)*Math.cos(dl))];
}
let projectedOrigin='',projectedLand=[];
function updateLand(){
 if(projectedOrigin===route.a[0])return;
 projectedOrigin=route.a[0];
 projectedLand=NATURAL_EARTH_LAND.map(poly=>poly.map(ring=>{
  const result=[];
  for(let i=0;i<ring.length;i++){
   const [f,l]=ring[i],xy=project(f,l);
   if(xy)result.push(xy);
  }
  return result;
 }));
}
const MAJOR_CODES=['INV','EDI','LHR','DUB','KEF','LBG','AMS','MAD','BCN','LIS','NCE','GVA','FCO','ATH','IST','OSL','HEL','RAK','CAI','DXB','DOH','DEL','BOM','SIN','HKG','NRT','ICN','PEK','SYD','PER','CPT','NBO','LOS','JFK','BOS','YYZ','MIA','ORD','DFW','LAX','SFO','SEA','MEX','GRU','EZE','SCL'];
function requestDraw(){if(!renderFrame)renderFrame=requestAnimationFrame(()=>{renderFrame=0;drawMap();});}
function drawMap(){
 const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
 const w=bounds.width,h=bounds.height,dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
 const sea=ctx.createRadialGradient(w*.48,h*.45,20,w*.48,h*.45,Math.max(w,h)*.8);sea.addColorStop(0,'#1c2935');sea.addColorStop(1,'#10141e');ctx.fillStyle=sea;ctx.fillRect(0,0,w,h);
 const jets=CLASSES.filter(j=>selected.has(j.id)),max=Math.max(800,distance(route.a,route.b)*1.15,...jets.map(j=>j.range*1.08)),scale=Math.min(w,h)*.46/max*zoom,ox=w/2+pan.x,oy=h/2+pan.y;
 const screen=xy=>[ox+xy[0]*scale,oy+xy[1]*scale];
 const pos=(lat,lon)=>{const xy=project(lat,lon);return xy?screen(xy):null;};
 function traced(points,close=false){
  let prev=null,valid=true;
  for(const xy of points){
   if(!xy){prev=null;valid=false;continue;}
   if(!prev)ctx.moveTo(...xy);
   else if(Math.hypot(xy[0]-prev[0],xy[1]-prev[1])>R*4*scale){ctx.moveTo(...xy);valid=false;}
   else ctx.lineTo(...xy);
   prev=xy;
  }
  if(close&&valid)ctx.closePath();
  return valid;
 }
 ctx.save();
 ctx.beginPath();ctx.arc(ox,oy,Math.PI*R*scale-1,0,Math.PI*2);ctx.clip();
 ctx.strokeStyle='#40505b55';ctx.lineWidth=.6;
 for(let lat=-75;lat<=75;lat+=15){const pts=[];for(let lon=-180;lon<=180;lon+=3)pts.push(pos(lat,lon));ctx.beginPath();traced(pts);ctx.stroke();}
 for(let lon=-180;lon<180;lon+=20){const pts=[];for(let lat=-86;lat<=86;lat+=2)pts.push(pos(lat,lon));ctx.beginPath();traced(pts);ctx.stroke();}
 updateLand();
 ctx.fillStyle='#42515b';ctx.strokeStyle='#81929a';ctx.lineWidth=.75;
 for(const poly of projectedLand){
   ctx.beginPath();let valid=true;
   for(const ring of poly){if(!traced(ring.map(screen),true))valid=false;}
   // An outline intersecting the antipodal seam must not be filled across the map.
   if(valid)ctx.fill('evenodd');
   ctx.stroke();
 }
 for(const jet of [...jets].sort((a,b)=>b.range-a.range)){
   ctx.beginPath();ctx.arc(ox,oy,jet.range*scale,0,Math.PI*2);ctx.fillStyle=jet.color+'16';ctx.fill();ctx.strokeStyle=jet.color;ctx.lineWidth=2;ctx.stroke();
   ctx.setLineDash([4,6]);ctx.beginPath();ctx.arc(ox,oy,jet.range*.8*scale,0,Math.PI*2);ctx.lineWidth=1.05;ctx.stroke();ctx.setLineDash([]);
 }
 const dest=pos(route.b[3],route.b[4]);
 if(dest){ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(...dest);ctx.strokeStyle='#edbed2';ctx.lineWidth=2.6;ctx.shadowColor='#edbed2';ctx.shadowBlur=8;ctx.stroke();ctx.shadowBlur=0;}
 hits=[];const occupied=[];
 const visible=(x,y)=>x>=10&&x<w-10&&y>=10&&y<h-10;
 function marker(airport,xy,label,col,important=false){
   if(!xy)return;const [x,y]=xy;if(!visible(x,y))return;
   if(!important&&occupied.some(pt=>Math.hypot(pt.x-x,pt.y-y)<(w<520?27:32)))return;
   occupied.push({x,y});
   if(airport!==route.a)hits.push({x,y,airport});
   ctx.beginPath();ctx.arc(x,y,important?6:3,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.lineWidth=important?2:1;ctx.strokeStyle='#18131b';ctx.stroke();
   ctx.font=(important?'bold ':'')+(important?'12':'10')+'px Arial';const tw=ctx.measureText(label).width;
   let px=Math.max(6,Math.min(w-tw-11,x+9)),py=y>34?y-10:y+19;
   if(important){ctx.fillStyle='#10141ef2';ctx.fillRect(px-5,py-13,tw+10,20);}else{ctx.strokeStyle='#10141e';ctx.lineWidth=3;ctx.strokeText(label,px,py);}
   ctx.fillStyle=important?'#fff':'#e0e6e8';ctx.fillText(label,px,py);
 }
 marker(route.a,[ox,oy],route.a[2]+' · '+route.a[0],'#efbdd4',true);
 marker(route.b,dest,route.b[0],'#fff',true);
 // Only plot local, relevant airport markers at high zoom; the full catalogue
// remains searchable independently of map marker density.
const mapRadius=Math.min(5000,Math.max(220,1800/zoom));
const candidates=zoom>2?AIRPORTS.filter(a=>a[5]!=='H'&&a[5]!=='W'&&distance(route.a,a)<mapRadius).slice(0,300):MAJOR_CODES.map(findAirport).filter(Boolean);
 for(const airport of candidates){if(airport!==route.a&&airport!==route.b)marker(airport,pos(airport[3],airport[4]),airport[0],'#bd9eaf');}
 ctx.restore();
 ctx.font='11px Arial';ctx.fillStyle='#d5c6d2';ctx.fillText('N ↑',16,22);
 const raw=85/scale,power=Math.pow(10,Math.floor(Math.log10(raw))),barNM=Math.max(1,[1,2,5,10].map(n=>n*power).reduce((a,b)=>Math.abs(raw-a)<Math.abs(raw-b)?a:b)),bar=barNM*scale;
 ctx.strokeStyle='#dac1cf';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(15,h-22);ctx.lineTo(15+bar,h-22);ctx.stroke();ctx.fillText(barNM.toLocaleString('en-GB')+' NM at centre',15,h-29);
}
new ResizeObserver(requestDraw).observe(canvas);render();
