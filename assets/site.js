'use strict';
const mobile=document.querySelector('.mobile-toggle'),nav=document.querySelector('#nav');
if(mobile&&nav){
  const setMenu=expanded=>{mobile.setAttribute('aria-expanded',String(expanded));nav.classList.toggle('open',expanded);};
  mobile.addEventListener('click',()=>setMenu(mobile.getAttribute('aria-expanded')!=='true'));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);mobile.focus();}});
}
const enquiry=document.querySelector('#enquiry-form');
if(enquiry){
 const q=new URLSearchParams(location.search),g=id=>document.getElementById(id);
 const trim=v=>String(v??'').trim(),today=new Date(),todayISO=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
 const types=[...enquiry.querySelectorAll('input[name="type"]')];
 const charterType=()=>types.find(el=>el.checked)?.value||'private';
 if(q.get('type')==='commercial')types.find(el=>el.value==='commercial').checked=true;
 for(const [param,id] of [['from','from'],['to','to'],['pax','passengers'],['date','travel-date'],['aircraft','private-aircraft']])if(q.has(param))g(id).value=q.get(param);
 g('travel-date').min=todayISO;g('return-date').min=todayISO;
 function showGroup(id,shown){
   const el=g(id);el.hidden=!shown;
   for(const f of el.querySelectorAll('input,select,textarea'))f.disabled=!shown;
 }
 function updateJourney(){
   const kind=g('journey').value,commercial=charterType()==='commercial';
   showGroup('return-fields',kind==='Return');
   showGroup('multi-fields',kind==='Multi-city');
   g('legs').required=kind==='Multi-city';
   g('return-date').min=g('travel-date').value||todayISO;
   g('programme').required=commercial&&kind==='Repeat programme';
 }
 function updateType(){
   const commercial=charterType()==='commercial';
   showGroup('private-fields',!commercial);showGroup('commercial-fields',commercial);
   g('company').required=commercial;
   if(commercial&&g('passengers').value==='4'&&!q.has('pax'))g('passengers').value='';
   g('company-label').textContent=commercial?'Company / organisation *':'Company / organisation (optional)';
   g('passengers').max=commercial?'850':'19';
   g('programme-option').disabled=!commercial;g('programme-option').hidden=!commercial;
   if(!commercial&&g('journey').value==='Repeat programme')g('journey').value='One way';
   updateJourney();
 }
 function invalidateSummary(){g('enquiry-result').hidden=true;g('summary').value='';g('enquiry-feedback').textContent='';}
 types.forEach(t=>t.addEventListener('change',()=>{updateType();invalidateSummary();}));
 g('journey').addEventListener('change',updateJourney);g('travel-date').addEventListener('change',updateJourney);
 enquiry.addEventListener('input',e=>{if(!e.target.closest('#enquiry-result'))invalidateSummary();});
 const updateContact=()=>{g('contact-phone').required=g('contact-preference').value==='Phone';};
 g('contact-preference').addEventListener('change',updateContact);updateContact();updateType();
 enquiry.addEventListener('submit',e=>{
   e.preventDefault();
   g('to').setCustomValidity('');
   if(trim(g('from').value).toLowerCase()===trim(g('to').value).toLowerCase()&&g('journey').value!=='Multi-city')g('to').setCustomValidity('Choose a different destination.');
   if(!enquiry.reportValidity())return;
   const f=new FormData(enquiry),v=(n,fallback='Not specified')=>trim(f.get(n))||fallback,
     commercial=charterType()==='commercial',journey=v('journey'),lines=[
       'LATITUDE CONNECTIONS — '+(commercial?'COMMERCIAL':'PRIVATE')+' CHARTER ENQUIRY','',
       'ITINERARY','Departure: '+v('from'),'Destination: '+v('to'),'Journey: '+journey,
       'Passengers: '+v('passengers'),'Departure date: '+v('date','Flexible / to be agreed'),'Preferred local departure time: '+v('departureTime'),'Timing flexibility: '+v('flexibility')
     ];
   if(journey==='Return')lines.push('Return date: '+v('returnDate','Flexible / to be agreed'),'Preferred local return time: '+v('returnTime'));
   if(journey==='Multi-city')lines.push('Additional sectors: '+v('legs'));
   lines.push('',commercial?'COMMERCIAL REQUIREMENTS':'PRIVATE REQUIREMENTS');
   if(commercial)lines.push('Organisation type: '+v('organisationType'),'Charter scope: '+v('charterScope'),'Aircraft / seat preference: '+v('commercialAircraft'),'Flights / rotations: '+v('rotations'),'Programme: '+v('programme'),'Baggage / cargo / services: '+v('commercialLoad'));
   else lines.push('Aircraft class: '+v('privateAircraft'),'Purpose: '+v('privatePurpose'),'Baggage / equipment: '+v('luggage'));
   lines.push('Indicative budget: '+v('budget'),'Additional requirements: '+v('notes'),'','CONTACT','Full name: '+v('contactName'),'Email: '+v('email'),'Telephone: '+v('phone'),'Company: '+v('company'),'Preferred contact: '+v('contactPreference'),'','Prepared locally in the website preview. This enquiry has NOT been sent.');
   g('summary').value=lines.join('\n');g('enquiry-result').hidden=false;g('enquiry-feedback').textContent='Your itinerary is ready to copy or download. It has not been submitted.';g('enquiry-result').scrollIntoView({block:'nearest'});
 });
 g('to').addEventListener('input',()=>g('to').setCustomValidity(''));g('from').addEventListener('input',()=>g('to').setCustomValidity(''));
 g('journey').addEventListener('change',()=>g('to').setCustomValidity(''));
 g('copy-enquiry').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(g('summary').value);g('enquiry-feedback').textContent='Itinerary copied. Nothing was sent.';}catch{g('summary').select();g('enquiry-feedback').textContent='Select and copy the itinerary manually.';}});
 g('download-enquiry').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([g('summary').value],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='latitude-charter-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 enquiry.querySelector('button[type="submit"]').disabled=false;
}
