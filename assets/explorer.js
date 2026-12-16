'use strict';
// Representative aircraft class data, example manufacturer maximum ranges.
// Seat assumptions are illustrative cabin configurations, not model maxima.
const CLASSES=[
{id:'entry',name:'Very light jet',example:'e.g. Phenom 100EX',range:1178,pax:4,color:'#f0bbda'},
{id:'light',name:'Light jet',example:'e.g. Phenom 300E',range:2010,pax:6,color:'#f7d190'},
{id:'midsize',name:'Midsize jet',example:'e.g. Praetor 500',range:3340,pax:8,color:'#96d7d2'},
{id:'super',name:'Super-midsize jet',example:'e.g. Praetor 600',range:4018,pax:9,color:'#c1b1ff'},
{id:'heavy',name:'Large cabin / long-range',example:'e.g. Gulfstream G600',range:6600,pax:12,color:'#a1c4fb'},
{id:'ultra',name:'Ultra-long-range jet',example:'e.g. Gulfstream G650ER',range:7500,pax:16,color:'#f2a79e'}];
const $=id=>document.getElementById(id),R=3440.065,toRad=Math.PI/180, toDeg=180/Math.PI;
const airportLabel=a=>a[0]+' — '+a[2]+' ('+a[1]+')';
function findAirport(s){s=s.trim().toLowerCase();return AIRPORTS.find(a=>[a[0],a[1],a[2],airportLabel(a)].some(x=>x.toLowerCase()===s));}
function distance(a,b){const f1=a[3]*toRad,f2=b[3]*toRad,df=f2-f1,dl=(b[4]-a[4])*toRad;const z=Math.sin(df/2)**2+Math.cos(f1)*Math.cos(f2)*Math.sin(dl/2)**2;return 2*R*Math.asin(Math.sqrt(Math.min(1,z)));}
const status=(jet,dist,pax)=>pax>jet.pax?['red','Passenger capacity exceeded']:dist>jet.range?['red','Outside nominal nonstop range']:dist>jet.range*.8?['amber','Near range limit — review']:['green','Within screening range'];
let route={a:AIRPORTS[0],b:findAirport('BCN'),pax:4,date:''},selected=new Set(['light','midsize']),zoom=1;
for(const a of AIRPORTS){const o=document.createElement('option');o.value=airportLabel(a);o.label=a[1]+' · '+a[2];$('airports').append(o);}
const now=new Date();$('date').min=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
function readRoute(){const a=findAirport($('origin').value),b=findAirport($('destination').value),pax=Number($('pax').value),date=$('date').value;
 if(!a||!b||a===b||!Number.isInteger(pax)||pax<1||pax>19){$('route-error').textContent='Choose two different airports from the catalogue and enter 1–19 passengers.';$('route-error').hidden=false;return false;}
 $('route-error').hidden=true;route={a,b,pax,date};$('origin').value=airportLabel(a);$('destination').value=airportLabel(b);return true;}
$('route-form').addEventListener('submit',e=>{e.preventDefault();if(!readRoute())return;zoom=1;render();});
$('swap').addEventListener('click',()=>{const a=$('origin').value;$('origin').value=$('destination').value;$('destination').value=a;if(readRoute())render();});
for(const id of ['origin','destination','pax','date'])$(id).addEventListener('change',()=>{if(readRoute())render();});
$('zoom-in').onclick=()=>{zoom=Math.min(zoom*1.25,4);drawMap();};$('zoom-out').onclick=()=>{zoom=Math.max(zoom/1.25,.45);drawMap();};$('zoom-reset').onclick=()=>{zoom=1;drawMap();};
function render(){const dist=distance(route.a,route.b);
 $('route-name').textContent=route.a[0]+' → '+route.b[0];$('distance').textContent=Math.round(dist).toLocaleString('en-GB');
 $('quote-route').href='enquire.html?'+new URLSearchParams({type:'private',from:airportLabel(route.a),to:airportLabel(route.b),pax:route.pax,date:route.date}).toString();
 $('aircraft-list').replaceChildren();for(const jet of CLASSES){const [kind,label]=status(jet,dist,route.pax),row=document.createElement('label');row.className='aircraft-item'+(selected.has(jet.id)?' active':'');row.innerHTML='<input type="checkbox" '+(selected.has(jet.id)?'checked':'')+' aria-label="Plot '+jet.name+'"><span><span class="aircraft-title">'+jet.name+'</span><span class="spec">'+jet.example+' · '+jet.range.toLocaleString('en-GB')+' NM · '+jet.pax+' seat assumption</span><span class="state '+kind+'"><i class="dot '+kind+'"></i>'+label+'</span></span>';
 const box=row.querySelector('input');box.disabled=!selected.has(jet.id)&&selected.size>=4;box.addEventListener('change',()=>{if(box.checked){if(selected.size<4)selected.add(jet.id);}else selected.delete(jet.id);render();});$('aircraft-list').append(row);}
 $('map-legend').replaceChildren();for(const jet of CLASSES.filter(j=>selected.has(j.id))){let entry=document.createElement('span'),bar=document.createElement('i');bar.style.borderColor=jet.color;entry.append(bar,document.createTextNode(jet.name));$('map-legend').append(entry);}drawMap();}
 // Coarse schematic outlines (latitude / longitude), only for orientation.
const LAND=[
[[72,-168],[70,-143],[71,-126],[75,-100],[72,-81],[65,-60],[53,-56],[47,-53],[42,-69],[30,-80],[25,-81],[30,-90],[19,-96],[9,-80],[8,-87],[16,-101],[31,-116],[48,-125],[60,-140],[60,-149],[55,-160],[63,-168],[72,-168]],
[[83,-52],[78,-20],[69,-23],[59,-44],[65,-53],[76,-70],[83,-52]],
[[12,-78],[10,-64],[5,-52],[-6,-35],[-15,-39],[-24,-44],[-38,-58],[-55,-66],[-51,-74],[-29,-71],[-17,-71],[-5,-81],[5,-77],[12,-78]],
[[36,-10],[43,-9],[48,-5],[52,5],[58,10],[70,29],[68,44],[59,44],[55,29],[50,31],[46,40],[42,29],[36,28],[36,20],[45,14],[43,8],[37,0],[36,-10]],
[[50,-5],[58,-3],[59,-6],[55,-7],[50,-5]],[[52,-10],[55,-8],[54,-6],[51,-9],[52,-10]],[[66,-24],[66,-14],[63,-15],[63,-22],[66,-24]],
[[36,-6],[36,11],[31,30],[14,43],[11,51],[0,43],[-18,36],[-35,19],[-30,14],[-12,12],[1,9],[4,-9],[15,-17],[27,-12],[36,-6]],
[[42,29],[41,40],[30,47],[30,57],[24,59],[12,45],[15,40],[29,33],[36,28],[42,29]],
[[70,29],[75,61],[76,98],[74,140],[66,168],[61,179],[51,155],[45,141],[38,126],[28,122],[22,114],[20,108],[10,105],[3,103],[9,98],[23,91],[8,77],[24,68],[27,60],[39,50],[45,42],[52,37],[59,44],[68,44],[70,29]],
[[46,141],[42,144],[35,137],[32,130],[34,130],[39,140],[46,141]],[[2,98],[-6,106],[-8,116],[-6,120],[-1,113],[5,117],[7,109],[1,103],[2,98]],[[0,130],[-4,140],[-10,150],[-9,140],[0,130]],
[[-11,131],[-10,142],[-23,153],[-38,149],[-39,141],[-34,115],[-22,114],[-13,126],[-11,131]],[[-35,173],[-41,176],[-46,168],[-42,166],[-35,173]],[[-12,50],[-25,45],[-24,43],[-15,46],[-12,50]]];
function project(lat,lon){const f=lat*toRad,l=lon*toRad,f0=route.a[3]*toRad,l0=route.a[4]*toRad,dl=l-l0;const cosc=Math.min(1,Math.max(-1,Math.sin(f0)*Math.sin(f)+Math.cos(f0)*Math.cos(f)*Math.cos(dl)));const c=Math.acos(cosc);const k=c<1e-7?1:c/Math.max(1e-7,Math.sin(c));return [R*k*Math.cos(f)*Math.sin(dl),-R*k*(Math.cos(f0)*Math.sin(f)-Math.sin(f0)*Math.cos(f)*Math.cos(dl))];}
function drawMap(){const canvas=$('range-map'),bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;const w=bounds.width,h=bounds.height,dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);ctx.fillStyle='#19161d';ctx.fillRect(0,0,w,h);
 const jets=CLASSES.filter(j=>selected.has(j.id)),max=Math.max(1300,distance(route.a,route.b)*1.18,...jets.map(j=>j.range*1.06)),scale=Math.min(w,h)*.45/max*zoom,ox=w/2,oy=h/2;
 const pos=(lat,lon)=>{const [x,y]=project(lat,lon);return [ox+x*scale,oy+y*scale];};
 function path(points,close=false){ctx.beginPath();let prev=null;for(const p of points){const xy=pos(...p);if(!prev||Math.hypot(xy[0]-prev[0],xy[1]-prev[1])>Math.max(w,h)*1.1)ctx.moveTo(...xy);else ctx.lineTo(...xy);prev=xy;}if(close)ctx.closePath();}
 ctx.strokeStyle='#302a35';ctx.lineWidth=.7;
 for(let lat=-60;lat<=75;lat+=15){let points=[];for(let lon=-180;lon<=180;lon+=3)points.push([lat,lon]);path(points);ctx.stroke();}
 for(let lon=-180;lon<180;lon+=20){let points=[];for(let lat=-80;lat<=80;lat+=3)points.push([lat,lon]);path(points);ctx.stroke();}
 ctx.fillStyle='#38333f';ctx.strokeStyle='#74616d';ctx.lineWidth=.6;
 for(const poly of LAND){let pts=[];for(let i=0;i<poly.length-1;i++){const a=poly[i],b=poly[i+1];for(let j=0;j<10;j++)pts.push([a[0]+(b[0]-a[0])*j/10,a[1]+(b[1]-a[1])*j/10]);}pts.push(poly.at(-1));path(pts,true);ctx.fill();ctx.stroke();}
 for(const jet of [...jets].sort((a,b)=>b.range-a.range)){ctx.beginPath();ctx.arc(ox,oy,jet.range*scale,0,Math.PI*2);ctx.fillStyle=jet.color+'12';ctx.fill();ctx.strokeStyle=jet.color;ctx.lineWidth=1.3;ctx.stroke();ctx.setLineDash([5,6]);ctx.beginPath();ctx.arc(ox,oy,jet.range*.8*scale,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}
 const dest=pos(route.b[3],route.b[4]);ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(...dest);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 function marker(x,y,label,col){if(x<0||x>w||y<0||y>h)return;ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#19161d';ctx.stroke();ctx.font='bold 12px Arial';const tw=ctx.measureText(label).width;const px=Math.max(6,Math.min(w-tw-14,x+11)),py=y>30?y-12:y+18;ctx.fillStyle='#15121bdd';ctx.fillRect(px-4,py-12,tw+8,18);ctx.fillStyle='#fff';ctx.fillText(label,px,py+1);}
 marker(ox,oy,route.a[0],'#e8b9cb');marker(dest[0],dest[1],route.b[0],'#fff');ctx.font='10px Arial';ctx.fillStyle='#b8a9b9';ctx.fillText('N ↑',14,20);
 const barNM=Math.max(100,Math.round(90/scale/100)*100),bar=barNM*scale;ctx.strokeStyle='#d9c0cf';ctx.beginPath();ctx.moveTo(15,h-20);ctx.lineTo(15+bar,h-20);ctx.stroke();ctx.fillText(barNM.toLocaleString('en-GB')+' NM',15,h-26);
}
new ResizeObserver(drawMap).observe($('range-map'));render();
