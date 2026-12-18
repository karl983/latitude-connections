# Latitude Connections website

A distinct, responsive black / blush-pink independent aviation brokerage site for **latitudeconnections.co.uk**. No competitor artwork, code or copy has been reused. The homepage, private-charter and commercial-charter photographs were supplied by Latitude. Images do not represent confirmed inventory.

## Preview
Run `python -m http.server 8080` in the repository root and open http://localhost:8080. Static HTML/CSS/JavaScript; no dependencies, accounts or paid API keys required.

Pages: homepage, private charter, commercial charter, aircraft range explorer, enquiry submission, about and website information. The explorer has a curated airport catalogue, great-circle distances, changeable passenger count, optional date, class comparison, range rings and route suitability indicators. The interactive azimuthal equidistant range map starts in Inverness, with six selectable aircraft classes, pan/zoom, airport markers, real Natural Earth 1:110m public-domain land outlines (https://www.naturalearthdata.com/about/terms-of-use/), a curated airport catalogue and no third-party map API. It is an indicative consumer tool, not an operational navigation tool.

- Green: within an illustrative 80% nominal range screen and seat assumption.
- Amber: between 80% and nominal range, within seat assumption; operator review required.
- Red: nominal range or illustrative seat assumption exceeded.
- Grey: real aircraft availability not checked.

The private-charter page now embeds the same interactive range explorer directly beneath “Find Your Aircraft”. Responsive, rounded aircraft selection cards are shared between the embedded and standalone explorer.\n\nClass ranges use manufacturer-published representative examples, with illustrative cabin seat assumptions. Manufacturer range test loads differ from the displayed seating capacity; when requested passengers exceed the range reference load, suitability is flagged for operator review. Manufacturer source references:
- Embraer business jet portfolio: https://www.embraer.com/media/yfufdghb/brochure-praetor-600e-digital.pdf
- Gulfstream G600: https://www.gulfstream.com/en/g600/
- Gulfstream G650ER: https://www.gulfstream.com/en/our-story/
Actual cabin configurations, range, reserves and flight performance require operator confirmation. The 80% cutoff is a rough heuristic, not a fuel reserve calculation.

## Airport catalogue (December 2026)

- **11,996 active coded airport/heliport sites** in `assets/airports.js`, including 1,167 large airports, 3,659 medium airports, 6,519 small airports, 158 seaplane bases and 493 heliports.
- Derived from the public-domain [OurAirports](https://ourairports.com/data/) `airports.csv` dataset (upstream Git revision `65577984a1d95a05a01f064ddddc232c3d86c703`). Includes locations with IATA or ICAO codes; excludes closed airfields and records without these codes.
- Each location has a type marker: `L` large, `M` medium, `S` small, `W` water/seaplane, `H` heliport. Airport inclusion is **not** evidence of charter access, current operating status, aircraft suitability, runway length, or permission to land. All require operator/airport verification.
- The map deliberately shows only a small subset of markers at low zoom. Both the range explorer and charter enquiry form dynamically limit airport suggestions to 30 to avoid loading thousands of browser datalist options.
- The dataset is a snapshot. Refresh from the upstream public-domain CSV periodically and repeat the data integrity and range tests.

## Cloudflare Pages
Create a Pages application connected to this GitHub repository. Framework preset: None; build command: leave blank; output directory: `.`; production branch: `main`. Cloudflare Pages is connected to the project. Keep the site in preview/noindex mode until launch readiness.
Regenerate static HTML pages with `python build_pages.py` if editing shared header/footer or page templates. CSS and JS are under assets.

## Before public launch
- Supply company number and registered office following incorporation; review brokerage wording, regulatory and insurance position.
- Enquiry delivery is implemented through Cloudflare Worker `latitude-enquiries`, exact same-origin route `/api/enquiry` on latitudeconnections.co.uk, the native Email Service binding `EMAIL`, five-per-minute `LIMITER`, and encrypted `TURNSTILE_SECRET`. Sender subdomain `notify.latitudeconnections.co.uk` is separate from the root-domain email forwarding. `enquiries@latitudeconnections.co.uk` forwards to the verified Latitude Gmail inbox through Cloudflare Email Routing; verify external delivery after DNS propagation. Branded outbound mail and automatic customer email acknowledgements require a separate outbound setup; the free Cloudflare sending plan only delivers to verified destinations. Verified destination is the Latitude Gmail inbox. Turnstile verifies request hostname and `charter_enquiry` action. Pages.dev/local previews have a link to the live form rather than an active submit button. Test only until a reviewed privacy notice and company details are in place. Do not store secrets in this repository.
- Add reviewed privacy notice and customer contact information before collecting personal data.
- Replace or expand airport catalogue with approved datasets; the present map is for indicative screening only.
- Confirm real operator inventory source before advertising live availability.
- Confirm brand/logo artwork and hero styling; only an original interim typography mark is used.

## Tests
Run node tests/range.test.cjs from the repository root to check airport catalogue uniqueness, code lookup, great-circle distances and traffic-light screening.
