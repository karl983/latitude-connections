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
 const journeyStage=g('journey-stage'),contactStage=g('contact-stage'),extra=g('extra-requirements');
 const tripButtons=[...enquiry.querySelectorAll('[data-journey]')],pax=g('passengers');
 // Keep the charter enquiry quick with the enlarged global airport catalogue.
 // Offer matched airports only; the user can still enter a city or private location.
 if(typeof AIRPORTS!=='undefined'){
  const datalist=g('enquiry-airports');
  const category={L:'Large airport',M:'Regional airport',S:'Small airport',W:'Seaplane base',H:'Heliport'};
  const suggestions=input=>{
   const term=input.value.trim().toLowerCase(),matches=[];
   if(term.length>=2){
    for(const a of AIRPORTS){
     if(matches.length>=30)break;
     if(a[0].toLowerCase().startsWith(term)||a[1].toLowerCase().startsWith(term)||a[2].toLowerCase().includes(term))matches.push(a);
    }
   }
   const fragment=document.createDocumentFragment();
   for(const a of matches){const option=document.createElement('option');option.value=a[2]+' ('+a[0]+')';option.label=a[1]+' · '+(category[a[5]]||'Airport');fragment.append(option);}
   datalist.replaceChildren(fragment);
  };
  for(const id of ['from','to']){g(id).addEventListener('input',()=>suggestions(g(id)));g(id).addEventListener('focus',()=>suggestions(g(id)));}
 }
 function updateStepper(){const n=Number(pax.value);g('pax-minus').disabled=!pax.value||n<=Number(pax.min);g('pax-plus').disabled=n>=Number(pax.max);}
 function stepPax(delta){const n=pax.value===''?0:Number(pax.value);pax.value=String(Math.min(Number(pax.max),Math.max(Number(pax.min),n+delta)));updateStepper();invalidateSummary();}
 g('pax-minus').addEventListener('click',()=>stepPax(-1));g('pax-plus').addEventListener('click',()=>stepPax(1));pax.addEventListener('input',updateStepper);
 g('swap-enquiry').addEventListener('click',()=>{const from=g('from'),to=g('to');[from.value,to.value]=[to.value,from.value];to.setCustomValidity('');invalidateSummary();});
 tripButtons.forEach(b=>b.addEventListener('click',()=>{g('journey').value=b.dataset.journey;g('journey').dispatchEvent(new Event('change',{bubbles:true}));invalidateSummary();}));
 function showGroup(id,shown){
   const el=g(id);el.hidden=!shown;
   for(const f of el.querySelectorAll('input,select,textarea'))f.disabled=!shown;
 }
 function updateJourney(){
   const kind=g('journey').value,commercial=charterType()==='commercial';
   showGroup('return-fields',kind==='Return');showGroup('return-time-field',kind==='Return');
   for(const b of tripButtons){b.setAttribute('aria-pressed',String(b.dataset.journey===kind));if(b.dataset.journey==='Repeat programme')b.hidden=!commercial;}
   g('preferences-status').textContent=commercial&&kind==='Repeat programme'?'Programme details required':'Optional';
   showGroup('multi-fields',kind==='Multi-city');
   g('legs').required=kind==='Multi-city';
   g('return-date').min=g('travel-date').value||todayISO;
   g('return-date').required=kind==='Return';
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
   updateJourney();updateStepper();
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
 function validateJourney(){
   g('to').setCustomValidity('');g('from').setCustomValidity('');
   if(!trim(g('from').value))g('from').setCustomValidity('Enter a departure city or airport.');
   if(!trim(g('to').value))g('to').setCustomValidity('Enter a destination city or airport.');
   if(trim(g('from').value).toLowerCase()===trim(g('to').value).toLowerCase()&&trim(g('from').value)&&g('journey').value!=='Multi-city')g('to').setCustomValidity('Choose a different destination.');
   for(const el of journeyStage.querySelectorAll('input,select,textarea'))if(!el.disabled&&!el.checkValidity()){el.reportValidity();return false;}
   return true;
 }
 function showJourney(){contactStage.hidden=true;journeyStage.hidden=false;g('from').focus({preventScroll:true});journeyStage.scrollIntoView({block:'nearest'});}
 function advance(){
   if(!validateJourney())return;
   const dates=[g('travel-date').value,g('journey').value==='Return'?g('return-date').value:''].filter(Boolean).map(d=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}));
   g('enquiry-route-summary').textContent=trim(g('from').value)+' → '+trim(g('to').value);
   g('enquiry-trip-summary').textContent=[g('journey').value,pax.value+' passenger'+(pax.value==='1'?'':'s'),...dates].join(' · ');
   extra.open=g('programme').required;
   journeyStage.hidden=true;contactStage.hidden=false;
   g('contact-stage-title').focus({preventScroll:true});contactStage.scrollIntoView({block:'start'});
   activateVerification();
 }
 g('enquiry-next').addEventListener('click',advance);g('enquiry-next').disabled=false;g('enquiry-back').addEventListener('click',showJourney);
 enquiry.addEventListener('submit',async e=>{
   e.preventDefault();
   if(!journeyStage.hidden){advance();return;}
   if(sending||sent||!liveHost)return;
   // Open the relevant step or optional disclosure before native validation.
   for(const el of enquiry.querySelectorAll('input,select,textarea'))if(!el.disabled&&!el.checkValidity()){
     if(journeyStage.contains(el))showJourney();
     if(extra.contains(el))extra.open=true;
     el.reportValidity();return;
   }
   if(!token){showStatus('Please complete the security verification first.',true);return;}
   const payload=Object.fromEntries(new FormData(enquiry));payload.token=token;delete payload['cf-turnstile-response'];
   sending=true;syncButton();showStatus('Sending your enquiry securely…');
   try{
     const response=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'same-origin',cache:'no-store'});
     const reply=await response.json();
     if(!response.ok||reply.ok!==true||!/^LC-[A-F0-9]{8}$/.test(reply.reference||''))throw new Error(reply.error||'We could not confirm delivery. Please check and try again.');
     sent=true;showStatus('Thank you. Your enquiry has been sent to Latitude. Reference: '+reply.reference+'. This is not a confirmed booking.',true);
   }catch(error){showStatus(error instanceof SyntaxError?'We could not confirm delivery. Please try again.':(error.message||'Could not send your enquiry. Please try again.'),true);}
   finally{sending=false;token='';if(widget!==null&&window.turnstile)window.turnstile.reset(widget);syncButton();}
 });
 g('to').addEventListener('input',()=>g('to').setCustomValidity(''));g('from').addEventListener('input',()=>{g('to').setCustomValidity('');g('from').setCustomValidity('');});
 g('journey').addEventListener('change',()=>g('to').setCustomValidity(''));
 let verificationStarted=false;
 function activateVerification(){
 if(verificationStarted)return;verificationStarted=true;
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
 }
 syncButton();
}
