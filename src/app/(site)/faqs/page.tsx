import { FaqList } from "@/components/FaqList";
import { PageHero } from "@/components/PageHero";
import { faqGroups } from "@/config/faqs";
import { jsonLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "FAQs — Bookings, Payments, Weather & Permits",
  description:
    "Answers to common questions about booking Uttarakhand trips and taxis: confirmation, payments, cancellations, weather, permits and accessibility.",
  path: "/faqs/",
});

const groups = faqGroups;

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: groups.flatMap((g) => g.faqs).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function FaqsPage() {
  return (
    <>
      <PageHero
        title="Frequently Asked Questions"
        intro="Straight answers about how booking with us works."
        crumbs={[{ label: "FAQs", href: "/faqs/" }]}
        scene="meadow"
      />
      <div className="container-page max-w-3xl space-y-10 py-12">
        {groups.map((g) => (
          <section key={g.title}>
            <h2 className="mb-4 text-xl font-semibold text-forest-900">{g.title}</h2>
            <FaqList faqs={g.faqs} withSchema={false} />
          </section>
        ))}
        {/* One FAQPage schema for the whole page */}
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqSchema)} />
      </div>
    </>
  );
}
