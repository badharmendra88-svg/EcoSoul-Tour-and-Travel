import Link from "next/link";
import { notFound } from "next/navigation";
import { WhatsAppButton } from "@/components/ContactButtons";
import { FaqList } from "@/components/FaqList";
import { TripEnquiryForm } from "@/components/forms/TripEnquiryForm";
import { PageHero } from "@/components/PageHero";
import { TrackPackageView } from "@/components/TrackView";
import { TravellerReviews } from "@/components/TravellerReviews";
import { tripTypes } from "@/config/options";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { parseItinerary, parseList } from "@/lib/json";
import { PackageCard } from "@/components/Cards";
import { getPackage, getPublishedPackages } from "@/lib/queries";
import { jsonLd, pageMeta } from "@/lib/seo";
import { site } from "@/config/site";

export const revalidate = 300;

export async function generateStaticParams() {
  const rows = await db.package.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } });
  return rows.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPackage(slug);
  if (!p) return {};
  return pageMeta({
    title: p.seoTitle || (`${p.title} — ${p.durationLabel}`.length <= 50 ? `${p.title} — ${p.durationLabel}` : p.title),
    description: p.seoDescription || p.summary,
    path: `/packages/${p.slug}/`,
    image: p.imageUrl,
    imageAlt: p.imageAlt,
  });
}

export default async function PackagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPackage(slug);
  if (!p) notFound();

  // Internal links between tours: packages sharing a destination first, then the same trip type, then the rest
  const destSlugs = new Set(p.destinations.map((d) => d.slug));
  const related = (await getPublishedPackages())
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({ o, score: o.destinations.filter((d) => destSlugs.has(d.slug)).length * 2 + (o.tripType === p.tripType ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ o }) => o);

  const itinerary = parseItinerary(p.itinerary);
  const inclusions = parseList(p.inclusions);
  const exclusions = parseList(p.exclusions);
  const notes = parseList(p.notes);
  const price = formatPrice(p.startingPrice, p.currency);
  const scene = p.destinations[0]?.scene ?? (p.tripType === "PILGRIMAGE" ? "temple" : "mountain");
  // This catalogue entry sells planning assistance, not a fixed 10-day escorted tour.
  const isPlanningAssistance = p.slug === "char-dham-planning-assistance";
  const packageFaqs = [
    {
      q: `How long is the ${p.title}?`,
      a: isPlanningAssistance
        ? "This is a planning service rather than a fixed-duration escorted tour. The route and travel duration are prepared around the current yatra season, your selected dhams and the official travel requirements."
        : `The listed duration is ${p.durationLabel}. The day-wise itinerary below shows the planned sequence; confirm pickup, drop-off and any optional detours in your written quote.`,
    },
    {
      q: `Which destinations are covered in the ${p.title}?`,
      a: isPlanningAssistance
        ? "Planning can cover Yamunotri, Gangotri, Kedarnath and Badrinath. The final route, sequence and travel days are confirmed against the current yatra season and your accepted itinerary."
        : p.destinations.length
          ? `The listed destinations are ${p.destinations.map((d) => d.name).join(", ")}. Confirm the final route and sightseeing stops in your accepted itinerary.`
          : "This is a customised trip concept. The destinations and route are agreed with you before a written quote is issued.",
    },
    {
      q: `What is included in the ${p.title}?`,
      a: inclusions.length ? inclusions.join("; ") : "Inclusions are confirmed in the written quote. Ask for every hotel, meal, transfer and service to be listed before accepting.",
    },
    {
      q: `What is not included in the ${p.title}?`,
      a: exclusions.length ? exclusions.join("; ") : "Anything not expressly listed as included should be treated as excluded until it is confirmed in writing.",
    },
    {
      q: `How is the price for the ${p.title} confirmed?`,
      a: price
        ? `The displayed starting price is ${price}${p.priceBasis ? ` (${p.priceBasis})` : ""}. It is indicative; the final itemised quote confirms the price for your dates, group size, vehicle and stay requirements.`
        : "The price is provided on request. EcoSoul confirms an itemised quote based on your dates, group size, vehicle and stay requirements before you accept the booking.",
    },
  ];

  return (
    <>
      <TrackPackageView packageId={p.slug} />
      {/* TouristTrip: lets search and AI assistants read the route and day-wise plan */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": isPlanningAssistance ? "Service" : "TouristTrip",
          name: p.title,
          description: p.summary,
          url: `${site.url}/packages/${p.slug}/`,
          ...(p.imageUrl ? { image: `${site.url}${p.imageUrl}` } : {}),
          ...(!isPlanningAssistance && p.audience ? { touristType: p.audience } : {}),
          ...(isPlanningAssistance ? { areaServed: { "@type": "AdministrativeArea", name: "Uttarakhand, India" } } : {}),
          provider: { "@type": "TravelAgency", name: site.name, url: site.url },
          ...(!isPlanningAssistance && itinerary.length
            ? {
                itinerary: {
                  "@type": "ItemList",
                  numberOfItems: itinerary.length,
                  itemListElement: itinerary.map((day, i) => ({ "@type": "ListItem", position: i + 1, name: day.title, description: day.detail })),
                },
              }
            : {}),
          ...(isPlanningAssistance ? { serviceType: "Char Dham Yatra route and travel planning assistance" } : {}),
          ...(!isPlanningAssistance && p.destinations.length ? { subjectOf: p.destinations.map((d) => ({ "@type": "TouristDestination", name: d.name, url: `${site.url}/destinations/${d.slug}/` })) } : {}),
        })}
      />
      {/* Offer markup only when a real, visible price exists (review §3) */}
      {p.startingPrice != null && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            "@context": "https://schema.org",
            "@type": "Product",
            name: p.title,
            description: p.summary,
            ...(p.imageUrl ? { image: `${site.url}${p.imageUrl}` } : {}),
            brand: { "@type": "Brand", name: site.name },
            offers: {
              "@type": "Offer",
              price: p.startingPrice,
              priceCurrency: p.currency,
              url: `${site.url}/packages/${p.slug}/`,
              availability: "https://schema.org/InStock",
            },
          })}
        />
      )}
      <PageHero
        title={p.title}
        intro={p.summary}
        eyebrow={`${p.durationLabel} · ${tripTypes[p.tripType as keyof typeof tripTypes] ?? p.tripType}`}
        imageUrl={p.imageUrl}
        imageAlt={p.imageAlt}
        imageCredit={p.imageCredit}
        scene={scene}
        crumbs={[
          { label: "Tour Packages", href: "/uttarakhand/tour-packages/" },
          { label: p.title, href: `/packages/${p.slug}/` },
        ]}
      >
        <div className="flex flex-wrap gap-2">
          {p.destinations.map((d) => (
            <Link key={d.slug} href={`/destinations/${d.slug}/`} className="chip hover:bg-forest-100">
              {d.name}
            </Link>
          ))}
        </div>
      </PageHero>

      <div className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_400px] lg:items-start">
        <div className="min-w-0 space-y-10">
          {/* Key facts */}
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="card p-5">
              <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Duration</dt>
              <dd className="mt-1 font-semibold text-forest-900">{p.durationLabel}</dd>
            </div>
            <div className="card p-5">
              <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Best for</dt>
              <dd className="mt-1 font-semibold text-forest-900">{p.audience}</dd>
            </div>
            <div className="card p-5">
              <dt className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Season</dt>
              <dd className="mt-1 font-semibold text-forest-900">{p.season}</dd>
            </div>
          </dl>

          {itinerary.length > 0 && (
            <section>
              <h2 className="h2">{isPlanningAssistance ? "How the planning process works" : "Day-wise itinerary"}</h2>
              <ol className="mt-6 space-y-4 border-l-2 border-forest-200 pl-6">
                {itinerary.map((day, index) => (
                  <li key={day.day} className="relative">
                    <span className="absolute top-0.5 -left-[35px] flex h-6 w-6 items-center justify-center rounded-full bg-forest-700 text-xs font-bold text-white">
                      {index + 1}
                    </span>
                    <h3 className="font-semibold text-forest-900">
                      {isPlanningAssistance ? `Step ${index + 1}: ${day.title}` : `Day ${day.day}: ${day.title}`}
                    </h3>
                    <p className="mt-1 leading-relaxed text-slate-600">{day.detail}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="rounded-2xl border border-forest-100 bg-forest-50/60 p-6">
            <h2 className="font-semibold text-forest-900">What to confirm before booking</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Before accepting a quote, make sure the written details match your trip. Ask us to confirm:
            </p>
            <ul className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
              <li>Travel dates, number of nights and day-wise route.</li>
              <li>Hotel names or category, room occupancy and meal plan.</li>
              <li>Vehicle type, passenger capacity and included travel days.</li>
              <li>Whether tolls, parking, permits and state taxes are included or extra.</li>
              <li>Price basis, applicable taxes, advance amount and balance-payment terms.</li>
              <li>Quote validity, availability and cancellation conditions.</li>
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-slate-500">
              The accepted written quote and booking terms—not an enquiry alone—confirm the agreed arrangements.
            </p>
          </section>

          <section className="grid gap-6 sm:grid-cols-2">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-forest-900">Inclusions</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {inclusions.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span aria-hidden="true" className="text-forest-600">✓</span>
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-forest-900">Exclusions</h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {exclusions.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span aria-hidden="true" className="text-red-700">✕</span>
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {notes.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-forest-900">Important notes</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-slate-700">
                {notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="package-faqs">
            <h2 id="package-faqs" className="h2">Questions about this package</h2>
            <div className="mt-4">
              <FaqList faqs={packageFaqs} />
            </div>
          </section>

          <section className="rounded-2xl bg-forest-50 p-6 text-sm text-slate-700">
            <h2 className="font-semibold text-forest-900">How the price is worked out</h2>
            <p className="mt-2">
              {price
                ? `From ${price} ${p.priceBasis ?? "per person"} — the lowest hotel category on off-peak dates.`
                : "We don't show a fixed price until your trip details are known."}{" "}
              Your final quote depends on travel dates, hotel category, vehicle type and group size, and lists every inclusion and
              exclusion before you pay anything.
            </p>
            <h2 className="mt-4 font-semibold text-forest-900">Cancellation summary</h2>
            <p className="mt-2">
              Cancellation and refund terms depend on hotel and transport partners and are stated in your written quote before you
              pay. See our{" "}
              <Link href="/cancellation-policy/" className="font-medium text-forest-700 underline">Cancellation Policy</Link> and{" "}
              <Link href="/booking-policy/" className="font-medium text-forest-700 underline">Booking Policy</Link>.
            </p>
          </section>

        </div>

        {/* Price + quote form beside the trip details (not sticky: the form is taller than the screen) */}
        <aside id="enquire" className="card scroll-mt-24 overflow-hidden">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-forest-50/60 px-5 py-4">
            <div className="min-w-0">
              <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{price ? "Starting from" : "Price"}</p>
              <p className="text-lg font-bold text-forest-900">{price ?? "On request"}</p>
              {p.priceBasis && <p className="mt-0.5 text-xs leading-snug text-slate-600">{p.priceBasis}</p>}
            </div>
            <WhatsAppButton
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-forest-700 px-3 py-1.5 text-xs font-semibold text-forest-800 hover:bg-forest-50"
              packageId={p.slug}
              message={`Hi EcoSoul, I'm interested in the "${p.title}" package.`}
              label="WhatsApp"
            />
          </div>
          <div className="p-5">
            <h2 className="text-lg font-semibold text-forest-900">Request a quote for this trip</h2>
            <p className="mt-1 text-sm text-slate-600">No payment needed now. We confirm availability and send an itemised quote.</p>
            <div className="mt-5">
              <TripEnquiryForm mode="package" packageSlug={p.slug} packageTitle={p.title} />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">Hotels and vehicles are confirmed only after you accept the quote and the booking terms.</p>
          </div>
        </aside>
      </div>

      <TravellerReviews limit={3} className="container-page pb-14" />

      {related.length > 0 && (
        <section className="bg-sand py-14">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="h2">More Uttarakhand tour packages</h2>
              <Link href="/uttarakhand/tour-packages/" className="py-2 font-semibold text-forest-700 hover:underline">All packages →</Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((o) => (
                <PackageCard key={o.id} pkg={o} layout="grid" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
