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
 const submit=enquiry.querySelector('button[type="submit"]'), result=g('enquiry-result'), feedback=g('enquiry-feedback');
 let token='', widget=null, sending=false, sent=false;
 const liveHost=location.hostname==='latitudeconnections.co.uk';
 const showStatus=(message,focus=false)=>{result.hidden=false;feedback.textContent=message;if(focus){feedback.focus({preventScroll:true});result.scrollIntoView({block:'nearest'});}};
 const syncButton=()=>{submit.disabled=!liveHost||!token||sending||sent;submit.textContent=sending?'Sending enquiry…':sent?'Enquiry sent':'Send enquiry';};
 function invalidateSummary(){if(sending)return;if(sent){sent=false;syncButton();}result.hidden=true;feedback.textContent='';}
 types.forEach(t=>t.addEventListener('change',()=>{updateType();invalidateSummary();}));
 g('journey').addEventListener('change',updateJourney);g('travel-date').addEventListener('change',updateJourney);
 enquiry.addEventListener('input',e=>{if(!e.target.closest('#enquiry-result'))invalidateSummary();});
 const updateContact=()=>{g('contact-phone').required=g('contact-preference').value==='Phone';};
 g('contact-preference').addEventListener('change',updateContact);updateContact();updateType();
 enquiry.addEventListener('submit',async e=>{
   e.preventDefault();
   if(sending||sent||!liveHost)return;
   g('to').setCustomValidity('');
   if(trim(g('from').value).toLowerCase()===trim(g('to').value).toLowerCase()&&g('journey').value!=='Multi-city')g('to').setCustomValidity('Choose a different destination.');
   if(!enquiry.reportValidity())return;
   if(!token){showStatus('Please complete the security verification first.',true);return;}
   const payload=Object.fromEntries(new FormData(enquiry));payload.token=token;delete payload['cf-turnstile-response'];
   sending=true;syncButton();showStatus('Sending your enquiry securely…');
   try{
     const response=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'same-origin',cache:'no-store'});
     const reply=await response.json();
     if(!response.ok||reply.ok!==true||!/^LC-[A-F0-9]{8}$/.test(reply.reference||''))throw new Error(reply.error||'We could not confirm delivery. Please check and try again.');
     sent=true;window.latitudeAnalyticsEvent?.('generate_lead');showStatus('Thank you. Your enquiry has been sent to Latitude. Reference: '+reply.reference+'. This is not a confirmed booking.',true);
   }catch(error){showStatus(error instanceof SyntaxError?'We could not confirm delivery. Please try again.':(error.message||'Could not send your enquiry. Please try again.'),true);}
   finally{sending=false;token='';if(widget!==null&&window.turnstile)window.turnstile.reset(widget);syncButton();}
 });
 g('to').addEventListener('input',()=>g('to').setCustomValidity(''));g('from').addEventListener('input',()=>g('to').setCustomValidity(''));
 g('journey').addEventListener('change',()=>g('to').setCustomValidity(''));
 if(!liveHost){
   const link=document.createElement('a');link.href='https://latitudeconnections.co.uk/enquire'+location.search;link.textContent='Open the live Latitude enquiry form';link.className='button pink';g('enquiry-security').append(link);
   showStatus('This is a preview address. Use the main Latitude website to submit.');
 }else{
   const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
   script.onload=()=>{
     try{widget=window.turnstile.render('#enquiry-security',{sitekey:'0x4AAAAAAGzR9xuDrSKfa1KP',theme:'dark',size:'flexible',action:'charter_enquiry',callback:value=>{token=value;syncButton();},'expired-callback':()=>{token='';syncButton();},'error-callback':()=>{token='';syncButton();showStatus('Security verification failed. Refresh the page and try again.');}});}catch{showStatus('Security verification unavailable. Refresh the page and try again.');}
   };
   script.onerror=()=>showStatus('Security verification could not load. Refresh the page and try again.');
   document.head.append(script);
 }
 syncButton();
}
