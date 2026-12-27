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


## 27 December 2026 — mobile UX and performance follow-up

### Fresh Search Console opportunities (24 September–24 December 2026)

A query/page report found these near-page-one opportunities (average positions 5–20, at least 5 impressions):

| Query | Landing page | Impressions | Average position |
|---|---|---:|---:|
| pantnagar to mukteshwar distance | /taxi/pantnagar-airport-to-mukteshwar/ | 93 | 6.9 |
| pantnagar airport to mukteshwar distance | /taxi/pantnagar-airport-to-mukteshwar/ | 38 | 6.1 |
| mukteshwar to pantnagar airport | /taxi/pantnagar-airport-to-mukteshwar/ | 18 | 6.3 |
| haldwani to naukuchiatal distance | /taxi/haldwani-to-naukuchiatal/ | 11 | 8.5 |
| naukuchiatal to haldwani distance | /taxi/haldwani-to-naukuchiatal/ | 8 | 10.0 |
| kathgodam to naukuchiatal distance | /taxi/kathgodam-to-naukuchiatal/ | 8 | 8.4 |
| nainital to naukuchiatal distance by road | /taxi/nainital-to-naukuchiatal/ | 5 | 9.0 |

Action: protect the Pantnagar–Mukteshwar page's current visibility and improve its factual route answer, image and internal links. Review the Naukuchiatal route pages for distinct, accurate route facts and useful travel details before changing metadata. Do not create duplicate pages for close query variants.

### Mobile Lighthouse baseline (audit dated 23 December 2026)

These are lab results from a 10-page sample, not field Core Web Vitals:

| Page | Mobile performance | LCP |
|---|---:|---:|
| Homepage | 87/100 | 3.95 s |
| Taxi: Delhi–Dehradun | 64/100 | 3.25 s |
| Travel guides listing | 71/100 | 3.04 s |
| Taxi listing | 91/100 | 3.39 s |
| Hotel booking | 96/100 | 2.80 s |

Desktop scores in the same sample were generally 97–100. The mobile sample flagged unused JavaScript, render-blocking CSS, image-delivery opportunities, and main-thread work on some pages. The route and guide samples also flagged low-contrast text; the shared floating help-chat button had an accessible-name mismatch. These findings need page-level verification before broad changes.

A new audit completed on 27 December 2026: 50 pages crawled and Lighthouse completed for 10 representative pages on mobile and desktop (20 tests total). The crawl still reached the 50-page cap, leaving 170 discovered URLs outside this sample. The only crawl findings were that coverage warning and one informational slow response on /uttarakhand/tour-packages/ (2,557 ms).

Latest mobile Lighthouse sample:
- Homepage: 87/100 performance; LCP 3.77 s.
- Destinations: 96/100; LCP 2.76 s.
- Hindi Char Dham: 96/100; LCP 2.73 s.
- Hindi Kedarnath: 92/100; LCP 3.24 s.
- Hindi Nainital taxi: 93/100; LCP 2.97 s.
- Hotel booking: 96/100; LCP 2.73 s.
- How to reach Uttarakhand: 92/100; LCP 3.23 s.
- Taxi listing: 95/100; LCP 2.95 s.
- Delhi–Dehradun taxi: 94/100; LCP 3.02 s.
- Travel guides: 95/100; LCP 2.89 s.

Desktop performance scores were 99/100 on the homepage and 100/100 on the other nine sampled pages. These are Lighthouse lab scores, not real-user Core Web Vitals. The latest crawl does not establish that all 220 discovered URLs are healthy; the remaining 170 still need coverage.

### Development-branch changes made

Working branch: `seo/ux-performance-dec-2026` (based on `design/adobe-express-workflow`, which already includes the two route-metadata improvements above).

1. `src/components/HelpChat.tsx`: added a state-dependent accessible name to the floating help-chat launcher ("Open EcoSoul help chat" / "Close EcoSoul help chat").
2. `src/app/(site)/page.tsx`: made the primary "Explore Tour Packages" hero CTA visible on mobile; retained the secondary "How to reach" link for large screens to avoid crowding the mobile hero.

Commits:
- Help-chat accessible name: `9210654c5a5dddd4456a51668e4a397ac228537`
- Mobile homepage CTA: `9729ab3d75aecaaa7fcb98851a1ae480101bd097`

### Validation still required

- The GitHub connector did not report push-triggered workflow runs for these commits.
- A local Next.js lint, typecheck and production build have not yet been run on this branch.
- No Vercel preview URL has been verified for this branch.
- The production site has not been changed by these commits.
- Re-test the mobile homepage and floating help-chat accessibility after a preview build.
- Investigate the largest JavaScript chunk and render-blocking CSS with bundle analysis before attempting broad script or stylesheet refactors.
- Obtain licensed, genuine Uttarakhand photos for the hero and service cards. The owner must provide or confirm commercial-use rights for any third-party photography before upload.

