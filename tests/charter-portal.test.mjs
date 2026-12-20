import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {onRequest,validate,customerView,parseEnquiry,accessIdentity} from '../functions/portal-api/[[path]].js';
const future=()=>new Date(Date.now()+86400000).toISOString();
const quote=()=>({client:'Test Person',email:'example@example.test',from:'INV',to:'GVA',depart:'2027-01-15',returnDate:'',pax:4,expires:future(),notes:'Public note',options:[{aircraft:'Sample aircraft',category:'Light jet',seats:6,flightTime:'2h',luggage:'4 bags',notes:'',included:'Aircraft and handling',excluded:'Deicing',photo:'private',operator:'Test operator',cost:500000,price:600000,source:'OP-123',operatorExpiry:future()}]});
const privateEmail=`PRIVATE CHARTER ENQUIRY
Reference: LC-ABCDEF12
Received: 2026-12-20T14:20:20.241Z
Website enquiry only — no booking or quote confirmed.
ITINERARY
Departure: Inverness (INV)
Destination: Barcelona (BCN)
Journey: Return
Passengers: 4
Departure date: 2027-01-15
Preferred local departure time: 09:15
Flexibility: Fixed date and time
Return date: 2027-01-20
Preferred local return time: 15:30
PRIVATE REQUIREMENTS
Aircraft class: Light jet
Purpose: Golf / sports
Baggage / equipment: Golf bags
Indicative budget: GBP 20,000
Additional requirements: First line
Second line
CONTACT
Full name: Synthetic Test Person
Email: test@example.test
Phone: +440000000000
Company: Test Company
Preferred contact: Phone`;
const commercialEmail=`COMMERCIAL CHARTER ENQUIRY
Reference: LC-FEDCBA98
Received: 2026-12-20T14:22:11.523Z
Website enquiry only — no booking or quote confirmed.
ITINERARY
Departure: Barcelona (BCN)
Destination: Inverness (INV)
Journey: Repeat programme
Passengers: 180
Departure date: 2027-05-01
Preferred local departure time: 06:00
Flexibility: Flexible / to be agreed
COMMERCIAL REQUIREMENTS
Organisation type: Tour operator / travel agency
Charter scope: Programme / series
Aircraft / seating: A320
Flights / rotations: 10
Programme: Example fortnightly return charter
Return schedule to confirm
Baggage / cargo / service: 180 bags
Indicative budget: Not specified
Additional requirements: Test only
CONTACT
Full name: Commercial QA
Email: test@example.test
Phone: Not specified
Company: Synthetic company
Preferred contact: Email`;
test('import captures private and commercial enquiry details including multiline requirements',()=>{
 const a=parseEnquiry(privateEmail),b=parseEnquiry(commercialEmail);
 assert.equal(a.journey,'Return');assert.equal(a.returnDate,'2027-01-20');assert.equal(a.enquiry.fields['Preferred local return time'],'15:30');assert.equal(a.enquiry.fields['Additional requirements'],'First line\nSecond line');assert.equal(a.enquiry.fields.Phone,'+440000000000');assert.equal(a.client,'Synthetic Test Person');assert.equal(a.email,'test@example.test');assert.equal(a.notes,'');
 assert.equal(b.journey,'Repeat programme');assert.equal(b.pax,180);assert.equal(b.options[0].seats,180);assert.equal(b.enquiry.fields['Flights / rotations'],'10');assert.equal(b.enquiry.fields.Programme,'Example fortnightly return charter\nReturn schedule to confirm');assert.equal(b.enquiry.raw,commercialEmail);
 assert.throws(()=>parseEnquiry('invalid'));assert.throws(()=>parseEnquiry(privateEmail.replace('Passengers: 4','Passengers: 4\nPassengers: 7')));
 const c={...b,expires:future(),options:[{...quote().options[0],seats:180,operatorExpiry:new Date(Date.now()+172800000).toISOString()}]};assert.throws(()=>validate(c),/confirmed sector schedule/);c.notes='10 return rotations, confirmed itinerary and full programme price';const view=customerView({id:'LC-TEST',data:JSON.stringify(validate(c))});assert.equal(view.journey,'Repeat programme');assert.equal(view.enquiry,undefined);assert.equal(view.client,undefined);
});
test('validates prices, seats and operator validity',()=>{let q=quote();q.options[0].operatorExpiry=new Date(Date.now()+172800000).toISOString();assert.equal(validate(q).options[0].price,600000);q.options[0].cost=700000;assert.throws(()=>validate(q));q.options[0].cost=500000;q.options[0].seats=3;assert.throws(()=>validate(q));q.options[0].seats=6;q.options[0].operatorExpiry=new Date(Date.now()+1000).toISOString();assert.throws(()=>validate(q));});
test('public projection does not reveal private fields',()=>{const q=quote();q.options[0].operatorExpiry=new Date(Date.now()+172800000).toISOString();const p=customerView({id:'LC-TEST',data:JSON.stringify(validate(q))});assert.equal(p.options[0].price,600000);for(const k of ['cost','source','operatorExpiry'])assert.equal(p.options[0][k],undefined);assert.equal(p.email,undefined);assert.equal(p.client,undefined);});
test('full lifecycle and access controls',async()=>{const sql=new DatabaseSync(':memory:');sql.exec(readFileSync(new URL('../portal-setup/schema.sql',import.meta.url),'utf8'));const db={async batch(queries){sql.exec('BEGIN');try{const results=[];for(const q of queries)results.push(await q.run());sql.exec('COMMIT');return results;}catch(e){sql.exec('ROLLBACK');throw e;}},prepare(s){return {all:async()=>({results:sql.prepare(s).all()}),bind(...args){return {first:async()=>sql.prepare(s).get(...args)||null,all:async()=>({results:sql.prepare(s).all(...args)}),run:async()=>({meta:{changes:sql.prepare(s).run(...args).changes}})}}}}};const env={PORTAL_DB:db,PORTAL_ADMIN_PASSWORD:'test-password-not-production-12345',PORTAL_SESSION_SECRET:'test-session-key-not-production-123456789'};let cookie='';async function req(path,input,auth=true,override=env,origin='https://feature-charter-portal.latitude-connections.pages.dev'){const request=new Request(origin+'/portal-api/'+path,{method:input===undefined?'GET':'POST',headers:{Origin:origin,'Content-Type':'application/json',...(auth&&cookie?{Cookie:cookie}:{} )},...(input===undefined?{}:{body:JSON.stringify(input)})});const res=await onRequest({request,env:override,params:{path:path.split('/')}});const c=res.headers.get('set-cookie');if(c)cookie=c.split(';')[0];return {status:res.status,body:await res.json(),cookie:c};}
assert.equal((await req('quotes',undefined,false,{})).status,503);
assert.equal((await req('staff/quotes',undefined,false,{...env,PORTAL_ACCESS_ISSUER:'https://test.cloudflareaccess.com',PORTAL_ACCESS_AUD:'test',PORTAL_ALLOWED_EMAILS:'tester@example.test'},'https://latitudeconnections.co.uk')).status,401);
assert.equal((await req('quotes',undefined,false)).status,401);
assert.equal((await req('login',{password:'wrong'})).status,401);
const normal=await req('login',{password:env.PORTAL_ADMIN_PASSWORD});assert.equal(normal.status,200);assert.match(normal.cookie,/Max-Age=28800/);
const remembered=await req('login',{password:env.PORTAL_ADMIN_PASSWORD,remember:true});assert.equal(remembered.status,200);assert.match(remembered.cookie,/Max-Age=2592000/);assert.match(remembered.cookie,/Secure; HttpOnly; SameSite=Strict/);
assert.equal((await req('session',undefined,true,{...env,PORTAL_ADMIN_PASSWORD:'different-password-1234'})).status,401);
const preview='https://feature-charter-portal.latitude-connections.pages.dev',short={...env,PORTAL_ADMIN_PASSWORD:'test1234'};
assert.equal((await req('session',undefined,false,short,'https://latitudeconnections.co.uk')).status,503);
assert.equal((await req('session',undefined,false,{...short,PORTAL_ADMIN_PASSWORD:'seven77'},preview)).status,503);
assert.equal((await req('login',{password:short.PORTAL_ADMIN_PASSWORD,remember:true},false,short,preview)).status,200);
assert.equal((await req('session',undefined,true,short,preview)).status,200);
assert.equal((await req('session',undefined,true,{...short,PORTAL_ADMIN_PASSWORD:'test5678'},preview)).status,401);
assert.equal((await req('login',{password:env.PORTAL_ADMIN_PASSWORD})).status,200);
assert.equal((await req('import-enquiry',{raw:privateEmail},false)).status,401);
const source=parseEnquiry(commercialEmail).enquiry;
sql.prepare('INSERT INTO portal_enquiries(reference,received_at,data) VALUES(?,?,?)').run(source.reference,Date.now(),JSON.stringify(source));
assert.equal((await req('enquiries',undefined,false)).status,401);
assert.equal((await req('enquiries')).body.enquiries[0].pax,'180');
assert.equal((await req('convert-enquiry',{reference:source.reference},false)).status,401);
const converted=await req('convert-enquiry',{reference:source.reference});assert.equal(converted.status,200);
assert.equal((await req('enquiries')).body.enquiries.length,0);
assert.equal((await req('convert-enquiry',{reference:source.reference})).body.existing,true);
const convertedRow=(await req('quotes')).body.quotes.find(r=>r.id===converted.body.id);
assert.equal(convertedRow.data.enquiry.fields.Programme,'Example fortnightly return charter\nReturn schedule to confirm');
assert.equal((await req('issue',{id:converted.body.id})).status,400);
assert.equal((await req('delete',{id:converted.body.id})).body.ok,true);
const imported=await req('import-enquiry',{raw:privateEmail});assert.equal(imported.status,200);assert.equal(imported.body.existing,false);
assert.equal((await req('import-enquiry',{raw:privateEmail})).body.existing,true);assert.equal((await req('issue',{id:imported.body.id})).status,400);
const importedRow=(await req('quotes')).body.quotes.find(r=>r.id===imported.body.id);assert.equal(importedRow.data.enquiry.fields['Baggage / equipment'],'Golf bags');assert.equal(importedRow.data.from,'Inverness (INV)');
const partial={...importedRow.data,expires:future(),enquiry:undefined};assert.equal((await req('save',{id:imported.body.id,data:partial})).status,200);
assert.equal((await req('quotes')).body.quotes.find(r=>r.id===imported.body.id).data.enquiry.raw,privateEmail);
assert.equal((await req('delete',{id:imported.body.id})).body.ok,true);
const q=quote();q.options[0].operatorExpiry=new Date(Date.now()+172800000).toISOString();
const saved=await req('save',{data:q});assert.equal(saved.status,200);const id=saved.body.id;
const issue=await req('issue',{id});assert.equal(issue.status,200);const token=issue.body.token;
assert.equal((await req('save',{id,data:q})).status,409);
assert.equal((await req('proposal',{token:'0'.repeat(64)},false)).status,404);
const view=await req('proposal',{token},false);assert.equal(view.status,200);assert.equal(view.body.options[0].cost,undefined);assert.equal(view.body.email,undefined);
assert.equal((await req('select',{token,option:'2'},false)).status,400);assert.equal((await req('select',{token,option:'1'},false)).status,200);assert.equal((await req('select',{token,option:'1'},false)).status,409);
assert.equal((await req('quotes')).body.quotes[0].selection,'1');
sql.prepare('UPDATE portal_quotes SET expires_at=? WHERE id=?').run(Date.now()-1,id);assert.equal((await req('proposal',{token},false)).status,404);
assert.equal((await req('revoke',{id})).status,200);assert.equal((await req('proposal',{token},false)).status,404);assert.equal((await req('delete',{id})).body.ok,true);
sql.close();});

test('production access validates a cryptographically signed audience and allowlisted email',async()=>{
 const keys=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
 const jwk=await crypto.subtle.exportKey('jwk',keys.publicKey);jwk.kid='key1';
 const env={PORTAL_ACCESS_ISSUER:'https://test.cloudflareaccess.com',PORTAL_ACCESS_AUD:'desk-aud',PORTAL_ALLOWED_EMAILS:'test@example.test'};
 const enc=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
 const token=async(claims)=>{const body=enc({alg:'RS256',kid:'key1'})+'.'+enc(claims);return body+'.'+Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',keys.privateKey,new TextEncoder().encode(body))).toString('base64url');};
 const claims={iss:env.PORTAL_ACCESS_ISSUER,aud:['desk-aud'],email:'test@example.test',exp:Math.floor(Date.now()/1000)+120};
 const originalFetch=globalThis.fetch;globalThis.fetch=async()=>new Response(JSON.stringify({keys:[jwk]}));
 try{
  const verify=async t=>accessIdentity(new Request('https://latitudeconnections.co.uk/portal-api/quotes',{headers:{'Cf-Access-Jwt-Assertion':t}}),env);
  const valid=await token(claims);assert.equal(await verify(valid),'test@example.test');
  assert.equal(await verify(await token({...claims,email:'other@example.test'})),null);
  assert.equal(await verify(await token({...claims,aud:['wrong']})),null);
  assert.equal(await verify(await token({...claims,exp:1})),null);
  const parts=valid.split('.');parts[2]=(parts[2][0]==='A'?'B':'A')+parts[2].slice(1);assert.equal(await verify(parts.join('.')),null);
 }finally{globalThis.fetch=originalFetch;}
});
