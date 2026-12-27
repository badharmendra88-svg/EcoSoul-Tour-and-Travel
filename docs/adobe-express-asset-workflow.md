# Adobe Express asset workflow — EcoSoul

## Status

- Adobe Express Premium is available to the owner through an Airtel postpaid benefit.
- Adobe Developer Console lists **Adobe Express API – Firefly Services** as disabled because a separate API entitlement/licence is required.
- This workflow therefore uses Adobe Express Premium for design and export, then the existing EcoSoul Admin → Photos upload flow. It does not call Adobe APIs.
- No Adobe password, OAuth token, API secret or Airtel account credential belongs in this repository.

## Brand system

- Brand: EcoSoul Tour & Travel
- Descriptor: Devbhoomi · Uttarakhand
- Direction: natural, calm, credible, locally grounded
- Forest: #053D26
- Deep green: #1A4D39
- Warm paper: #F4EDDF
- Mist: #EEEFE7
- Accent: #FEA325
- Use the approved logo/wordmark already in `public/brand/`. Do not redraw or distort it.
- Prefer genuine Uttarakhand photography with documented commercial-use rights. Do not use AI-generated imagery as documentary proof of a real destination, hotel, vehicle, driver or service.

## First Adobe Express template set

Create editable templates in the owner's Adobe Express account. Keep text and image placeholders editable.

| Template | Canvas | Intended use |
|---|---:|---|
| Homepage hero | 1920 × 1000 px | Wide website hero; keep important text in a central safe area |
| Destination banner | 1600 × 900 px | Destination pages and campaign headers |
| Service card | 1200 × 900 px | Taxi, tours, driver and custom-trip cards |
| Social portrait | 1080 × 1350 px | Instagram / Facebook feed |
| Social story | 1080 × 1920 px | Stories and vertical short-form content |
| Open Graph | 1200 × 630 px | Link previews |

## Export and upload workflow

1. Open the approved EcoSoul brand assets in Adobe Express and create the templates above.
2. Export website images as JPG or PNG at the specified dimensions. Use high-quality exports; avoid unnecessary transparency for photographic backgrounds.
3. Use clear filenames, lowercase kebab-case, for example:
   - `ecosoul-home-hero-winter-uttarakhand.jpg`
   - `ecosoul-service-taxi-hill-roads.jpg`
   - `ecosoul-destination-nainital-lake.jpg`
   - `ecosoul-og-uttarakhand-travel.jpg`
4. In the EcoSoul Admin panel, open **Photos**. Upload the appropriate image to the homepage hero, service, destination or package slot.
5. Confirm image rights and provide descriptive alt text. Add attribution where the licence requires it.
6. Preview the relevant page on mobile and desktop before approving production use.

## Existing website capabilities

The current app already provides:
- Admin → Photos for the homepage hero, service cards, destinations and packages.
- Image uploads restricted to JPG, PNG, WebP and AVIF, up to 8 MB and at least 600 px wide.
- Server-side conversion to WebP, maximum 2000 px wide, EXIF orientation correction and metadata stripping.
- Image storage through Vercel Blob when `BLOB_READ_WRITE_TOKEN` is configured.
- Required alt text and an image-rights confirmation for uploaded photos.

The current upload flow is a manual handoff from Adobe Express to the admin panel. It is not a live Adobe-to-GitHub sync or a direct Adobe API integration.

## Approval and release controls

- Keep design exports and website uploads in preview/review until the owner approves them.
- Do not publish, schedule social posts, replace production assets or deploy website changes without explicit owner approval.
- Do not commit large exported campaign media to Git unless there is a clear static-asset requirement. Prefer the existing Admin → Photos and Vercel Blob path for runtime website photos.
- Preserve the existing production branch and live website while preparing and reviewing assets.

## Owner inputs still needed

- Exported Adobe Express files/images for the first asset batch.
- Confirmation of the exact hero photo and any destination/service photos the owner wants replaced.
- For any third-party photograph: source URL and licence/credit details, unless the owner confirms they own the photo or have permission for commercial use.
