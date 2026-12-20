# Latitude Charter Desk — staging and launch
This is a quotation-only workflow. It does not take payment, bind the customer to a contract, send emails automatically, source aircraft in real time or import website enquiries. The public website enquiry Worker remains unchanged.

## Cloudflare configuration (preview first)
1. Create a separate D1 database for preview and production. Run schema.sql in each D1 Console (or use Wrangler d1 execute with the appropriate database and file). Never put real passenger data in preview.
2. In Workers & Pages > existing Pages project > Settings > Bindings, add D1 variable PORTAL_DB. Use the appropriate database for each environment.
3. Under Variables and Secrets, add encrypted PORTAL_ADMIN_PASSWORD (random 24+ characters) and PORTAL_SESSION_SECRET (independent random 32+ characters; 64 recommended). Never commit or share these in chat. Share access via password manager. Rotate session secret to invalidate all sessions.
4. Redeploy preview. Open /charter-portal and /charter-proposal#demo. Test with synthetic data from both phones. Verify the existing website, enquiry worker and legal pages still work. Do not merge until security checks and privacy updates are approved.
5. Before real customer data, configure individual authenticated access for each staff member (e.g. Cloudflare Access protecting the desk and admin API paths, not proposal/select). The application currently has a shared password, not user-level accounting. Confirm deployment access and security review.
6. Update privacy notice to explain proposal links, quote processing, retention, and processor arrangements. Set a retention review and delete unconverted records after 12 months from last contact unless a justified exception applies. The app supports manual withdrawal and deletion, not automated retention. Review D1 data location, backups and processor terms.
7. After confirming production setup, merge and test production using fictitious data before issuing to clients.

## Operational process
Copy an existing enquiry manually into the draft. Obtain actual written quotations from appointed/approved operators. Check aircraft, route, performance, capacity, inclusions/taxes, exclusions and price validity. Enter actual operator quote reference and expiry, net cost and total customer amount. The spread is not net profit and is not automatically a commission under the agreements. Store original operator documentation securely elsewhere.
Issue only once all details are verified. Copy the private link immediately, as only its hash is stored; if lost, withdraw and duplicate the quote to issue a new one. Anyone with the link can view and request a preference, so share only with the intended recipient. The customer sees final price and named operator but not net price, internal reference or customer name/email. The client picks a preferred aircraft; the desk shows the choice on refresh. No binding agreement is created. Reconfirm operator and arrange approved contract/payment workflow separately. No sensitive passenger IDs or payment data in notes.

## Launch tests
Run `node --test tests/charter-portal.test.mjs` (Node 24). The integration suite uses in-memory SQLite as the D1 binding adapter. Also check deployed Cloudflare behavior, headers, cookies, WAF, rate limits, expiry, revocation and correct email delivery; these local tests do not verify the deployed environment.
Cloudflare documentation: https://developers.cloudflare.com/pages/functions/bindings/
