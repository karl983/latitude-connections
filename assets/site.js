'use strict';
const mobile=document.querySelector('.mobile-toggle'),nav=document.querySelector('#nav');
if(mobile&&nav){mobile.addEventListener('click',()=>{const expanded=mobile.getAttribute('aria-expanded')==='true';mobile.setAttribute('aria-expanded',String(!expanded));nav.classList.toggle('open',!expanded);});}
const enquiry=document.querySelector('#enquiry-form');
if(enquiry){
 const q=new URLSearchParams(location.search);
 const g=id=>document.getElementById(id);
 for(const [param,id] of [['type','charter-type'],['from','from'],['to','to'],['pax','passengers'],['date','travel-date']])if(q.has(param))g(id).value=q.get(param);
 const today=new Date();g('travel-date').min=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
 enquiry.addEventListener('submit',e=>{e.preventDefault();if(!enquiry.reportValidity())return;const f=new FormData(enquiry);
 g('summary').value=['LATITUDE CONNECTIONS — CHARTER ENQUIRY','Charter type: '+f.get('type'),'Departure: '+f.get('from'),'Destination: '+f.get('to'),'Date: '+(f.get('date')||'Flexible'),'Passengers: '+f.get('passengers'),'Journey: '+f.get('journey'),'Additional requirements: '+(f.get('notes')||'None'),'','Prepared in the website preview. No enquiry has been sent.'].join('\n');
 g('enquiry-result').hidden=false;g('enquiry-feedback').textContent='Your itinerary is ready. It has not been submitted.';g('enquiry-result').scrollIntoView({block:'nearest'});});
 g('copy-enquiry').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(g('summary').value);g('enquiry-feedback').textContent='Itinerary copied.';}catch{g('summary').select();g('enquiry-feedback').textContent='Select and copy the itinerary manually.';}});
 g('download-enquiry').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob([g('summary').value],{type:'text/plain'}));const a=document.createElement('a');a.href=url;a.download='latitude-charter-enquiry.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
}
