'use strict';
/*
 * Global airport catalogue for Latitude Connections.
 * Source: OurAirports (public domain), curated worldwide airport mirror:
 * https://github.com/srestre/world-countries-cities-db/tree/main/airports
 * The existing hand-reviewed airports.js remains the offline/CDN-failure fallback.
 * This is airport reference data, NOT a runway suitability/availability database.
 */
(function(){
 const source='https://cdn.jsdelivr.net/gh/srestre/world-countries-cities-db@main/airports/airports.json';
 const allowed=new Set(['large_airport','medium_airport','small_airport']);
 const validCode=(s,n)=>typeof s==='string'&&new RegExp('^[A-Z0-9]{'+n+'}$').test(s);
 const usedIATA=new Set(AIRPORTS.map(a=>a[0]).filter(s=>s.length===3));
 const usedICAO=new Set(AIRPORTS.map(a=>a[1]).filter(s=>s.length===4));
 const usedPrimary=new Set(AIRPORTS.map(a=>a[0]));
 const status={source,loaded:false,added:0,total:AIRPORTS.length,error:null};
 window.latitudeAirportStatus=status;
 window.latitudeAirportsReady=fetch(source,{cache:'force-cache'}).then(res=>{
  if(!res.ok)throw Error('Airport data HTTP '+res.status);
  return res.json();
 }).then(payload=>{
  const records=Array.isArray(payload)?payload:(Array.isArray(payload.airports)?payload.airports:null);
  if(!records)throw Error('Unexpected airport data format');
  for(const raw of records){
   if(!raw||!allowed.has(raw.type))continue;
   const iata=String(raw.iata||'').trim().toUpperCase();
   const icao=String(raw.icao||raw.ident||'').trim().toUpperCase();
   const a=validCode(iata,3)?iata:'';
   const b=validCode(icao,4)?icao:'';
   if(!a&&!b)continue;
   const lat=Number(raw.lat),lon=Number(raw.lng);
   if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)continue;
   if(a&&usedIATA.has(a))continue;
   if(b&&usedICAO.has(b))continue;
   const primary=a||b,secondary=b||primary;
   if(usedPrimary.has(primary))continue;
   const city=String(raw.municipality||'').trim();
   const name=String(raw.name||'').trim();
   if(!name&&!city)continue;
   const label=city&&name&&!name.toLowerCase().includes(city.toLowerCase())?city+' — '+name:(name||city);
   AIRPORTS.push([primary,secondary,label,lat,lon]);
   usedPrimary.add(primary);
   if(a)usedIATA.add(a);
   if(b)usedICAO.add(b);
   status.added++;
  }
  status.loaded=true;status.total=AIRPORTS.length;
  document.dispatchEvent(new CustomEvent('latitude-airports-updated',{detail:{...status}}));
  return status;
 }).catch(err=>{
  status.error=String(err?.message||err);
  document.dispatchEvent(new CustomEvent('latitude-airports-updated',{detail:{...status}}));
  return status;
 });
})();
