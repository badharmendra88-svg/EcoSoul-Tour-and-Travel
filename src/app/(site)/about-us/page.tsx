import Link from "next/link";
import { FullLogo } from "@/components/Logo";
import { PageHero } from "@/components/PageHero";
import { site } from "@/config/site";
import { getSettings } from "@/lib/settings";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "About EcoSoul — Uttarakhand Travel & Taxi Planning",
  description:
    "Learn how EcoSoul helps travellers plan Uttarakhand holidays, pilgrimage trips, hotel enquiries and taxi journeys with clear trip details and written quotes.",
  path: "/about-us/",
});

export default async function AboutPage() {
  const s = await getSettings();

  return (
    <>
      <PageHero
        title="About EcoSoul Uttarakhand Travel"
        intro="EcoSoul focuses on travel in Uttarakhand, bringing destination information, trip planning and transport enquiries together in one place."
        crumbs={[{ label: "About Us", href: "/about-us/" }]}
        scene="forest"
      />
      <div className="container-page grid gap-10 py-12 lg:grid-cols-[1fr_320px]">
        <article className="prose-body max-w-3xl">
          <h2>Travel planning focused on Uttarakhand</h2>
          <p>
            {site.name} helps travellers explore Uttarakhand through tour-package information,
            customised trip enquiries, hotel and homestay requests, and car-with-driver
            arrangements. The website brings together destination guides, route information
            and practical planning notes for Garhwal and Kumaon.
          </p>

          <h2>What you can plan with us</h2>
          <ul>
            <li>Family holidays and customised itineraries across Uttarakhand.</li>
            <li>Kumaon and Garhwal journeys, including Nainital, Bhimtal, Mussoorie and Rishikesh.</li>
            <li>Char Dham and other pilgrimage-trip enquiries.</li>
            <li>Taxi journeys, airport or railway transfers, and local sightseeing transport.</li>
            <li>Hotel and homestay enquiries to support your itinerary.</li>
          </ul>

          <h2>How an enquiry works</h2>
          <ol>
            <li>
              <strong>Share your plan.</strong> Tell us your travel dates, pickup point,
              destinations, group size and any important preferences.
            </li>
            <li>
              <strong>Discuss the itinerary.</strong> Review the proposed route, travel time,
              stay requirements and suitable transport options before confirming.
            </li>
            <li>
              <strong>Review the written quote.</strong> Check the price basis, inclusions,
              exclusions and quote validity so you can understand what is being offered.
            </li>
            <li>
              <strong>Confirm after review.</strong> Proceed only when the itinerary and
              quoted arrangements match your requirements. Availability and final details
              are reconfirmed for the dates requested.
            </li>
          </ol>

          <h2>Practical and responsible travel information</h2>
          <p>
            Mountain journeys can be affected by weather, road conditions, seasonal access
            and local advisories. Build reasonable time into your itinerary, check current
            official guidance before departure and follow instructions from local authorities.
            For pilgrimage travel, use the relevant official registration and booking portals
            wherever required.
          </p>
          <p>
            We aim to explain route limitations and planning considerations clearly, so you
            can make informed decisions before confirming a trip.
          </p>

          <h2>Contact and business information</h2>
          <p>
            Have a question or want to discuss a route? Share your dates and travel
            requirements through our contact page and we can review the enquiry.
          </p>
          <Link href="/contact/" className="btn-primary mt-2 inline-flex">Contact EcoSoul</Link>
        </article>

        <aside className="card h-fit p-6">
          <FullLogo width={220} className="mx-auto mb-5" />
          <h2 className="font-semibold text-forest-900">Business details</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="text-slate-500">Phone</dt><dd className="font-medium">{s.phone}</dd></div>
            <div><dt className="text-slate-500">Email</dt><dd className="font-medium">{s.email}</dd></div>
            <div><dt className="text-slate-500">Service area / office</dt><dd className="font-medium">{s.address}</dd></div>
            <div><dt className="text-slate-500">Hours</dt><dd className="font-medium">{s.hours}</dd></div>
            {s.legalName && <div><dt className="text-slate-500">Registered name</dt><dd className="font-medium">{s.legalName}</dd></div>}
            {s.gstin && <div><dt className="text-slate-500">GSTIN</dt><dd className="font-medium">{s.gstin}</dd></div>}
            {s.tourismRegNo && <div><dt className="text-slate-500">Uttarakhand Tourism registration</dt><dd className="font-medium">{s.tourismRegNo}</dd></div>}
            {s.emergencyPhone && <div><dt className="text-slate-500">On-trip emergency</dt><dd className="font-medium">{s.emergencyPhone}</dd></div>}
          </dl>
          <Link href="/contact/" className="btn-primary mt-5 w-full">Contact us</Link>
        </aside>
      </div>
    </>
  );
}
