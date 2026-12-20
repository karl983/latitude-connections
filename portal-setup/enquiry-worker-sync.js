// This helper is intended for the standalone latitude-enquiries Worker,
// after the existing Turnstile and field checks and successful email delivery.
// Bind PORTAL_INBOX to the PRODUCTION desk D1 database, never the preview DB.
// Never pass raw headers, verification tokens, IP addresses, or payment details.
export async function captureEnquiry(db, {reference,type,received,fields,body}) {
  if(!db) return false;
  try{
    if(!/^LC-[A-F0-9]{8}$/.test(reference)||!['private','commercial'].includes(type)||typeof body!=='string'||body.length>18000)throw Error('Invalid enquiry');
    const data={reference,type,fields:{Reference:reference,Received:received,...fields},raw:body};
    await db.prepare('INSERT INTO portal_enquiries(reference,received_at,data) VALUES(?,?,?)').bind(reference,Date.parse(received),JSON.stringify(data)).run();
    return true;
  }catch{
    // Preserve existing customer success/email; the manual email import is
    // the recovery route if the separate inbox write fails.
    console.error('Latitude desk enquiry capture failed');
    return false;
  }
}
