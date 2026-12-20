const encoder = new TextEncoder();
const json = (data,status=200,extra={}) => new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer',...extra}});
const hex = bytes => [...new Uint8Array(bytes)].map(b=>b.toString(16).padStart(2,'0')).join('');
const digest = async s => hex(await crypto.subtle.digest('SHA-256',encoder.encode(s)));
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const timingEqual = (a,b) => {if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0;};
async function sign(s,secret){const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(s)));}
const cookie = (value,seconds=28800) => `__Host-latitude_session=${value}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${value?seconds:0}`;
async function authorised(req,secret){const value=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)__Host-latitude_session=([^;]+)/)?.[1]||'';const parts=value.split('.');if(parts.length!==3||!/^\d+$/.test(parts[0])||!/^\w{64}$/.test(parts[1])||Number(parts[0])<=Date.now())return false;return timingEqual(parts[2],await sign(parts.slice(0,2).join('.'),secret));}
const str=(v,max=200)=>{if(typeof v!=='string'||v.length>max)throw Error('Invalid text field.');return v.trim();};
const required=(v,max)=>{let s=str(v,max);if(!s)throw Error('Required field is empty.');return s;};
const date=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||!Number.isFinite(Date.parse(v))||new Date(v).toISOString().slice(0,10)!==v)throw Error('Invalid date.');return v;};
const amount=v=>{if(!Number.isSafeInteger(v)||v<0||v>1000000000)throw Error('Invalid price.');return v;};
const photoKeys=['private','commercial','none'];
const journeyTypes=['One way','Return','Multi-city','Repeat programme'];
const enquiryLabels=['Reference','Received','Departure','Destination','Journey','Passengers','Departure date','Preferred local departure time','Flexibility','Return date','Preferred local return time','Additional legs / stops','Additional legs','Additional sectors','Aircraft class','Purpose','Baggage / equipment','Organisation type','Charter scope','Aircraft / seating','Flights / rotations','Programme','Baggage / cargo / service','Indicative budget','Additional requirements','Full name','Email','Phone','Company','Preferred contact'];
export function parseEnquiry(raw){
 const source=str(raw,18000).replace(/\r\n?/g,'\n');
 const lines=source.split('\n');const heading=lines.find(line=>/^(PRIVATE|COMMERCIAL) CHARTER ENQUIRY$/i.test(line.trim()));
 if(!heading)throw Error('Paste the full original Latitude enquiry email, including its heading and reference.');
 const type=heading.trim().toLowerCase().startsWith('private')?'private':'commercial';
 const fields={};let active='';
 for(const line of lines.slice(lines.indexOf(heading)+1)){
  if(/^(ITINERARY|PRIVATE REQUIREMENTS|COMMERCIAL REQUIREMENTS|CONTACT|Website enquiry only)/i.test(line.trim())){active='';continue;}
  const colon=line.indexOf(':');const label=colon>0?line.slice(0,colon).trim():'';
  if(enquiryLabels.includes(label)){
   if(Object.hasOwn(fields,label))throw Error('Repeated enquiry field: '+label+'. Paste one original message only.');
   active=label;fields[label]=line.slice(colon+1).trim();
  }else if(active&&line.trim())fields[active]+='\n'+line.trim();
 }
 return enquiryDraft(type,fields,source);
}
export function enquiryDraft(type,fields,source){
 if(!['private','commercial'].includes(type)||!fields||typeof fields!=='object')throw Error('Invalid enquiry data.');
 const safeFields={};for(const label of enquiryLabels)if(Object.hasOwn(fields,label))safeFields[label]=str(fields[label],2000);fields=safeFields;source=str(source,18000);
 const get=k=>fields[k]==='Not specified'?'':fields[k]||'';
 const reference=required(get('Reference'),12);if(!/^LC-[A-F0-9]{8}$/.test(reference))throw Error('Missing or invalid enquiry reference.');
 const from=required(get('Departure'),120),to=required(get('Destination'),120),depart=date(get('Departure date')),returnDate=get('Return date')?date(get('Return date')):'',journey=get('Journey'),pax=Number(get('Passengers'));
 if(!journeyTypes.includes(journey)||!Number.isInteger(pax)||pax<1||pax>(type==='private'?19:850)||journey==='Return'&&!returnDate||returnDate&&returnDate<depart)throw Error('Enquiry journey is incomplete or invalid. Check the original email.');
 const client=required(get('Full name'),150),email=required(get('Email'),200);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('Enquiry email address is invalid.');
 return {client,email,from,to,depart,returnDate,pax,journey,expires:Date.now()+86400000,notes:'',options:[{aircraft:'',category:'',operator:'',seats:pax,flightTime:'',luggage:'',notes:'',included:'',excluded:'',photo:type,cost:0,price:0,source:'',operatorExpiry:''}],enquiry:{reference,type,fields,raw:source}};
}
export function validate(input,{draft=false}={}){
 if(!input||typeof input!=='object')throw Error('Invalid proposal.');
 const pax=Number(input.pax);if(!Number.isInteger(pax)||pax<1||pax>850)throw Error('Passenger count must be 1–850.');
 const depart=date(input.depart),returnDate=input.returnDate?date(input.returnDate):'',journey=input.journey|| (returnDate?'Return':'One way');
 if(!journeyTypes.includes(journey)||returnDate&&returnDate<depart||journey==='Return'&&!returnDate||journey==='One way'&&returnDate)throw Error('Check journey type and return date.');
 const expires=Date.parse(input.expires);if(!Number.isFinite(expires)||expires<=Date.now()||expires>Date.now()+30*86400000)throw Error('Validity must be within the next 30 days.');
 if(!Array.isArray(input.options)||!input.options.length||input.options.length>5)throw Error('Enter 1–5 aircraft options.');
 const notes=str(input.notes,1200);if(!draft&&['Multi-city','Repeat programme'].includes(journey)&&!notes)throw Error('Add the confirmed sector schedule and what the total covers in the customer itinerary notes.');
 const options=input.options.map((o,i)=>{
  const operatorExpiry=Date.parse(o.operatorExpiry);if(!draft&&(!Number.isFinite(operatorExpiry)||operatorExpiry<expires))throw Error('Proposal validity cannot exceed any operator quote validity.');
  const cost=amount(o.cost),price=amount(o.price);if(!draft&&(price<cost||!price))throw Error('Customer price must cover operator cost.');
  const seats=Number(o.seats);if(!Number.isInteger(seats)||seats<1||seats>850||!draft&&seats<pax)throw Error('Aircraft seats must cover passengers.');
  const t=draft?str:required;
  return {id:String(i+1),aircraft:t(o.aircraft,100),category:t(o.category,60),seats,flightTime:str(o.flightTime,60),luggage:str(o.luggage,160),notes:str(o.notes,1200),included:t(o.included,700),excluded:str(o.excluded,700),photo:photoKeys.includes(o.photo)?o.photo:'none',operator:t(o.operator,150),cost,price,source:t(o.source,200),operatorExpiry:Number.isFinite(operatorExpiry)?new Date(operatorExpiry).toISOString():''};
 });
 const q={client:required(input.client,150),email:str(input.email,200),from:required(input.from,120),to:required(input.to,120),depart,returnDate,pax,journey,expires,notes,options};
 if(input.enquiry?.raw)q.enquiry=enquiryDraft(input.enquiry.type,input.enquiry.fields,input.enquiry.raw).enquiry;
 return q;
}
export function customerView(row){const q=JSON.parse(row.data);return {reference:row.id,from:q.from,to:q.to,depart:q.depart,returnDate:q.returnDate,pax:q.pax,journey:q.journey||(q.returnDate?'Return':'One way'),expires:q.expires,notes:q.notes,selected:row.selection||null,options:q.options.map(({id,aircraft,category,seats,flightTime,luggage,notes,included,excluded,photo,price,operator})=>({id,aircraft,category,seats,flightTime,luggage,notes,included,excluded,photo,price,operator}))};}
async function limit(db,key,cap){const window=Math.floor(Date.now()/900000);if(Math.random()<0.05)await db.prepare('DELETE FROM portal_limits WHERE window<?').bind(window-4).run();const row=await db.prepare('INSERT INTO portal_limits (key, window, count) VALUES (?, ?, 1) ON CONFLICT(key,window) DO UPDATE SET count=count+1 RETURNING count').bind(key,window).first();return row.count<=cap;}
const expiryOk=row=>row&&row.status==='issued'&&row.expires_at>Date.now();
// Production data is never exposed on immutable or root Pages preview hosts.
const previewHost=host=>/^[a-z0-9-]+\.latitude-connections\.pages\.dev$/.test(host);
const productionHost=host=>host==='latitudeconnections.co.uk';
const decode64url=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/').padEnd(Math.ceil(s.length/4)*4,'=')),c=>c.charCodeAt(0));
const decodeJwtPart=s=>JSON.parse(new TextDecoder().decode(decode64url(s)));
export async function accessIdentity(req,env){
 try{
  const issuer=env.PORTAL_ACCESS_ISSUER,aud=env.PORTAL_ACCESS_AUD,allowed=(env.PORTAL_ALLOWED_EMAILS||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
  if(!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer||'')||!aud||!allowed.length)return null;
  const token=req.headers.get('Cf-Access-Jwt-Assertion')||'';
  if(token.length>12000)return null;
  const parts=token.split('.');if(parts.length!==3)return null;
  const [h,payload,sig]=parts,header=decodeJwtPart(h),claims=decodeJwtPart(payload),now=Math.floor(Date.now()/1000);
  if(header.alg!=='RS256'||typeof header.kid!=='string'||claims.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(aud)||!Number.isFinite(claims.exp)||claims.exp<=now||claims.nbf&&claims.nbf>now||typeof claims.email!=='string'||!allowed.includes(claims.email.toLowerCase()))return null;
  const response=await fetch(issuer+'/cdn-cgi/access/certs',{cf:{cacheTtl:300,cacheEverything:true}});if(!response.ok)return null;
  const certs=await response.json(),jwk=certs.keys?.find(k=>k.kid===header.kid&&k.kty==='RSA');if(!jwk)return null;
  const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,decode64url(sig),encoder.encode(h+'.'+payload))?claims.email:null;
 }catch{return null;}
}
export async function onRequest({request:req,env,params}){const db=env.PORTAL_DB,secret=env.PORTAL_SESSION_SECRET,pw=env.PORTAL_ADMIN_PASSWORD,url=new URL(req.url),preview=previewHost(url.hostname),production=productionHost(url.hostname);if(!db||!preview&&!production||preview&&(!secret||secret.length<32||!pw||pw.length<8)||production&&(!env.PORTAL_ACCESS_ISSUER||!env.PORTAL_ACCESS_AUD||!env.PORTAL_ALLOWED_EMAILS)){console.warn('Portal configuration incomplete',{databaseBound:!!db,sessionSecretConfigured:!!secret&&secret.length>=32,adminPasswordConfigured:!!pw&&pw.length>=8});return json({error:'Charter portal is not configured. Contact Latitude Connections.'},503);}const rawPath=(params.path||[]).join('/'),path=rawPath.startsWith('staff/')?rawPath.slice(6):rawPath,method=req.method;try{
 if(production&&!rawPath.startsWith('staff/')&&!['proposal','select'].includes(rawPath))return json({error:'Not found.'},404);
 const sessionKey=preview?await sign('latitude-session-v2:'+pw,secret):'';
 if(method==='POST'&&req.headers.get('Origin')!==url.origin)return json({error:'Origin denied.'},403);
 if(method!=='GET'&&method!=='POST')return json({error:'Method not allowed.'},405);
 let input={};if(method==='POST'){if(!req.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON required.'},415);const body=await req.text();if(body.length>60000)return json({error:'Request too large.'},413);try{input=JSON.parse(body);}catch{return json({error:'Invalid JSON.'},400);}}
 if(path==='login'&&method==='POST'){if(!preview)return json({error:'Production access uses your authorised email sign-in.'},403);const ip=await digest(req.headers.get('CF-Connecting-IP')||'unknown');if(!await limit(db,'login:'+ip,8)||!await limit(db,'login:global',60))return json({error:'Too many sign-in attempts. Try again in 15 minutes.'},429);if(!timingEqual(await digest(typeof input.password==='string'?input.password:''),await digest(pw)))return json({error:'Incorrect access password.'},401);const seconds=input.remember===true?2592000:28800;const val=`${Date.now()+seconds*1000}.${random()}`;return json({ok:true},200,{'Set-Cookie':cookie(`${val}.${await sign(val,sessionKey)}`,seconds)});}
 if(path==='logout'&&method==='POST')return json({ok:true},200,{'Set-Cookie':cookie('')});
 if(path==='proposal'&&method==='POST'){const token=input.token;if(typeof token!=='string'||!/^([a-f0-9]{64})$/.test(token))return json({error:'Proposal link is invalid or expired.'},404);const row=await db.prepare('SELECT * FROM portal_quotes WHERE token_hash=?').bind(await digest(token)).first();if(!expiryOk(row))return json({error:'Proposal link is invalid, revoked or expired. Please contact Latitude.'},404);return json(customerView(row));}
 if(path==='select'&&method==='POST'){const token=input.token;if(typeof token!=='string'||!/^([a-f0-9]{64})$/.test(token))return json({error:'Invalid proposal.'},404);const row=await db.prepare('SELECT * FROM portal_quotes WHERE token_hash=?').bind(await digest(token)).first();if(!expiryOk(row))return json({error:'Proposal expired or withdrawn.'},404);if(!JSON.parse(row.data).options.some(o=>o.id===input.option))return json({error:'Invalid aircraft selection.'},400);const result=await db.prepare("UPDATE portal_quotes SET selection=?, selected_at=? WHERE id=? AND status='issued' AND expires_at>? AND token_hash=? AND selection IS NULL").bind(input.option,Date.now(),row.id,Date.now(),await digest(token)).run();if(!result.meta.changes)return json({error:'A preference was already recorded or this proposal is unavailable. Contact Latitude to change your choice.'},409);return json({ok:true});}
 if(preview?!await authorised(req,sessionKey):!await accessIdentity(req,env))return json({error:'Sign in required.'},401);
 if(path==='session'&&method==='GET')return json({ok:true});
 if(path==='quotes'&&method==='GET'){const {results}=await db.prepare('SELECT id,status,data,expires_at,selection,selected_at,updated_at FROM portal_quotes ORDER BY updated_at DESC LIMIT 200').all();return json({quotes:results.map(r=>({...r,data:JSON.parse(r.data)}))});}
 if(path==='enquiries'&&method==='GET'){
  const {results}=await db.prepare('SELECT reference,received_at,data FROM portal_enquiries ORDER BY received_at DESC LIMIT 200').all();
  return json({enquiries:results.map(row=>{const e=JSON.parse(row.data),f=e.fields;return {reference:row.reference,received_at:row.received_at,type:e.type,from:f.Departure,to:f.Destination,client:f['Full name'],pax:f.Passengers,journey:f.Journey,depart:f['Departure date']};})});
 }
 if(path==='convert-enquiry'&&method==='POST'){
  if(typeof input.reference!=='string'||!/^LC-[A-F0-9]{8}$/.test(input.reference))return json({error:'Invalid enquiry reference.'},400);
  const id='LC-ENQ-'+input.reference.slice(3),row=await db.prepare('SELECT data FROM portal_enquiries WHERE reference=?').bind(input.reference).first();
  if(!row){const existing=await db.prepare('SELECT id FROM portal_quotes WHERE id=?').bind(id).first();return existing?json({id,existing:true}):json({error:'Enquiry not found.'},404);}
  let q;try{const e=JSON.parse(row.data);q=enquiryDraft(e.type,e.fields,e.raw);if(q.enquiry.reference!==input.reference)throw Error('Reference mismatch.');}catch(e){return json({error:'Enquiry cannot be converted. Use the original email instead.'},400);}
  const [result]=await db.batch([db.prepare("INSERT OR IGNORE INTO portal_quotes(id,status,data,expires_at,updated_at) VALUES(?,'draft',?,?,?)").bind(id,JSON.stringify(q),q.expires,Date.now()),db.prepare('DELETE FROM portal_enquiries WHERE reference=?').bind(input.reference)]);
  return json({id,existing:!result.meta.changes});
 }
 if(path==='import-enquiry'&&method==='POST'){
  let q;try{q=parseEnquiry(input.raw);}catch(e){return json({error:e.message},400);}
  const id='LC-ENQ-'+q.enquiry.reference.slice(3);
  const [result]=await db.batch([db.prepare("INSERT OR IGNORE INTO portal_quotes(id,status,data,expires_at,updated_at) VALUES(?,'draft',?,?,?)").bind(id,JSON.stringify(q),q.expires,Date.now()),db.prepare("DELETE FROM portal_enquiries WHERE reference=?").bind(q.enquiry.reference)]);
  return json({id,existing:!result.meta.changes});
 }
 if(path==='save'&&method==='POST'){let q;try{q=validate(input.data,{draft:true});}catch(e){return json({error:e.message},400);}const id=input.id||'LC-'+random().slice(0,12).toUpperCase();if(input.id){const original=await db.prepare('SELECT data FROM portal_quotes WHERE id=?').bind(id).first();if(original){const originalEnquiry=JSON.parse(original.data).enquiry;if(originalEnquiry)q.enquiry=originalEnquiry;}const r=await db.prepare("UPDATE portal_quotes SET data=?, expires_at=?, updated_at=? WHERE id=? AND status='draft'").bind(JSON.stringify(q),q.expires,Date.now(),id).run();if(!r.meta.changes)return json({error:'Issued proposals cannot be edited. Create a new draft.'},409);}else await db.prepare("INSERT INTO portal_quotes(id,status,data,expires_at,updated_at) VALUES(?,'draft',?,?,?)").bind(id,JSON.stringify(q),q.expires,Date.now()).run();return json({id});}
 if(path==='issue'&&method==='POST'){const row=await db.prepare('SELECT * FROM portal_quotes WHERE id=?').bind(input.id).first();if(!row||row.status!=='draft')return json({error:'Only a draft can be issued.'},409);try{validate({...JSON.parse(row.data),expires:new Date(row.expires_at).toISOString()});}catch(e){return json({error:e.message},400);}const token=random();const r=await db.prepare("UPDATE portal_quotes SET status='issued',token_hash=?,updated_at=? WHERE id=? AND status='draft' AND expires_at>? AND updated_at=?").bind(await digest(token),Date.now(),row.id,Date.now(),row.updated_at).run();if(!r.meta.changes)return json({error:'Draft expired or changed.'},409);return json({token,id:row.id});}
 if(path==='revoke'&&method==='POST'){await db.prepare("UPDATE portal_quotes SET status='revoked',token_hash=NULL,updated_at=? WHERE id=? AND status='issued'").bind(Date.now(),input.id).run();return json({ok:true});}
 if(path==='delete'&&method==='POST'){const r=await db.prepare("DELETE FROM portal_quotes WHERE id=? AND status IN ('draft','revoked')").bind(input.id).run();return json({ok:!!r.meta.changes});}
 return json({error:'Not found.'},404);
 }catch(e){console.error('Charter portal request failed',e?.name||'Error');return json({error:'Unable to complete request. Please try again or telephone Latitude Connections.'},500);}}
