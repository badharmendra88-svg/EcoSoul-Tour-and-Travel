"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { track } from "@/lib/analytics";

// Help chat launcher. The chat itself (bot logic + its data) is loaded only when a visitor opens it,
// so it adds almost nothing to page weight or Core Web Vitals.
const HelpChatPanel = dynamic(() => import("./HelpChatPanel").then((m) => m.HelpChatPanel), { ssr: false });

export function HelpChat() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  function toggle() {
    if (!open) track("help_chat", { action: "open" });
    setLoaded(true);
    setOpen((o) => !o);
  }

  return (
    <>
      {loaded && <HelpChatPanel open={open} onClose={() => setOpen(false)} />}
      <button
        type="button"
        onClick={toggle}
        aria-label={open ? "Close EcoSoul help chat" : "Open EcoSoul help chat"}
        aria-expanded={open}
        aria-controls="help-chat"
        className="fixed right-4 bottom-20 z-30 flex items-center gap-2 rounded-full bg-forest-700 py-3 pr-5 pl-4 font-semibold text-white shadow-xl shadow-black/25 transition-transform hover:-translate-y-0.5 sm:right-5 sm:bottom-5"
      >
        {open ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
            <path d="M12 3C6.5 3 2 6.9 2 11.7c0 2.4 1.1 4.6 3 6.2L4.3 21.5a.6.6 0 0 0 .9.6l4-2.2c.9.2 1.8.3 2.8.3 5.5 0 10-3.9 10-8.7S17.5 3 12 3Zm-4 10a1.3 1.3 0 1 1 0-2.6A1.3 1.3 0 0 1 8 13Zm4 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4 0a1.3 1.3 0 1 1 0-2.6A1.3 1.3 0 0 1 16 13Z" />
          </svg>
        )}
        <span className="text-sm">{open ? "Close" : "Need help?"}</span>
      </button>
    </>
  );
}
