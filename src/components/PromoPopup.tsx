"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { activeCampaign, popupCampaigns, withUtm, type PopupCampaign } from "@/config/popups";
import { track } from "@/lib/analytics";
import { rememberUtm } from "@/lib/utm";

const DELAY_MS = 5000;
const seenKey = (c: PopupCampaign) => `ecosoul_popup_seen_${c.utm.campaign}`;

const SERVICES = [
  { key: "taxi", label: "Book a Taxi", note: "One-way · round trip", href: "/uttarakhand/taxi-booking/", icon: "🚕" },
  { key: "tour_packages", label: "Tour Packages", note: "Kumaon · Garhwal", href: "/uttarakhand/tour-packages/", icon: "🏔️" },
  { key: "char_dham", label: "Char Dham Yatra", note: "Kedarnath · Badrinath", href: "/uttarakhand/char-dham-yatra/", icon: "🛕" },
  { key: "hotels", label: "Hotels & Homestays", note: "Stays across Uttarakhand", href: "/hotel-booking/", icon: "🏡" },
  { key: "driver", label: "Book a Driver", note: "Drive your own car", href: "/uttarakhand/driver-booking/", icon: "🧑‍✈️" },
  { key: "transfers", label: "Airport / Rail Transfers", note: "Dehradun · Kathgodam", href: "/uttarakhand/airport-transfers/", icon: "✈️" },
];

/**
 * Scheduled promo popup (dates in config/popups.ts). Shown once per browser session,
 * a few seconds after a visitor lands; switches itself off when its campaign ends.
 * Every link carries UTM tags so enquiries from it are attributed to the popup.
 */
export function PromoPopup() {
  const pathname = usePathname();
  const [campaign, setCampaign] = useState<PopupCampaign | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const preview = new URLSearchParams(window.location.search).get("popup_preview");
    const c = preview ? popupCampaigns.find((p) => p.id === preview) : activeCampaign();
    if (!c) return;
    if (!preview) {
      if (c.skip.some((re) => re.test(pathname))) return;
      try {
        if (sessionStorage.getItem(seenKey(c))) return;
      } catch {
        // Storage blocked: still show it, just can't remember the dismissal
      }
    }
    const t = window.setTimeout(() => setCampaign(c), preview ? 300 : DELAY_MS);
    return () => window.clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    const d = dialog.current;
    if (campaign && d && !d.open) d.showModal();
  }, [campaign]);

  if (!campaign) return null;
  const c = campaign;

  function close(action: string, content?: string) {
    try {
      sessionStorage.setItem(seenKey(c), "1");
    } catch {}
    dialog.current?.close();
    setCampaign(null);
    track("promo_popup", { popup: c.id, action, ...(content ? { content } : {}) });
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        close("dismiss");
      }}
      onClick={(e) => {
        // Click on the backdrop (outside the card) closes it
        if (e.target === e.currentTarget) close("dismiss");
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-3xl border border-white/40 bg-white/60 p-0 shadow-2xl backdrop-blur-xl backdrop:bg-forest-900/25 backdrop:backdrop-blur-[2px]"
    >
      <div className={`relative ${c.id === "taxi" ? "h-40 sm:h-48" : "h-28 sm:h-32"}`}>
        <Image
          src={c.id === "taxi" ? "/images/hero/hill-road-taxi.webp" : "/images/hero/uttarakhand-green-hills.webp"}
          alt={c.id === "taxi" ? "Taxi on a winding Uttarakhand hill road" : "Green hills of Uttarakhand"}
          fill
          sizes="(max-width: 480px) 100vw, 448px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-900/20 to-transparent" />
        <span className="absolute bottom-3 left-4 rounded-full bg-accent px-3 py-1 text-xs font-bold tracking-wide text-forest-900 uppercase">
          {c.id === "taxi" ? "Hill-route drivers" : "Plan your Uttarakhand trip"}
        </span>
        <button
          type="button"
          onClick={() => close("dismiss")}
          className="absolute top-3 right-3 rounded-full bg-white/90 p-2 text-slate-700 shadow hover:bg-white"
          aria-label="Close"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {c.id === "taxi" ? (
        <div className="p-5 sm:p-6">
          <h2 id={titleId} className="text-xl font-bold text-forest-900 sm:text-2xl">
            Need a taxi in Uttarakhand?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            One-way drops, round trips and outstation cabs across Kumaon &amp; Garhwal — sedans, SUVs and tempo
            travellers with experienced hill drivers and itemised quotes.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-forest-800">
            <li className="rounded-full bg-white/70 px-3 py-1">Sedan · SUV · Tempo</li>
            <li className="rounded-full bg-white/70 px-3 py-1">Itemised quotes</li>
            <li className="rounded-full bg-white/70 px-3 py-1">One-way &amp; round trip</li>
          </ul>
          <div className="mt-5 grid gap-2">
            <PopupLink campaign={c} to="/uttarakhand/taxi-booking/" content="book_taxi" onClose={close} className="btn-primary w-full justify-center text-center">
              Book a Taxi Now →
            </PopupLink>
            <LaterButton onClick={() => close("later")} />
          </div>
        </div>
      ) : (
        <div className="p-5 sm:p-6">
          <h2 id={titleId} className="text-xl font-bold text-forest-900 sm:text-2xl">
            Everything for your Uttarakhand trip
          </h2>
          <p className="mt-1 text-sm text-slate-700">Pick a service to get a quote from our team.</p>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {SERVICES.map((s) => (
              <li key={s.key}>
                <PopupLink
                  campaign={c}
                  to={s.href}
                  content={s.key}
                  onClose={close}
                  className="flex h-full items-start gap-2 rounded-2xl bg-white/70 p-3 ring-1 ring-forest-900/5 transition hover:-translate-y-0.5 hover:bg-white hover:shadow"
                >
                  <span className="text-xl leading-none" aria-hidden="true">{s.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-sm leading-tight font-semibold text-forest-900">{s.label}</span>
                    <span className="mt-0.5 block text-xs text-slate-600">{s.note}</span>
                  </span>
                </PopupLink>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-2">
            <PopupLink campaign={c} to="/customise-my-trip/" content="customise_trip" onClose={close} className="btn-primary w-full justify-center text-center">
              Customise My Trip →
            </PopupLink>
            <LaterButton onClick={() => close("later")} />
          </div>
        </div>
      )}
    </dialog>
  );
}

// A popup link tagged with the campaign's UTM; also records the tags for the enquiry form
function PopupLink({
  campaign,
  to,
  content,
  onClose,
  className,
  children,
}: {
  campaign: PopupCampaign;
  to: string;
  content: string;
  onClose: (action: string, content?: string) => void;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={withUtm(to, campaign, content)}
      onClick={() => {
        rememberUtm({ ...campaign.utm, content, landing: to });
        onClose("cta_click", content);
      }}
      className={className}
    >
      {children}
    </Link>
  );
}

function LaterButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="rounded-full px-4 py-2 text-sm font-medium text-slate-500 hover:text-forest-700">
      Maybe later
    </button>
  );
}
