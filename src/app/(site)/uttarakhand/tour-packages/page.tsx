import Link from "next/link";
import { PackageCard } from "@/components/Cards";
import { PageHero } from "@/components/PageHero";
import { tripTypes } from "@/config/options";
import { getPublishedDestinations, getPublishedPackages } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Uttarakhand Tour Packages from Delhi | Family Trips",
  description:
    "Compare Uttarakhand tour packages from Delhi for family holidays and pilgrimage trips. Explore Nainital, Mussoorie, Rishikesh, Kumaon, Jim Corbett and Char Dham with day-wise plans and clear inclusions.",
  path: "/uttarakhand/tour-packages/",
});

const durations = {
  short: { label: "1–3 days", min: 1, max: 3 },
  medium: { label: "4–6 days", min: 4, max: 6 },
  long: { label: "7+ days", min: 7, max: undefined },
} as const;

type Search = { destination?: string; type?: string; duration?: string };

export default async function PackagesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const dur = durations[sp.duration as keyof typeof durations];
  const [packages, destinations] = await Promise.all([
    getPublishedPackages({
      destination: sp.destination || undefined,
      tripType: sp.type && sp.type in tripTypes ? sp.type : undefined,
      minDays: dur?.min,
      maxDays: dur?.max,
    }),
    getPublishedDestinations(),
  ]);
  const hasFilters = Boolean(sp.destination || sp.type || sp.duration);

  return (
    <>
      <PageHero
        title="Uttarakhand Tour Packages"
        intro="Curated trips with day-wise plans and transparent inclusions. Every package can be adjusted — dates, hotels, pace and route."
        crumbs={[{ label: "Tour Packages", href: "/uttarakhand/tour-packages/" }]}
        scene="lake"
      >
        <nav aria-label="Popular trips" className="flex flex-wrap gap-2">
          <Link href="/uttarakhand/kumaon-tour-packages/" className="chip bg-white/90">Kumaon tour packages →</Link>
          <Link href="/uttarakhand/nainital-tour-package/" className="chip bg-white/90">Nainital tour package →</Link>
          <Link href="/uttarakhand/char-dham-yatra/" className="chip bg-white/90">Char Dham Yatra packages →</Link>
          <Link href="/uttarakhand/kedarnath-yatra-package/" className="chip bg-white/90">Kedarnath yatra package →</Link>
          <Link href="/uttarakhand/auli-tour-package/" className="chip bg-white/90">Auli tour package →</Link>
          <Link href="/uttarakhand/himalayan-treks/" className="chip bg-white/90">Himalayan treks →</Link>
        </nav>
      </PageHero>

      <section className="container-page py-10">
        {/* GET form: filters work without JavaScript and keep shareable URLs */}
        <form method="get" className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end" aria-label="Filter packages">
          <div>
            <label htmlFor="f-destination" className="label">Destination</label>
            <select id="f-destination" name="destination" defaultValue={sp.destination ?? ""} className="input">
              <option value="">All destinations</option>
              {destinations.map((d) => (
                <option key={d.slug} value={d.slug}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-type" className="label">Trip type</label>
            <select id="f-type" name="type" defaultValue={sp.type ?? ""} className="input">
              <option value="">All types</option>
              {Object.entries(tripTypes).map(([id, label]) => (
                <option key={id} value={id}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="f-duration" className="label">Duration</label>
            <select id="f-duration" name="duration" defaultValue={sp.duration ?? ""} className="input">
              <option value="">Any duration</option>
              {Object.entries(durations).map(([id, d]) => (
                <option key={id} value={id}>{d.label}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-secondary">Apply</button>
            {hasFilters && (
              <Link href="/uttarakhand/tour-packages/" className="btn-outline">Clear</Link>
            )}
          </div>
        </form>

        <p className="mt-6 text-sm text-slate-500" aria-live="polite">
          {packages.length} package{packages.length === 1 ? "" : "s"} found
        </p>

        <h2 className="h2 mt-8">Browse Uttarakhand tour packages</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">Compare available itineraries by destination, trip type and duration. Each package links to its own route plan, inclusions and enquiry details.</p>
        <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((p) => (
            <PackageCard key={p.id} pkg={p} layout="grid" />
          ))}
        </div>

        {packages.length === 0 && (
          <div className="card mt-6 p-8 text-center">
            <p className="text-slate-700">No packages match these filters yet — but we can plan one for you.</p>
            <Link href="/customise-my-trip/" className="btn-primary mt-4">Customise My Trip</Link>
          </div>
        )}

        <section className="mt-12 max-w-4xl" aria-labelledby="choose-package">
          <h2 id="choose-package" className="h2">Choose the right Uttarakhand tour package</h2>
          <p className="mt-3 leading-relaxed text-slate-700">
            The best itinerary depends on your starting city, trip length, travel season and the pace you prefer. For a first family holiday, a Kumaon route can combine Nainital with Bhimtal or nearby hill towns. Travellers looking for riverside experiences can plan around Rishikesh, while Auli and the Char Dham circuit need season-specific planning and additional road-time buffers.
          </p>
          <h3 className="mt-6 font-semibold text-forest-900">Popular package destinations</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">Explore separate trip ideas for each destination, instead of choosing only by package duration.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ["Nainital", "/uttarakhand/nainital-tour-package/"],
              ["Bhimtal", "/uttarakhand/bhimtal-tour-package/"],
              ["Mukteshwar", "/uttarakhand/mukteshwar-tour-package/"],
              ["Ranikhet", "/uttarakhand/ranikhet-tour-package/"],
              ["Almora", "/uttarakhand/almora-tour-package/"],
              ["Auli", "/uttarakhand/auli-tour-package/"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="rounded-full border border-forest-200 bg-white px-3 py-1.5 text-sm font-medium text-forest-800 hover:border-forest-500">{label}</Link>
            ))}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="card p-5">
              <h3 className="font-semibold text-forest-900">Kumaon family holidays</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">Compare lake towns and hill stays, and decide whether to keep one base or travel between Nainital, Bhimtal, Mukteshwar and Almora.</p>
              <Link href="/uttarakhand/kumaon-tour-packages/" className="mt-3 inline-flex font-semibold text-forest-800 underline underline-offset-4">View Kumaon itineraries</Link>
            </div>
            <div className="card p-5">
              <h3 className="font-semibold text-forest-900">Pilgrimage and mountain trips</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">Check official yatra registration, seasonal opening information and realistic driving days before confirming Char Dham or Kedarnath travel.</p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Link href="/uttarakhand/char-dham-yatra/" className="font-semibold text-forest-800 underline underline-offset-4">Char Dham planning</Link>
                <Link href="/uttarakhand/kedarnath-yatra-package/" className="font-semibold text-forest-800 underline underline-offset-4">Kedarnath planning</Link>
              </div>
            </div>
          </div>
          <div className="mt-6 rounded-xl bg-forest-50 p-5">
            <h3 className="font-semibold text-forest-900">What happens after you enquire?</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">We check the travel dates and partner availability, then send a written quote with the itinerary, hotel category, vehicle, inclusions, exclusions and quote validity. An enquiry is not a confirmed booking; confirmation follows your acceptance and the agreed advance.</p>
            <Link href="/customise-my-trip/" className="mt-3 inline-flex font-semibold text-forest-800 underline underline-offset-4">Plan a custom Uttarakhand trip</Link>
          </div>
        </section>

        <p className="mt-10 max-w-3xl text-sm text-slate-500">
          Prices are quoted after we confirm dates, hotel category and vehicle. Each quote states the price basis (per person, per
          couple or per vehicle), inclusions, exclusions and validity.
        </p>
      </section>
    </>
  );
}
