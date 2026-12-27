# EcoSoul SEO improvements — December 2026

## Scope and safety

- Working branch: `seo/natural-seo-improvements-2026-12`
- Base branch: `main`
- Production is unchanged. Do not merge or deploy until local checks and owner review pass.
- Primary market: India; English-first with existing Hindi pages.
- Goal: qualified organic enquiries for taxi, driver, hotel and Uttarakhand tour services.

## Search Console baseline

Google Search Console, 24 September–24 December 2026:

- 24 clicks from 953 impressions (about 2.5% CTR).
- 75 page rows and 179 query/page rows returned.
- Homepage: 109 impressions, average position 4.6.
- Taxi listing: 52 impressions, average position 2.4.
- Hotel booking: 38 impressions, average position 3.1.
- Pantnagar Airport–Mukteshwar route: 223 impressions, average position 6.7, no clicks.
- Kathgodam–Nainital route: 170 impressions, average position 86.0, no clicks.

Selected query/page evidence:

| Query | Page | Impressions | GSC average position |
|---|---|---:|---:|
| kathgodam to nainital taxi | /taxi/kathgodam-to-nainital/ | 129 | 90.4 |
| pantnagar to mukteshwar distance | /taxi/pantnagar-airport-to-mukteshwar/ | 93 | 6.9 |
| pantnagar airport to mukteshwar distance | /taxi/pantnagar-airport-to-mukteshwar/ | 38 | 6.1 |
| mukteshwar to pantnagar airport | /taxi/pantnagar-airport-to-mukteshwar/ | 18 | 6.3 |

India keyword-volume estimates from OpenSEO/Google Ads data:

- “kathgodam to nainital taxi fare”: 880 searches/month.
- “kathgodam to nainital taxi”: 590 searches/month.
- “pantnagar to mukteshwar distance”: 110 searches/month.
- “pantnagar airport to mukteshwar distance”: 20 searches/month.

These are estimates, not measured visits. Do not add close variants as if they represent separate searchers.

## Technical crawl

### Whole-site sample

- 50 pages crawled; 170 further discovered URLs were not crawled because the audit reached its 50-page limit.
- In the returned sample, pages were HTTP 200, indexable, had one H1 and no missing image alt text.
- The only reported issue was the crawl page-limit warning. This is a coverage limitation, not a website defect.

### Taxi route sample

- Route-folder crawl completed at its 50-page budget.
- No technical SEO issues were returned in the issue list.
- Sampled route pages were HTTP 200 and indexable, with one H1 and no missing image alt text.
- A full-site audit beyond the free crawl budget remains unverified.

## Priority decisions

### 1. Improve the Kathgodam–Nainital search snippet

Evidence:
- 129 impressions for “kathgodam to nainital taxi” at GSC average position 90.4.
- 10 impressions for “kathgodam to nainital taxi fare” at average position 84.9.
- India search-volume estimates: 590/month for the taxi query and 880/month for the fare query.
- The live India SERP check on 27 December 2026 did not show EcoSoul in the first 20 organic results for “kathgodam to nainital taxi fare”. Competitor snippets prominently state starting prices.

Change made on the working branch:
- Make the title lead with the exact phrase “Kathgodam to Nainital Taxi”.
- Include the 35 km route fact.
- Only use “fare” in the title when the admin setting actually displays public fares; otherwise say “quote”.
- Keep the description clear about the 35 km drive, railway-station pickup context and written quote.

Owner decision still needed:
- Consider enabling the existing public-fares setting only after confirming the current rate card, vehicle assumptions and exclusions. Do not publish competitor prices or unverified fares.

### 2. Align Pantnagar–Mukteshwar metadata with distance intent

Evidence:
- 93 impressions for “pantnagar to mukteshwar distance” at GSC average position 6.9.
- 38 impressions for “pantnagar airport to mukteshwar distance” at average position 6.1.
- A live India SERP check on 27 December 2026 showed EcoSoul at #11 for “pantnagar airport to mukteshwar distance”.
- This page is already close to page one; preserve its content and ranking rather than rewriting it.

Change made on the working branch:
- Retain “taxi” while adding “distance” to the title.
- Put the route's actual configured distance and typical drive time in the meta description.
- Keep the page's written-quote language; do not invent a price.

## Visual asset and Adobe Express brief

Use the natural brand direction already selected:
- Forest green: #053D26 and #1A4D39.
- Warm cream: #F4EDDF and #EEEFE7.
- Accent: #FEA325.

Create or improve these assets in Adobe Express Premium:
1. Homepage hero: authentic Uttarakhand landscape, wide crop, 1920 px or larger.
2. Taxi service image: replace the current generic Bighorn Mountains/USA vehicle photo with a properly licensed Uttarakhand road/vehicle photograph.
3. Tour, hotel, driver and custom-trip service images: use real local context and consistent natural colour grading.
4. Destination and package image refinements: keep the actual place recognisable; do not use AI imagery as documentary evidence of a real destination.
5. Social/Open Graph image: 1200 × 630 px with legible EcoSoul branding.

Export optimised JPG/PNG assets. The website's upload pipeline converts uploaded images to WebP. Preserve source/licence and attribution records for every third-party photo. Do not publish synthetic customer reviews, invented properties, fake vehicles or unsupported business claims.

## Local validation checklist

Before merging or deploying:
- [ ] Pull this branch locally and install dependencies using the lockfile.
- [ ] Run `npm run lint`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run build` with the required environment variables and a safe non-production database.
- [ ] Preview both affected route pages with public fares disabled and enabled.
- [ ] Confirm generated title, meta description, canonical URL, Open Graph and Twitter metadata.
- [ ] Confirm the 35 km and 95 km route facts against the route configuration and current road guidance.
- [ ] Test mobile layout and enquiry actions.
- [ ] Re-run Search Console monitoring after the eventual approved deployment.

No production files, database settings, public fare settings or Vercel deployment settings were changed by this work.
