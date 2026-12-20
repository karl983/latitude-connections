from pathlib import Path

# Historical generator: the live HTML has diverged substantially from these templates.
# Running this file would overwrite current legal, consent, SEO and service-page work.
if __name__ == '__main__':
    raise SystemExit('Legacy generator disabled. Edit the checked-in HTML/CSS/JS directly; see README.md.')

HOME_LAYOUT = r'''/* Homepage layout: enquiry first, photographic charter choices below. */
.home-hero{min-height:clamp(430px,43vw,610px)}
.home-hero .hero-content{padding-top:62px;padding-bottom:88px}
#charter-enquiry.quick-enquiry{padding-top:clamp(18px,3vw,42px);padding-bottom:clamp(30px,4vw,60px)}
#charter-enquiry .quick-form.panel{border-radius:30px;border:0;overflow:visible}
#charter-enquiry .quick-form .charter-options span,
#charter-enquiry .trip-options,
#charter-enquiry .trip-options button,
#charter-enquiry .passenger-stepper,
#charter-enquiry .passenger-stepper button,
#charter-enquiry .route-fields .field,
#charter-enquiry .quick-form .field input,
#charter-enquiry .quick-form .field select,
#charter-enquiry .quick-form .field textarea,
#charter-enquiry .quick-form .journey-review,
#charter-enquiry .quick-form .extra-requirements{border-radius:15px}
#charter-enquiry .quick-form .quick-next,
#charter-enquiry .quick-form .actions .button{border-radius:24px;min-height:54px}
.home-charter-showcase{padding-top:12px;padding-bottom:20px}
.home-charter-showcase .home-charter-actions{width:100%;max-width:none;gap:clamp(12px,2.5vw,32px)}
.home-charter-showcase .home-charter-actions .charter-choice{min-height:clamp(180px,24vw,300px);border:0;border-radius:24px;align-items:flex-end;justify-content:center;padding:24px 14px;font:500 clamp(1.25rem,2.5vw,2rem)/1.1 var(--serif);background-size:cover;mask-image:radial-gradient(ellipse 88% 88% at center,#000 56%,#000e 78%,transparent 100%);transition:color .15s}
.home-charter-showcase .home-charter-actions .charter-choice:hover{mask-image:radial-gradient(ellipse 88% 88% at center,#000 58%,#000e 80%,transparent 100%);transform:none}
.home-charter-showcase .home-charter-actions .private-choice{background-position:center 58%}
.home-charter-showcase .home-charter-actions .commercial-choice{background-position:center 40%}
.home-charter-showcase .charter-choice:focus-visible{outline:2px solid var(--pink);outline-offset:4px}
@media(max-width:850px){#charter-enquiry.quick-enquiry{padding-top:14px;padding-bottom:22px}#charter-enquiry .quick-form.panel{border-radius:24px}}
@media(max-width:700px){
 .home-hero{min-height:clamp(310px,80vw,420px)}
 .home-hero .hero-content{padding-top:45px;padding-bottom:72px}
 .home-hero::before{background-image:linear-gradient(180deg,#100f124d 0%,#100f1266 42%,#100f12bf 72%,#100f12 100%),url('assets/homepage-jet.webp');background-size:100% 100%,100% auto;background-position:center top,center top}
 .home-charter-showcase{padding-top:4px;padding-bottom:4px}
 .home-charter-showcase .home-charter-actions{gap:10px}
 .home-charter-showcase .home-charter-actions .charter-choice{min-height:clamp(125px,37vw,190px);border-radius:18px;font-size:clamp(14px,4vw,20px);padding:15px 6px}
}
'''
FINISHING = r'''/* Final Latitude accents — keep the monochrome foundation. */
.quick-form .trip-options button[aria-pressed="true"],
.quick-form .passenger-stepper button:not(:disabled){
  background:linear-gradient(135deg,#f3d9e4,#deb4c8);
  color:#151015;
}
.quick-form .passenger-stepper input{color:#f3d9e4}
.quick-form .trip-options button:not([aria-pressed="true"]):hover{color:#f3d9e4}
.quick-form .passenger-stepper button:not(:disabled):hover{background:#f5dce7}
.quick-form .quick-next,.quick-form .actions .button{
  background:radial-gradient(ellipse 50% 50% at center,#a97992 0%,#94657e 44%,#4c3344 70%,#100f12 100%);
  border:0;box-shadow:none;border-radius:0;color:#fff;text-shadow:0 1px 4px #100f12;
}
.quick-form .quick-next:hover,.quick-form .actions .button:hover{
  background:radial-gradient(ellipse 50% 50% at center,#bf91aa 0%,#a87b96 44%,#51394a 70%,#100f12 100%);
  color:#fff;transform:none;
}
.quick-form .quick-next:disabled,.quick-form .actions .button:disabled{opacity:.55}
/* Desktop header only: clean text navigation, with photography retained on the hero
   and in the mobile menu. Existing breakpoint is 900px. */
@media(min-width:901px){
  .header nav a[href="private.html"],.header nav a[href="commercial.html"]{
    display:inline-block;min-height:0;min-width:0;padding:0;margin:0;
    background:none;background-image:none;mask-image:none;
    border:0;box-shadow:none;text-shadow:none;color:#ded6dc;
  }
  .header nav a[href="private.html"]:hover,.header nav a[href="commercial.html"]:hover,
  .header nav a[href="private.html"][aria-current],.header nav a[href="commercial.html"][aria-current]{color:var(--pink)}
}
'''
ENQUIRY = '''<section id="charter-enquiry" class="wrap enquiry-layout quick-enquiry"><div class="enquiry-intro"><span class="eyebrow">CHARTER ENQUIRY</span><h2>Let's plan<br><em>your journey.</em></h2><p>Tell us where you'd like to fly. We'll take it from there.</p><div class="notice"><strong>Enquiry preview</strong><p>Please use test details only until launch. Never enter passport numbers, payment details or sensitive passenger information.</p></div></div>
<form id="enquiry-form" class="panel enquiry-form quick-form" autocomplete="on" method="post" action="/api/enquiry" novalidate>
<div class="enquiry-stage" id="journey-stage">
<div class="stage-top"><h3>Your journey</h3><span class="stage-count">Step 1 of 2</span></div>
<fieldset class="form-group charter-selector"><legend>Charter type</legend><div class="charter-options"><label><input type="radio" name="type" value="private" checked><span>Private charter</span></label><label><input type="radio" name="type" value="commercial"><span>Commercial charter</span></label></div></fieldset>
<div class="travel-controls"><div class="field trip-field"><span class="quick-label" id="trip-label">Journey type</span><div role="group" aria-labelledby="trip-label" class="trip-options"><button type="button" data-journey="One way" aria-pressed="true">One way</button><button type="button" data-journey="Return" aria-pressed="false">Return</button><button type="button" data-journey="Multi-city" aria-pressed="false">Multi-city</button><button type="button" data-journey="Repeat programme" aria-pressed="false" hidden>Programme</button></div><select name="journey" id="journey" aria-label="Journey type" hidden><option>One way</option><option>Return</option><option>Multi-city</option><option id="programme-option">Repeat programme</option></select></div>
<div class="field passenger-field"><label for="passengers">Passengers</label><div class="passenger-stepper"><button type="button" id="pax-minus" aria-label="Remove one passenger">−</button><input id="passengers" name="passengers" type="number" min="1" max="19" required value="4" inputmode="numeric"><button type="button" id="pax-plus" aria-label="Add one passenger">+</button></div></div></div>
<datalist id="enquiry-airports"></datalist><div class="route-fields"><div class="route-inputs"><div class="field"><label for="from">From *</label><input id="from" name="from" list="enquiry-airports" autocomplete="off" required maxlength="120" placeholder="Departure city or airport"></div><div class="field"><label for="to">To *</label><input id="to" name="to" list="enquiry-airports" autocomplete="off" required maxlength="120" placeholder="Destination city or airport"></div><button type="button" id="swap-enquiry" title="Swap departure and destination" aria-label="Swap departure and destination">⇄</button></div><div class="date-row"><div class="field"><label for="travel-date">Depart *</label><input id="travel-date" name="date" type="date" required></div><div id="return-fields" hidden><div class="field"><label for="return-date">Return *</label><input id="return-date" name="returnDate" type="date" required></div></div></div></div>
<div id="multi-fields" class="field" hidden><label for="legs">Additional legs / stops *</label><textarea name="legs" id="legs" rows="3" maxlength="1500" placeholder="Airports, dates and timing for each additional sector"></textarea></div>
<button type="button" id="enquiry-next" class="button pink quick-next" disabled>Continue enquiry</button><p class="quick-note">No payment or commitment required.</p>
</div>
<div class="enquiry-stage" id="contact-stage" hidden>
<div class="stage-top"><h3 id="contact-stage-title" tabindex="-1">Your details</h3><span class="stage-count">Step 2 of 2</span></div>
<div class="journey-review"><div><strong id="enquiry-route-summary"></strong><span id="enquiry-trip-summary"></span></div><button type="button" id="enquiry-back">Edit journey</button></div>
<fieldset class="form-group"><legend>Contact details</legend>
<div class="form-two"><div class="field"><label for="contact-name">Full name *</label><input id="contact-name" name="contactName" required maxlength="100" autocomplete="name"></div><div class="field"><label for="contact-email">Email address *</label><input id="contact-email" name="email" type="email" required maxlength="150" autocomplete="email"></div></div>
<div class="form-two"><div class="field"><label for="contact-phone">Phone (including country code)</label><input id="contact-phone" name="phone" type="tel" maxlength="50" autocomplete="tel"></div><div class="field"><label for="company" id="company-label">Company / organisation (optional)</label><input id="company" name="company" maxlength="150" autocomplete="organization"></div></div>


</fieldset>
<details id="extra-requirements" class="extra-requirements"><summary>Flight preferences <span id="preferences-status">Optional</span></summary><div class="extra-content"><fieldset class="form-group"><legend>Timing preferences</legend><div class="form-two"><div class="field"><label for="departure-time">Preferred local time</label><input id="departure-time" name="departureTime" type="time"></div><div id="return-time-field" hidden><div class="field"><label for="return-time">Return local time</label><input id="return-time" name="returnTime" type="time"></div></div></div><div class="field"><label for="flexibility">Timing flexibility</label><select name="flexibility" id="flexibility"><option>Flexible / to be agreed</option><option>Fixed date and time</option><option>Same day, flexible timings</option><option>Flexible by one or more days</option></select></div></fieldset><fieldset id="private-fields" class="form-group"><legend>Private aircraft requirements</legend>
<div class="form-two"><div class="field"><label for="private-aircraft">Preferred aircraft class</label><select name="privateAircraft" id="private-aircraft"><option>Recommend the best fit</option><option>Very light jet</option><option>Light jet</option><option>Midsize jet</option><option>Super-midsize jet</option><option>Large cabin / long-range</option><option>Ultra-long-range jet</option><option>Turboprop / other</option></select></div><div class="field"><label for="private-purpose">Purpose of travel</label><select name="privatePurpose" id="private-purpose"><option>Not specified</option><option>Business / executive</option><option>Leisure / holiday</option><option>Golf / sports</option><option>Special event</option><option>Other</option></select></div></div>
<div class="field"><label for="luggage">Baggage and equipment</label><input id="luggage" name="luggage" maxlength="220" placeholder="Suitcases, golf clubs, skis, pets (if applicable)"></div>
</fieldset><fieldset id="commercial-fields" class="form-group" hidden><legend>Commercial aircraft requirements</legend>
<div class="form-two"><div class="field"><label for="organisation-type">Organisation type</label><select name="organisationType" id="organisation-type"><option>Not specified</option><option>Tour operator / travel agency</option><option>Cruise line</option><option>Corporate / conference</option><option>Sports team / event</option><option>Government / other organisation</option></select></div><div class="field"><label for="commercial-aircraft">Aircraft / seating preference</label><input name="commercialAircraft" id="commercial-aircraft" maxlength="200" placeholder="e.g. A320, 180 seats"></div></div>
<div class="form-two"><div class="field"><label for="charter-scope">Charter scope</label><select name="charterScope" id="charter-scope"><option>Full aircraft charter</option><option>Programme / series</option><option>Group capacity enquiry</option><option>Recommend the best fit</option></select></div><div class="field"><label for="rotation-count">Number of flights / rotations (if known)</label><input name="rotations" id="rotation-count" maxlength="100" placeholder="e.g. 10 return rotations"></div></div>
<div class="field"><label for="programme">Programme dates, frequency and sector timings (required for repeat programmes)</label><textarea name="programme" id="programme" rows="3" maxlength="1800" placeholder="One-off or repeat schedule, preferred departure and arrival windows, turnaround, positioning or connections"></textarea></div>
<div class="field"><label for="commercial-load">Baggage / cargo / service requirements</label><textarea name="commercialLoad" id="commercial-load" rows="2" maxlength="800" placeholder="Estimated checked bags, sports equipment, cabin class, catering"></textarea></div>
</fieldset><fieldset class="form-group"><legend>Additional details</legend><div class="form-two"><div class="field"><label for="budget">Indicative budget (optional)</label><input id="budget" name="budget" maxlength="100" placeholder="Amount and currency"></div><div class="field"><label for="contact-preference">Preferred contact</label><select id="contact-preference" name="contactPreference"><option>Email</option><option>Phone</option><option>Either</option></select></div></div><div class="field"><label for="notes">Additional requirements</label><textarea name="notes" id="notes" rows="4" maxlength="2000" placeholder="Catering, mobility assistance (no medical details), special requests or itinerary notes"></textarea></div></fieldset></div></details>
<div hidden aria-hidden="true"><label for="website">Leave this field empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
<noscript><p>Enable JavaScript to submit your enquiry securely.</p></noscript><p class="required-note">* Required. By submitting, you ask Latitude to use your contact and itinerary details to respond. <a href="legal.html">Website and privacy information</a>. No quote or booking is confirmed.</p>
<div id="enquiry-security"></div><div class="actions"><button type="submit" class="button pink" disabled>Send enquiry</button></div>
<div id="enquiry-result" hidden><p id="enquiry-feedback" role="status" aria-live="polite" tabindex="-1"></p></div>

</div></form><noscript><p>Enable JavaScript to prepare your enquiry securely.</p></noscript></section>'''

pages={
"index.html":("Aircraft charter, reimagined","Latitude Connections specialises in private jet and commercial aircraft charter to and from Inverness and the Scottish Highlands, with worldwide charter solutions.",'''
<section class="hero home-hero">
  <div class="hero-content wrap">
    <h1>Highland Roots.<br><em>Global Connections.</em></h1>
    <p>Connecting the world to the Scottish Highlands through private and commercial aviation.</p>
  </div><div class="hero-caption">LATITUDE CONNECTIONS <i></i> Aviation brokerage</div>
</section>
''' + ENQUIRY + '''
<section class="wrap home-charter-showcase" aria-label="Explore our charter services">
<div class="home-charter-actions">
      <a class="button charter-choice private-choice" href="private.html">Private Charter</a>
      <a class="button charter-choice commercial-choice" href="commercial.html">Commercial Charter</a>
    </div>
</section>
<section class="intro wrap home-about"><div><h2>Connecting the Highlands<br><em>to the World.</em></h2></div><p>Based in Inverness, the capital of the Scottish Highlands, Latitude Connections is an independent aircraft charter brokerage specialising in private jet and commercial aviation to and from the Highlands, with worldwide charter solutions for individuals, businesses and travel partners.</p></section>
'''),
"private.html":("Private Charter","Bespoke aircraft charter for private and corporate travel.",'''
<section class="hero inner-hero photo-private"><div class="hero-content wrap"><span class="eyebrow">LATITUDE PRIVATE</span><h1>Travel, on<br><em>your terms.</em></h1><p>Private aircraft charter for business, leisure and the journeys in between.</p></div><div class="private-hero-links wrap" aria-label="Private charter actions"><a href="enquire.html?type=private">Request a charter</a><a href="explorer.html">Range explorer</a></div></section>
<section class="intro wrap private-intro"><div><span class="eyebrow ink">BESPOKE PRIVATE AVIATION</span><h2>More than<br>a destination.</h2></div><div class="private-intro-copy"><p>Based in Inverness, Latitude Connections specialises in private aviation to and from the Scottish Highlands, with worldwide charter solutions. Whether you are travelling on business, visiting a Highland estate, playing Scotland's renowned golf courses or planning a personal escape, we tailor our aircraft search to the purpose of your journey.</p><p>We help executive assistants, businesses, travel advisers and private clients source the right aircraft for their itinerary. From time-sensitive executive travel to family holidays, golf trips and multi-stop journeys, we consider passenger numbers, luggage, airport suitability, schedules and individual preferences.</p><p>Our local knowledge helps us identify practical arrival options for the Highlands, including regional airports and helicopter connections where suitable and available. As an independent brokerage, we coordinate with licensed aircraft operators to obtain tailored quotations and help you plan the journey from enquiry through to departure.</p></div></section>
<section class="wrap services private-services"><article class="service-photo-card executive-photo-card"><h3>Executive travel</h3><p>Discreet charter sourcing for executive assistants, leadership teams and time-sensitive corporate itineraries, with flexible routing shaped around your schedule.</p></article><article class="service-photo-card golf-photo-card"><h3>Golf &amp; leisure</h3><p>Private aircraft options for golf groups, Highland estates, luxury accommodation and leisure travel, taking account of golf clubs and other equipment.</p></article><article class="service-photo-card bespoke-photo-card"><h3>Bespoke journeys</h3><p>Tailored aircraft sourcing for family travel, special occasions and multi-stop itineraries, with aircraft and airport options matched to your requirements.</p></article></section>
<section class="range-teaser range-teaser-embedded"><div class="wrap"><span class="eyebrow">FIND YOUR AIRCRAFT</span><h2>Explore your aircraft's <em>reach.</em></h2><p>Choose two airports, compare aircraft types and see indicative nonstop reach on the interactive map. Each aircraft class below is a rounded selection card; tap one or more to compare.</p></div></section>
<section class="explorer wrap embedded-explorer">
 <form id="route-form" class="route-form panel" autocomplete="off">
 <div class="field"><label for="origin">Departure airport</label><input id="origin" list="airports" value="INV — Inverness (EGPE)" required></div>
 <button class="swap" type="button" id="swap" aria-label="Swap departure and destination">⇄</button>
 <div class="field"><label for="destination">Arrival airport</label><input id="destination" list="airports" value="BCN — Barcelona (LEBL)" required></div>
 <datalist id="airports"></datalist>
 <div class="field"><label for="pax">Passengers</label><input id="pax" type="number" min="1" max="19" value="4" required></div>
 <div class="field"><label for="date">Departure date (optional)</label><input id="date" type="date"></div>
 <button class="button dark" type="submit">Explore route</button>
 <p class="form-error" id="route-error" role="alert" hidden></p>
 </form>
 <div id="route-summary" class="route-summary"><div class="route-identity"><span class="eyebrow">YOUR ROUTE</span><h2 id="route-name">INV → BCN</h2><p id="route-cities">Inverness to Barcelona</p></div><div class="route-metric"><span>Great-circle distance</span><strong id="distance">—</strong><span>NM · one way</span></div><div class="route-metric route-passengers"><span>Passengers</span><strong id="route-pax">4</strong><span>Travelling</span></div><div class="availability"><span class="dot grey"></span> Live availability not checked</div></div>
 <div class="explore-grid">
 <div class="map-panel"><div class="map-tools"><div><span>INTERACTIVE RANGE MAP</span><small id="map-origin-label">Centred on Inverness (INV)</small></div><div class="zoom-tools"><button id="zoom-in" type="button" aria-label="Zoom in">+</button><button id="zoom-out" type="button" aria-label="Zoom out">−</button><button id="zoom-reset" type="button" aria-label="Reset map zoom">↺</button></div></div><div class="map-selectors"><div class="field"><label for="focus-jet">Aircraft size</label><select id="focus-jet"><option value="entry">Very light jet</option><option value="light" selected>Light jet</option><option value="midsize">Midsize jet</option><option value="super">Super-midsize jet</option><option value="heavy">Large cabin / long-range</option><option value="ultra">Ultra-long-range jet</option><option value="all">Compare all six</option><option value="custom" disabled>Custom comparison</option></select></div><button id="reset-inverness" class="button light" type="button">Start at Inverness</button></div><canvas id="range-map" tabindex="0" aria-label="Flight range map. Drag to pan; use plus or minus keys to zoom, and arrow keys to move. Select the destination using the airport input or an airport marker." aria-describedby="map-instructions"></canvas><div id="map-legend" class="map-legend"></div><div class="map-note"><span id="map-instructions">Drag to pan, use + / − to zoom, or select an airport marker to change the destination. Solid rings show nominal range; dashed rings show the 80% screening threshold.</span><small class="map-credit">Geography: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>. Indicative only; not for navigation.</small></div></div>
 <div class="match-panel panel"><span class="eyebrow ink">AIRCRAFT MATCH</span><h3>Choose your aircraft</h3><p>Compare indicative seating and published aircraft range. Select one or more rounded cards to see their reach on the map.</p><div id="aircraft-summary" class="aircraft-summary" aria-live="polite"></div><div id="aircraft-list"></div><div id="legend" class="status-legend"><span><i class="dot green"></i> Within screening range</span><span><i class="dot amber"></i> Requires review</span><span><i class="dot red"></i> Outside range / capacity</span><small>* Indicative seating only. Published ranges are measured with specified passenger loads and test conditions. Higher loads need operator assessment.</small></div></div>
 </div>
 <div class="explorer-bottom"><div><h3>Take the next step.</h3><p>Send the itinerary for operator-specific assessment. Range estimates are illustrative only, not flight-planning figures or confirmation of a particular aircraft's availability. Winds, routing, reserves, runway performance, baggage, payload and configuration affect suitability. The 80% threshold is a screening heuristic, not a calculated reserve.</p></div><a id="quote-route" class="button dark" href="enquire.html?type=private">Enquire about this route</a></div>
</section>
<section class="wrap closing"><h2>Your next journey awaits.</h2><a class="button dark" href="enquire.html?type=private">Request a charter</a></section>'''),
"commercial.html":("Commercial Charter","Full aircraft charter sourcing for travel professionals and organisations.",'''
<section class="hero inner-hero photo-commercial"><div class="hero-content wrap"><span class="eyebrow">LATITUDE COMMERCIAL</span><h1>Global aviation.<br><em>Shared purpose.</em></h1><p>Full aircraft charter solutions for organisations, travel professionals and group journeys.</p><div class="actions"><a class="button pink" href="enquire.html?type=commercial">Discuss your programme</a></div></div></section>
<section class="intro wrap"><div><span class="eyebrow ink">COMMERCIAL AIRCRAFT CHARTER</span><h2>Build better<br>connections.</h2></div><p>We help organisations explore aircraft sourcing options for a single movement or a repeat charter programme. Each proposal is subject to operator availability, performance and commercial agreement.</p></section>
<section class="wrap services"><article><h3>Tour operators</h3><p>Seasonal programmes, full aircraft charter and tailored travel connections.</p></article><article><h3>Cruise & leisure</h3><p>Coordinate group travel around ports, destinations and your itinerary.</p></article><article><h3>Corporate & sport</h3><p>Group aircraft movements for conferences, teams and special events.</p></article></section>
<section class="wrap closing"><h2>Let's discuss your charter.</h2><a class="button dark" href="enquire.html?type=commercial">Commercial enquiries</a></section>'''),
"explorer.html":("Aircraft Range Explorer","Compare aircraft categories and estimated route suitability.",'''
<section class="page-head dark-bg"><div class="wrap"><span class="eyebrow">AIRCRAFT RANGE EXPLORER</span><h1>How far can <em>you fly?</em></h1><p>Explore the world from Inverness or choose your own departure airport. Compare aircraft range and cabin capacity.</p></div></section>
<section class="explorer wrap">
 <form id="route-form" class="route-form panel" autocomplete="off">
 <div class="field"><label for="origin">Departure airport</label><input id="origin" list="airports" value="INV — Inverness (EGPE)" required></div>
 <button class="swap" type="button" id="swap" aria-label="Swap departure and destination">⇄</button>
 <div class="field"><label for="destination">Arrival airport</label><input id="destination" list="airports" value="BCN — Barcelona (LEBL)" required></div>
 <datalist id="airports"></datalist>
 <div class="field"><label for="pax">Passengers</label><input id="pax" type="number" min="1" max="19" value="4" required></div>
 <div class="field"><label for="date">Departure date (optional)</label><input id="date" type="date"></div>
 <button class="button dark" type="submit">Explore route</button>
 <p class="form-error" id="route-error" role="alert" hidden></p>
 </form>
 <div id="route-summary" class="route-summary"><div class="route-identity"><span class="eyebrow">YOUR ROUTE</span><h2 id="route-name">INV → BCN</h2><p id="route-cities">Inverness to Barcelona</p></div><div class="route-metric"><span>Great-circle distance</span><strong id="distance">—</strong><span>NM · one way</span></div><div class="route-metric route-passengers"><span>Passengers</span><strong id="route-pax">4</strong><span>Travelling</span></div><div class="availability"><span class="dot grey"></span> Live availability not checked</div></div>
 <div class="explore-grid">
 <div class="map-panel"><div class="map-tools"><div><span>INTERACTIVE RANGE MAP</span><small id="map-origin-label">Centred on Inverness (INV)</small></div><div class="zoom-tools"><button id="zoom-in" type="button" aria-label="Zoom in">+</button><button id="zoom-out" type="button" aria-label="Zoom out">−</button><button id="zoom-reset" type="button" aria-label="Reset map zoom">↺</button></div></div><div class="map-selectors"><div class="field"><label for="focus-jet">Aircraft size</label><select id="focus-jet"><option value="entry">Very light jet</option><option value="light" selected>Light jet</option><option value="midsize">Midsize jet</option><option value="super">Super-midsize jet</option><option value="heavy">Large cabin / long-range</option><option value="ultra">Ultra-long-range jet</option><option value="all">Compare all six</option><option value="custom" disabled>Custom comparison</option></select></div><button id="reset-inverness" class="button light" type="button">Start at Inverness</button></div><canvas id="range-map" tabindex="0" aria-label="Flight range map. Drag to pan; use plus or minus keys to zoom, and arrow keys to move. Select the destination using the airport input or an airport marker." aria-describedby="map-instructions"></canvas><div id="map-legend" class="map-legend"></div><div class="map-note"><span id="map-instructions">Drag to pan, use + / − to zoom, or select an airport marker to change the destination. Solid rings show nominal range; dashed rings show the 80% screening threshold.</span><small class="map-credit">Geography: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>. Indicative only; not for navigation.</small></div></div>
 <div class="match-panel panel"><span class="eyebrow ink">AIRCRAFT MATCH</span><h3>Choose your aircraft</h3><p>Compare indicative capacity and range. Select classes to display their reach on the map.</p><div id="aircraft-summary" class="aircraft-summary" aria-live="polite"></div><div id="aircraft-list"></div><div id="legend" class="status-legend"><span><i class="dot green"></i> Within screening range</span><span><i class="dot amber"></i> Requires review</span><span><i class="dot red"></i> Outside range / capacity</span><small>* Representative cabin seating; actual configurations vary.</small></div></div>
 </div>
 <div class="explorer-bottom"><div><h3>Take the next step.</h3><p>Send the itinerary for operator-specific assessment. Range estimates are illustrative only, not flight-planning figures or confirmation of a particular aircraft's availability. Winds, routing, reserves, runway performance, baggage, payload and configuration affect suitability. The 80% threshold is a screening heuristic, not a calculated reserve.</p></div><a id="quote-route" class="button dark" href="enquire.html?type=private">Enquire about this route</a></div>
</section>'''),
"enquire.html":("Request a Charter","Prepare your proposed charter itinerary.",'''
<section class="page-head dark-bg"><div class="wrap"><span class="eyebrow">CHARTER ENQUIRIES</span><h1>Charter<br><em>enquiries.</em></h1><p>Private and full-aircraft charter requirements.</p></div></section>
''' + ENQUIRY + ''''''),
"about.html":("About Latitude","Independent aviation brokerage.",'''
<section class="page-head dark-bg"><div class="wrap"><span class="eyebrow">ABOUT LATITUDE</span><h1>A considered<br><em>approach.</em></h1><p>Independent aviation brokerage, based in the Scottish Highlands, with an international outlook.</p></div></section>
<section class="intro wrap"><div><h2>Precision.<br>Personal attention.</h2></div><p>Latitude Connections is being established to help clients source charter aircraft for private and commercial journeys. We act as an intermediary, not an aircraft operator. Aircraft, flight operations and operational decisions remain the responsibility of the relevant licensed operator.</p></section><section class="wrap closing"><h2>Explore your options.</h2><a class="button dark" href="enquire.html">Prepare an enquiry</a></section>'''),
"legal.html":("Website Information","Important information about the Latitude website preview.",'''
<section class="page-head dark-bg"><div class="wrap"><span class="eyebrow">WEBSITE INFORMATION</span><h1>Important<br><em>information.</em></h1></div></section>
<section class="wrap prose"><h2>Brokerage</h2><p>Latitude Connections is an independent aircraft charter brokerage concept under establishment, not an aircraft operator. The site is a preview, not an offer of carriage or a binding quotation. All flights require operator confirmation and agreed contractual terms.</p><h2>Range estimates</h2><p>The map uses public-domain Natural Earth land geography and a departure-centred distance projection. Aircraft categories and representative planning values are illustrative, not specific aircraft specifications, dispatch assurance or live availability. Distance is calculated between airport coordinates using a spherical Earth approximation; operational routing and performance will differ.</p><h2>Privacy in this preview</h2><p>This preview accepts test submissions only. When you submit, your contact and itinerary details are sent over HTTPS through Cloudflare to Latitude’s Gmail inbox so we can assess and respond to your enquiry. The form uses Cloudflare Turnstile for abuse prevention; Cloudflare and Gmail process the information needed to provide delivery and security. The website does not keep a separate enquiry database. Do not supply passport details, payment details, medical information or other sensitive passenger information. You can contact Latitude through the enquiry form or by email at <a href="mailto:enquiries@latitudeconnections.co.uk">enquiries@latitudeconnections.co.uk</a> to request access or deletion of your submitted details. A reviewed privacy notice, company particulars, retention policy and contact details must be installed before live customer intake.</p><h2>Imagery</h2><p>Aircraft imagery is illustrative. It does not depict Latitude-owned aircraft or confirmed charter inventory, and the appearance of an airline or aircraft livery does not imply a commercial relationship or endorsement.</p></section>''')
}
for file,(title,desc,body) in pages.items():
  nav=[("index.html","Home"),("private.html","Private charter"),("commercial.html","Commercial charter"),("explorer.html","Range explorer"),("about.html","About")]
  links=''.join(f'<a href="{link}"'+(' aria-current="page"' if file==link else '')+f'>{name}</a>' for link,name in nav)
  out=f'''<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="{desc}"><meta name="theme-color" content="#111013"><title>{title} | Latitude Connections</title><link rel="stylesheet" href="assets/style.css">{'<link rel="stylesheet" href="assets/home-hero-v2.css">' if file=='index.html' else ''}{'<link rel="stylesheet" href="assets/explorer-premium.css">' if file=='explorer.html' else ''}<link rel="stylesheet" href="assets/latitude-refinement.css">{"<link rel=\"stylesheet\" href=\"assets/enquiry-monochrome.css\"><script defer src=\"assets/airports.js\"></script><script defer src=\"assets/site-enquiry-v3.js\"></script>" if file in ('index.html','enquire.html') else '<script defer src="assets/site-email.js"></script>'}{'<script defer src="assets/airports.js"></script><script defer src="assets/geography.js"></script><script defer src="assets/explorer-v2.js"></script>' if file=='explorer.html' else ''}<style>{FINISHING}{HOME_LAYOUT if file=='index.html' else ''}</style></head>
<body><a class="skip-link" href="#main">Skip to content</a><header class="header"><div class="header-inner"><a class="brand" href="index.html" aria-label="Latitude Connections home"><span class="brand-mark" aria-hidden="true"><span class="brand-letter">L</span><span class="brand-dot">.</span></span><span class="brand-type">LATITUDE<span>CONNECTIONS</span></span></a><button class="mobile-toggle" type="button" aria-expanded="false" aria-controls="nav">Menu <span>☰</span></button><nav id="nav" aria-label="Main navigation">{links}<a class="mobile-enquiry" href="enquire.html">Charter enquiry</a></nav><a class="header-cta" href="enquire.html">Charter enquiry</a></div></header><main id="main">{body}</main>
<footer class="footer"><div class="wrap footer-inner"><div><a class="brand" href="index.html" aria-label="Latitude Connections home"><span class="brand-mark" aria-hidden="true"><span class="brand-letter">L</span><span class="brand-dot">.</span></span><span class="brand-type">LATITUDE<span>CONNECTIONS</span></span></a><p>Independent aircraft charter brokerage.</p><p><a href="mailto:enquiries@latitudeconnections.co.uk">enquiries@latitudeconnections.co.uk</a></p></div><div class="footer-links"><a href="private.html">Private charter</a><a href="commercial.html">Commercial charter</a><a href="explorer.html">Range explorer</a><a href="about.html">About Latitude</a><a href="legal.html">Website information</a></div></div><div class="wrap footer-bottom"><span>© Latitude Connections · latitudeconnections.co.uk</span><span>Aircraft operated by independent licensed operators.</span></div></footer></body></html>'''
  if file=='private.html':
    out=out.replace('<link rel="stylesheet" href="assets/latitude-refinement.css">','<link rel="stylesheet" href="assets/latitude-refinement.css"><link rel="stylesheet" href="assets/explorer-premium.css"><link rel="stylesheet" href="assets/explorer-bubbles.css?v=20261218">')
    out=out.replace('<script defer src="assets/site-email.js"></script>','<script defer src="assets/site.js"></script><script defer src="assets/airports.js"></script><script defer src="assets/geography.js"></script><script defer src="assets/explorer-v2.js"></script>')
    out=out.replace('</head>','<style>/* Final Latitude accents — keep the monochrome foundation. */
.quick-form .trip-options button[aria-pressed="true"],
.quick-form .passenger-stepper button:not(:disabled){
  background:linear-gradient(135deg,#f3d9e4,#deb4c8);
  color:#151015;
}
.quick-form .passenger-stepper input{color:#f3d9e4}
.quick-form .trip-options button:not([aria-pressed="true"]):hover{color:#f3d9e4}
.quick-form .passenger-stepper button:not(:disabled):hover{background:#f5dce7}
.quick-form .quick-next,.quick-form .actions .button{
  background:radial-gradient(ellipse 50% 50% at center,#a97992 0%,#94657e 44%,#4c3344 70%,#100f12 100%);
  border:0;box-shadow:none;border-radius:0;color:#fff;text-shadow:0 1px 4px #100f12;
}
.quick-form .quick-next:hover,.quick-form .actions .button:hover{
  background:radial-gradient(ellipse 50% 50% at center,#bf91aa 0%,#a87b96 44%,#51394a 70%,#100f12 100%);
  color:#fff;transform:none;
}
.quick-form .quick-next:disabled,.quick-form .actions .button:disabled{opacity:.55}
/* Desktop header only: clean text navigation, with photography retained on the hero
   and in the mobile menu. Existing breakpoint is 900px. */
@media(min-width:901px){
  .header nav a[href="private.html"],.header nav a[href="commercial.html"]{
    display:inline-block;min-height:0;min-width:0;padding:0;margin:0;
    background:none;background-image:none;mask-image:none;
    border:0;box-shadow:none;text-shadow:none;color:#ded6dc;
  }
  .header nav a[href="private.html"]:hover,.header nav a[href="commercial.html"]:hover,
  .header nav a[href="private.html"][aria-current],.header nav a[href="commercial.html"][aria-current]{color:var(--pink)}
}

/* Plain text charter navigation on mobile, even if an older stylesheet is cached. */
@media(max-width:900px){
 .header nav a[href="private.html"],.header nav a[href="commercial.html"]{
  display:block;min-height:0;min-width:0;margin:0;padding:13px 0;text-align:left;
  background:none!important;mask-image:none!important;-webkit-mask-image:none!important;
  border:0;box-shadow:none;text-shadow:none;color:#ded6dc;
 }
 .header nav a[href="private.html"]:hover,.header nav a[href="commercial.html"]:hover,
 .header nav a[href="private.html"][aria-current],.header nav a[href="commercial.html"][aria-current]{color:var(--pink)}
}

/* Private charter hero — two discreet text-only links at the lower corners. */
.hero.photo-private .hero-content{padding-bottom:100px}
.hero.photo-private .private-hero-links{position:absolute;inset:auto 0 12px;width:100%;display:flex;justify-content:space-between;align-items:center;gap:16px;z-index:1}
.private-hero-links a{display:inline-flex;align-items:center;min-height:44px;padding:5px 0;background:none;border:0;box-shadow:none;color:#fff;font-weight:600;font-size:clamp(13px,1.3vw,16px);line-height:1.35;text-shadow:0 1px 5px #000}
.private-hero-links a:last-child{text-align:right}
.private-hero-links a:hover{color:#fff;text-decoration:underline;text-underline-offset:4px}
.private-intro{align-items:start;grid-template-columns:minmax(0,.75fr) minmax(0,1.25fr);gap:clamp(28px,5vw,80px)}
.private-intro-copy p+p{margin-top:16px}
@media(max-width:700px){
 .hero.photo-private .hero-content{padding-bottom:90px}
 .hero.photo-private .private-hero-links{bottom:10px;gap:12px}
 .private-intro{grid-template-columns:1fr;gap:20px}
}

/* Photographic service cards: image fills the card, text overlays the lower portion. */
.private-services article{border-radius:18px;overflow:hidden;min-width:0}
.private-services article.service-photo-card{
 display:flex;flex-direction:column;justify-content:flex-end;
 min-height:clamp(340px,31vw,430px);padding:26px;
 background-color:#171419;background-size:cover;background-repeat:no-repeat;
 background-position:center;border:0;color:#fff;
}
.private-services article.executive-photo-card{
 background-image:linear-gradient(180deg,rgba(10,9,11,.02) 0%,rgba(10,9,11,.18) 27%,rgba(10,9,11,.75) 61%,rgba(10,9,11,.94) 100%),url('assets/executive-travel.webp');
}
.private-services article.golf-photo-card{
 background-image:linear-gradient(180deg,rgba(10,9,11,.02) 0%,rgba(10,9,11,.18) 27%,rgba(10,9,11,.75) 61%,rgba(10,9,11,.94) 100%),url('assets/highland-golf-leisure-v2.webp');
}
.private-services article.bespoke-photo-card{
 background-image:linear-gradient(180deg,rgba(10,9,11,.02) 0%,rgba(10,9,11,.18) 27%,rgba(10,9,11,.75) 61%,rgba(10,9,11,.94) 100%),url('assets/bespoke-journeys.webp');
 background-position:center 60%;
}
.private-services article.service-photo-card h3{color:#fff;margin:0 0 12px;text-shadow:0 1px 5px #000}
.private-services article.service-photo-card p{color:#fff;margin:0;line-height:1.65;text-shadow:0 1px 5px #000}
@media(max-width:700px){
 .private-services article.service-photo-card{min-height:340px;padding:22px;border-radius:18px}
}
</style></head>',1)
  Path(file).write_text(out)
