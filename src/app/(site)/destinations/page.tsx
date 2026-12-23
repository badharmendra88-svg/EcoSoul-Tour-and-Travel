import Link from "next/link";
import { DestinationCard } from "@/components/Cards";
import { PageHero } from "@/components/PageHero";
import { getPublishedDestinations } from "@/lib/queries";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Uttarakhand Destinations — Kumaon & Garhwal Travel Guide",
  description:
    "Explore Uttarakhand destinations by region and travel style: lake towns, hill stations, pilgrimage centres, wildlife parks and offbeat Kumaon.",
  path: "/destinations/",
});

export default async function DestinationsPage({ searchParams }: { searchParams: Promise<{ region?: string; cluster?: string }> }) {
  const { region, cluster } = await searchParams;
  const all = await getPublishedDestinations();
  const regions = [...new Set(all.map((d) => d.region))];
  const clusters = [...new Set(all.map((d) => d.cluster))];
  const list = all.filter((d) => (!region || d.region === region) && (!cluster || d.cluster === cluster));

  const filterHref = (next: { region?: string; cluster?: string }) => {
    const p = new URLSearchParams();
    if (next.region) p.set("region", next.region);
    if (next.cluster) p.set("cluster", next.cluster);
    const q = p.toString();
    return `/destinations/${q ? `?${q}` : ""}`;
  };

  const pill = (active: boolean) =>
    `rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
      active ? "border-forest-700 bg-forest-700 text-white" : "border-slate-300 bg-white text-slate-700 hover:border-forest-500"
    }`;

  return (
    <>
      <PageHero
        title="Uttarakhand Destinations"
        intro="From Kumaon's lake towns to Garhwal's river valleys and high meadows — choose a place, see when to go and how to get there, then ask us to plan it."
        crumbs={[{ label: "Destinations", href: "/destinations/" }]}
        scene="mountain"
      />
      <section className="container-page py-10">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by region">
            <span className="mr-1 text-sm font-medium text-slate-600">Region:</span>
            <Link href={filterHref({ cluster })} className={pill(!region)}>All</Link>
            {regions.map((r) => (
              <Link key={r} href={filterHref({ region: r, cluster })} className={pill(region === r)}>{r}</Link>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
            <span className="mr-1 text-sm font-medium text-slate-600">Category:</span>
            <Link href={filterHref({ region })} className={pill(!cluster)}>All</Link>
            {clusters.map((c) => (
              <Link key={c} href={filterHref({ region, cluster: c })} className={pill(cluster === c)}>{c}</Link>
            ))}
          </div>
        </div>

        <p className="mt-6 text-sm text-slate-500" aria-live="polite">
          Showing {list.length} destination{list.length === 1 ? "" : "s"}
        </p>
        <h2 className="h2 mt-8">Explore Uttarakhand destinations</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">Compare destinations by region and travel style. Open a place guide for local highlights, suggested stays and nearby travel connections.</p>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {list.map((d) => (
            <DestinationCard key={d.id} d={d} layout="grid" />
          ))}
        </div>
        {list.length === 0 && (
          <p className="mt-8 text-slate-600">
            No destinations match this filter. <Link href="/destinations/" className="font-medium text-forest-700 underline">Show all</Link>
          </p>
        )}
      </section>

      <section className="container-page pb-12" aria-labelledby="destination-planning">
        <div className="mx-auto max-w-4xl rounded-2xl border border-forest-100 bg-forest-50/60 p-6 sm:p-8">
          <h2 id="destination-planning" className="h2">Plan a trip to Uttarakhand by region</h2>
          <p className="mt-3 leading-relaxed text-slate-700">
            Kumaon is known for its lakes, oak forests and Himalayan viewpoints. Start with Nainital, Bhimtal or Naukuchiatal for a relaxed lake holiday, or include Mukteshwar, Almora and Ranikhet for quieter mountain stays. In Garhwal, combine Rishikesh and Mussoorie for an easier short break, or plan a separate journey to Auli and the Char Dham circuit with suitable travel days and weather buffers.
          </p>
          <h3 className="mt-6 font-semibold text-forest-900">Popular places to start exploring</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">Open a destination guide to compare what to see, where to stay and how to connect nearby towns.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              ["Nainital", "/destinations/nainital/"],
              ["Bhimtal", "/destinations/bhimtal/"],
              ["Naukuchiatal tour package", "/uttarakhand/naukuchiatal-tour-package/"],
              ["Mukteshwar", "/destinations/mukteshwar/"],
              ["Ranikhet", "/destinations/ranikhet/"],
              ["Almora", "/destinations/almora/"],
              ["Rishikesh", "/destinations/rishikesh/"],
              ["Mussoorie", "/destinations/mussoorie/"],
            ].map(([label, href]) => (
              <Link key={href} href={href} className="rounded-full border border-forest-200 bg-white px-3 py-1.5 text-sm font-medium text-forest-800 hover:border-forest-500">{label}</Link>
            ))}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-semibold text-forest-900">Explore Kumaon</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">Choose a lake stay, forest retreat or mountain-view base, then check driving times between towns before deciding how many nights to spend in each place.</p>
              <Link href="/uttarakhand/kumaon-tour-packages/" className="mt-2 inline-flex font-semibold text-forest-800 underline underline-offset-4">Explore Kumaon tour packages</Link>
            </div>
            <div>
              <h3 className="font-semibold text-forest-900">Explore Garhwal</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">Plan around the valley, altitude and season. Pilgrimage routes need more time and flexibility than a short Rishikesh or Mussoorie break.</p>
              <Link href="/uttarakhand/tour-packages/" className="mt-2 inline-flex font-semibold text-forest-800 underline underline-offset-4">Browse Uttarakhand tour packages</Link>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/hotel-booking/" className="btn-secondary">Find hotels and homestays</Link>
            <Link href="/uttarakhand/taxi-booking/" className="btn-outline">Request a taxi quote</Link>
          </div>
        </div>
      </section>
    </>
  );
}
