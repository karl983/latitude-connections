# Latitude Connections website

A distinct, responsive black / white / blush-pink independent aviation brokerage site for **latitudeconnections.co.uk**. No competitor artwork, code or copy has been reused. The homepage and private-charter photographs were supplied by Latitude; the commercial aircraft image is AI-generated illustrative artwork. Images do not represent confirmed inventory.

## Preview
Run `python -m http.server 8080` in the repository root and open http://localhost:8080. Static HTML/CSS/JavaScript; no dependencies, accounts or paid API keys required.

Pages: homepage, private charter, commercial charter, aircraft range explorer, enquiry preparation, about and website information. The explorer has a curated airport catalogue, great-circle distances, changeable passenger count, optional date, class comparison, range rings and route suitability indicators. Its map is intentionally schematic; it is not an operational navigation tool.

- Green: within an illustrative 80% nominal range screen and seat assumption.
- Amber: between 80% and nominal range, within seat assumption; operator review required.
- Red: nominal range or illustrative seat assumption exceeded.
- Grey: real aircraft availability not checked.

Class ranges use representative examples, with illustrative seat assumptions. Manufacturer source references:
- Embraer business jet portfolio: https://www.embraer.com/media/yfufdghb/brochure-praetor-600e-digital.pdf
- Gulfstream G600: https://www.gulfstream.com/en/g600/
- Gulfstream G650ER: https://www.gulfstream.com/en/our-story/
Actual cabin configurations, range, reserves and flight performance require operator confirmation. The 80% cutoff is a rough heuristic, not a fuel reserve calculation.

## Cloudflare Pages
Create a Pages application connected to this GitHub repository. Framework preset: None; build command: leave blank; output directory: `.`; production branch: `main`. Configure latitudeconnections.co.uk in Custom domains **only after review and launch readiness**. Use the Pages preview address first.
Regenerate static HTML pages with `python build_pages.py` if editing shared header/footer or page templates. CSS and JS are under assets.

## Before public launch
- Supply company number and registered office following incorporation; review brokerage wording, regulatory and insurance position.
- Establish professional email addresses and a secure enquiry-handling system. The current preview never sends customer data; enquiry preparation/download only. Do not advertise a working online submission before one is configured and tested.
- Add reviewed privacy notice and customer contact information before collecting personal data.
- Replace or expand airport catalogue with approved datasets; improve schematic basemap if desired.
- Confirm real operator inventory source before advertising live availability.
- Confirm brand/logo artwork and hero styling; only an original interim typography mark is used.

## Tests
Run node tests/range.test.cjs from the repository root to check airport catalogue uniqueness, code lookup, great-circle distances and traffic-light screening.
