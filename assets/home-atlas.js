'use strict';
(() => {
 const canvas=document.getElementById('home-range-map');
 if(!canvas || typeof NATURAL_EARTH_LAND==='undefined')return;
 const DEG=Math.PI/180,R=3440.065,f0=57.5425*DEG,l0=-4.0475*DEG;
 function project(lat,lon){const f=lat*DEG,dl=lon*DEG-l0,c=Math.acos(Math.max(-1,Math.min(1,Math.sin(f0)*Math.sin(f)+Math.cos(f0)*Math.cos(f)*Math.cos(dl))));if(c>Math.PI-1e-5)return null;const k=c<1e-6?1:c/Math.sin(c);return [R*k*Math.cos(f)*Math.sin(dl),-R*k*(Math.cos(f0)*Math.sin(f)-Math.sin(f0)*Math.cos(f)*Math.cos(dl))];}
 const land=NATURAL_EARTH_LAND.map(p=>p.map(r=>r.map(([lat,lon])=>project(lat,lon))));
 function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);
 const x=w*.5,y=h*.49,s=Math.min(w,h)*.47/7500;
 const p=xy=>xy?[x+xy[0]*s,y+xy[1]*s]:null;
 const bg=ctx.createRadialGradient(x,y,0,x,y,Math.max(w,h)*.65);bg.addColorStop(0,'#241f2a');bg.addColorStop(1,'#100f12');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 function trace(pts,closed=false){let last=null,valid=true;for(const q of pts){const a=p(q);if(!a){last=null;valid=false;continue;}if(!last||Math.hypot(a[0]-last[0],a[1]-last[1])>R*4*s){ctx.moveTo(...a);if(last)valid=false;}else ctx.lineTo(...a);last=a;}if(closed&&valid)ctx.closePath();return valid;}
 ctx.strokeStyle='#ad91a225';ctx.lineWidth=.65;
 for(let a=-60;a<=75;a+=15){const v=[];for(let b=-180;b<=180;b+=3)v.push(project(a,b));ctx.beginPath();trace(v);ctx.stroke();}
 for(let b=-180;b<180;b+=20){const v=[];for(let a=-85;a<=85;a+=2)v.push(project(a,b));ctx.beginPath();trace(v);ctx.stroke();}
 ctx.fillStyle='#514552';ctx.strokeStyle='#967f92';ctx.lineWidth=.75;
 for(const poly of land){ctx.beginPath();let valid=true;for(const ring of poly){if(!trace(ring,true))valid=false;}if(valid)ctx.fill('evenodd');ctx.stroke();}
 for(const [nm,color] of [[7500,'#d5a2bd'],[3340,'#e7b9cb'],[1178,'#f5d6e5']]){ctx.beginPath();ctx.arc(x,y,nm*s,0,Math.PI*2);ctx.fillStyle=color+'0b';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=1.2;ctx.stroke();}
 ctx.font='10px Arial';ctx.fillStyle='#e0c5d5';
 for(const [name,lat,lon] of [['New York',40.64,-73.78],['Dubai',25.25,55.36],['Cape Town',-33.97,18.60],['Singapore',1.36,103.99]]){const a=p(project(lat,lon));if(!a||a[0]<10||a[0]>w-58||a[1]<14||a[1]>h-10)continue;ctx.beginPath();ctx.arc(a[0],a[1],2.3,0,Math.PI*2);ctx.fill();ctx.fillText(name,a[0]+6,a[1]+3);}
 ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.shadowColor='#f6c1dc';ctx.shadowBlur=15;ctx.fillStyle='#ffe4ef';ctx.fill();ctx.shadowBlur=0;ctx.font='bold 11px Arial';ctx.textAlign='center';ctx.fillText('INVERNESS · INV',x,y-13);
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(draw).observe(canvas);else window.addEventListener('resize',draw);draw();
})();
