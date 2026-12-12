import { NextResponse } from "next/server";
import { faqGroups } from "@/config/faqs";
import { guidePath, guides } from "@/config/guides";
import { estimatorPlaces, estimatorRoutes, mergedRoutes, placeSlug, routePages, routePath } from "@/config/journeys";
import { db } from "@/lib/db";
import { estimateFares } from "@/lib/fare-estimate";
import type { HelpKnowledge } from "@/lib/help-match";
import { getPublicEstimatorRates } from "@/lib/rates";

// Knowledge for the website help chat (components/HelpChatPanel.tsx), fetched when a visitor opens the chat.
// Built from the same data the pages use, so the bot never says something the site doesn't.

export async function GET() {
  const [rates, packages] = await Promise.all([
    getPublicEstimatorRates(),
    db.package.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, title: true, durationLabel: true, startingPrice: true },
      orderBy: { updatedAt: "desc" },
      take: 12,
    }),
  ]);

  const pageFor = (a: string, b: string) => {
    for (const slug of [`${placeSlug(a)}-to-${placeSlug(b)}`, `${placeSlug(b)}-to-${placeSlug(a)}`]) {
      const target = mergedRoutes[slug] ?? slug;
      const page = routePages.find((r) => r.slug === target);
      if (page) return routePath(page);
    }
    return null;
  };

  const routes = estimatorRoutes.map(({ a, b, km, time }) => {
    let fromFare: number | null = null;
    let vehicle: string | null = null;
    if (rates.showFares && rates.vehicles.length) {
      const fares = estimateFares(km, "ONE_WAY", 1, rates);
      const cheapest = fares.reduce((x, y) => (y.low < x.low ? y : x));
      fromFare = cheapest.low;
      vehicle = rates.vehicles.find((v) => v.id === cheapest.vehicleId)?.name ?? null;
    }
    return { a, b, km, time, fromFare, vehicle, path: pageFor(a, b) };
  });

  const body: HelpKnowledge = {
    places: estimatorPlaces.map((p) => ({ id: p.id, name: p.name, kind: p.kind })),
    routes,
    guides: guides.map((g) => ({ title: g.title, quickAnswer: g.quickAnswer, path: guidePath(g) })),
    packages: packages.map((p) => ({ title: p.title, path: `/packages/${p.slug}/`, duration: p.durationLabel, startingPrice: p.startingPrice })),
    faqs: [
      ...faqGroups.flatMap((g) => g.faqs.map((f) => ({ ...f, path: "/faqs/" }))),
      ...guides.flatMap((g) => g.faqs.map((f) => ({ ...f, path: guidePath(g) }))),
    ],
  };
  return NextResponse.json(body);
}
