"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

const destinations = [
  { label: "Nainital", href: "/destinations/nainital/" },
  { label: "Bhimtal", href: "/destinations/bhimtal/" },
  { label: "Mussoorie", href: "/destinations/mussoorie/" },
  { label: "Rishikesh", href: "/destinations/rishikesh/" },
  { label: "Haridwar", href: "/destinations/haridwar/" },
  { label: "Jim Corbett", href: "/destinations/jim-corbett/" },
  { label: "Char Dham Yatra", href: "/uttarakhand/char-dham-yatra/" },
  { label: "Taxi booking", href: "/uttarakhand/taxi-booking/" },
  { label: "Tour packages", href: "/packages/" },
  { label: "Travel guides", href: "/travel-guides/" },
  { label: "Contact EcoSoul", href: "/contact/" },
];

export function SearchPanel() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? destinations.filter((item) => item.label.toLowerCase().includes(q)) : destinations.slice(0, 5);
  }, [query]);

  return (
    <div className="relative">
      <button type="button" aria-expanded={open} aria-controls="site-search-panel"
        aria-label={open ? "Close site search" : "Open site search"}
        onClick={() => { setOpen((v) => !v); setQuery(""); }}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-forest-800 transition hover:bg-forest-50 active:scale-95">
        {open ? <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 6 12 12M18 6 6 18"/></svg> :
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>}
      </button>
      {open && <div id="site-search-panel" role="dialog" aria-label="Search EcoSoul" className="search-panel absolute right-0 top-12 z-50 w-[min( calc(100vw - 2rem), 22rem)] rounded-2xl border border-forest-100 bg-white p-4 shadow-2xl">
        <label htmlFor="site-search-input" className="mb-2 block text-sm font-semibold text-forest-900">Where would you like to go?</label>
        <input id="site-search-input" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search destinations, taxis, guides…" className="input" />
        <p className="mb-2 mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">{query ? "Matching pages" : "Popular pages"}</p>
        <ul className="max-h-64 overflow-y-auto">
          {results.map((item) => <li key={item.href}><Link href={item.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm text-slate-700 transition hover:bg-forest-50 hover:text-forest-800">{item.label}</Link></li>)}
        </ul>
        {results.length === 0 && <p className="px-3 py-3 text-sm text-slate-500">No matching page. Try a destination name or open our travel guides.</p>}
      </div>}
    </div>
  );
}
