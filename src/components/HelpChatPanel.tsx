"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { faqGroups } from "@/config/faqs";
import { site, whatsappLink } from "@/config/site";
import { track } from "@/lib/analytics";
import { matchQuestion, shortName, type HelpKnowledge, type HelpRoute } from "@/lib/help-match";
import { WhatsAppIcon } from "./ContactButtons";
import { Honeypot, useEnquirySubmit } from "./forms/shared";
import { useSiteSettings } from "./SiteSettingsProvider";

// Website help chat: a guided bot that answers from the site's own data (routes, fares, guides, packages, FAQs).
// When the answer doesn't help, the visitor leaves a name and number (saved as a lead in Admin → Leads, with
// the usual notifications) and continues on the business WhatsApp with the conversation summary prefilled.

type LinkOut = { href: string; label: string };
type Msg = { id: number; from: "bot" | "user"; text: string; links?: LinkOut[] };
type Option = { label: string; run: () => void };
type Route = HelpRoute;

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
/** "Best Time to Visit Uttarakhand — Month by Month" → "Best Time to Visit Uttarakhand" */
const shortTitle = (title: string) => title.split(" — ")[0];

export function HelpChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSiteSettings();
  const [know, setKnow] = useState<HelpKnowledge | null>(null);
  // Menus wait for the answers to load, so a quick tap never gets "can't load" (a failed load still shows them)
  const [loaded, setLoaded] = useState(false);
  const GREETING = "Namaste! 🙏 I'm EcoSoul's help assistant. What can I help you with?";
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, from: "bot", text: GREETING }]);
  // null = the main menu
  const [opts, setOpts] = useState<Option[] | null>(null);
  const [stage, setStage] = useState<"chat" | "handoff" | "sent">("chat");
  const [topic, setTopic] = useState("General");
  const [context, setContext] = useState("");
  const [input, setInput] = useState("");
  /** The last thing the visitor typed (button taps are not questions). */
  const [question, setQuestion] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", consent: false, website: "" });
  const nextId = useRef(1);
  const scroller = useRef<HTMLDivElement>(null);
  const { errors, setErrors, status, formError, ref, submit } = useEnquirySubmit();

  const say = useCallback((from: Msg["from"], text: string, links?: LinkOut[]) => {
    setMsgs((m) => [...m, { id: nextId.current++, from, text, links }]);
  }, []);

  // ---------- Conversation steps ----------

  function mainMenu() {
    setOpts(null);
  }

  function mainOptions(): Option[] {
    return [
      { label: "🚕 Route & taxi fare", run: () => (say("user", "Route & taxi fare"), setTopic("Route & taxi fare"), askFrom()) },
      { label: "🏔️ Trips & tour packages", run: () => (say("user", "Trips & tour packages"), setTopic("Trips & tour packages"), travelMenu()) },
      { label: "💳 Booking, payment & cancellation", run: () => (say("user", "Booking, payment & cancellation"), setTopic("Booking & payment"), bookingMenu()) },
      { label: "💬 Something else", run: () => (say("user", "Something else"), setTopic("Other"), askFree()) },
      { label: "👤 Talk to our team", run: () => (say("user", "Talk to our team"), handoff()) },
    ];
  }

  function feedback(extra: Option[] = []) {
    setOpts([
      ...extra,
      { label: "👍 Yes, that helps", run: () => (say("user", "Yes, that helps"), say("bot", "Glad it helped! Anything else I can help with?"), mainMenu()) },
      { label: "👎 No, talk to a person", run: () => (say("user", "No, I need to talk to a person"), handoff()) },
      { label: "↩ Main menu", run: () => (say("bot", "Sure — what would you like to know?"), mainMenu()) },
    ]);
  }

  function placeName(id: string) {
    return shortName(know?.places.find((p) => p.id === id)?.name ?? id);
  }

  function routesFrom(id: string) {
    return (know?.routes ?? [])
      .filter((r) => r.a === id || r.b === id)
      .map((r) => ({ r, other: r.a === id ? r.b : r.a }))
      .sort((x, y) => x.r.km - y.r.km);
  }

  function askFrom() {
    if (!know) return noData();
    say("bot", "Where will your trip start? Pick one below, or type something like “Delhi to Nainital”.");
    const starts = know.places.filter((p) => p.kind !== "destination").slice(0, 10);
    setOpts(starts.map((p) => ({ label: shortName(p.name), run: () => (say("user", shortName(p.name)), askTo(p.id)) })));
  }

  function askTo(from: string): void {
    const list = routesFrom(from).slice(0, 12);
    if (!list.length) return answerFree(placeName(from));
    say("bot", `Where do you want to go from ${placeName(from)}?`);
    setOpts(list.map(({ r, other }) => ({ label: placeName(other), run: () => (say("user", placeName(other)), answerRoute(r, from)) })));
  }

  function askFromFor(to: string) {
    const list = routesFrom(to).slice(0, 10);
    say("bot", `Where will you start from for ${placeName(to)}?`);
    setOpts(list.map(({ r, other }) => ({ label: placeName(other), run: () => (say("user", placeName(other)), answerRoute(r, other)) })));
  }

  function answerRoute(r: Route, from: string) {
    const to = r.a === from ? r.b : r.a;
    const label = `${placeName(from)} → ${placeName(to)}`;
    setTopic("Route & taxi fare");
    setContext(`Route: ${label}`);
    const fare =
      r.fromFare != null
        ? ` One-way fares start at about ${rupees(r.fromFare)}${r.vehicle ? ` (${r.vehicle})` : ""}; SUVs, tempo travellers and round trips cost more.`
        : " The fare depends on the car and your dates — our team sends a written quote with no hidden charges.";
    say("bot", `${label}: about ${r.km} km, ${r.time} by road.${fare}`, [
      r.path ? { href: r.path, label: "See all cars & fares" } : { href: "/uttarakhand/taxi-booking/", label: "Taxi booking page" },
    ]);
    feedback([{ label: "✅ Book this taxi", run: () => (say("user", `I want to book ${label}`), handoff()) }]);
    track("help_chat", { action: "route_answer" });
  }

  function travelMenu() {
    if (!know) return noData();
    say("bot", "What would you like to know?");
    setOpts([
      { label: "📦 Tour packages & prices", run: () => (say("user", "Tour packages & prices"), answerPackages()) },
      ...know.guides.map((g) => ({
        label: shortTitle(g.title),
        run: () => {
          say("user", shortTitle(g.title));
          setContext(shortTitle(g.title));
          say("bot", g.quickAnswer, [{ href: g.path, label: "Read the full guide" }]);
          feedback();
        },
      })),
      { label: "🧭 How to reach Uttarakhand", run: () => (say("user", "How to reach Uttarakhand"), say("bot", "Most travellers come by road from Delhi NCR, by train to Kathgodam, Haridwar or Dehradun, or fly to Dehradun (Jolly Grant) or Pantnagar. We pick up from all of these.", [{ href: "/how-to-reach-uttarakhand/", label: "How to reach — full guide" }]), feedback()) },
    ]);
  }

  function answerPackages() {
    if (!know?.packages.length) {
      say("bot", "We plan every trip to your dates and budget. Tell us where you want to go and we send a day-wise plan with an itemised quote.", [{ href: "/customise-my-trip/", label: "Plan my trip" }]);
      return feedback();
    }
    const lines = know.packages.slice(0, 6).map((p) => `• ${p.title} — ${p.duration}${p.startingPrice != null ? `, from ${rupees(p.startingPrice)}` : ""}`);
    say("bot", `Our popular packages:\n${lines.join("\n")}\n\nEvery package can be changed to suit you.`, [
      { href: "/uttarakhand/tour-packages/", label: "All tour packages" },
      { href: "/customise-my-trip/", label: "Customise my trip" },
    ]);
    setContext("Tour packages");
    feedback();
  }

  function bookingMenu() {
    say("bot", "Choose a question:");
    const faqs = faqGroups.flatMap((g) => g.faqs);
    setOpts(
      faqs.map((f) => ({
        label: f.q,
        run: () => {
          say("user", f.q);
          setContext(f.q);
          say("bot", f.a, [{ href: "/faqs/", label: "All FAQs" }]);
          feedback();
        },
      })),
    );
  }

  function askFree() {
    say("bot", "Type your question in your own words — for example “Delhi to Nainital taxi fare” or “Kedarnath helicopter”.");
    setOpts([{ label: "👤 Talk to our team instead", run: () => (say("user", "Talk to our team"), handoff()) }]);
  }

  function noData() {
    say("bot", "I can't load my answers right now. Our team can help you directly on WhatsApp.");
    handoffOptions();
  }

  /** Free-text question: a route between two named places, else the closest FAQ / guide answer. */
  function answerFree(text: string): void {
    setContext(text.slice(0, 200));
    if (/^\s*(hi+|hello|hey|namaste|namaskar|hii+)\b[\s!.]*$/i.test(text)) {
      say("bot", "Namaste! 🙏 Choose a topic below, or type your question.");
      return mainMenu();
    }
    if (!know) return noData();
    const m = matchQuestion(know, text);
    if (m.type === "route") return answerRoute(m.route, m.from);
    if (m.type === "pickTo") return askTo(m.from);
    if (m.type === "pickFrom") return askFromFor(m.to);
    if (m.type === "answer") {
      say("bot", m.text, [{ href: m.href, label: "Read more" }]);
      track("help_chat", { action: "free_answer" });
      return feedback();
    }
    say("bot", "Sorry, I don't have a ready answer for that. Our travel team can help you personally on WhatsApp.");
    track("help_chat", { action: "no_answer" });
    handoffOptions();
  }

  function handoffOptions() {
    setOpts([
      { label: "👤 Connect me to the team", run: () => (say("user", "Connect me to the team"), handoff()) },
      { label: "↩ Main menu", run: () => (say("bot", "Sure — what would you like to know?"), mainMenu()) },
    ]);
  }

  function handoff() {
    say("bot", `I'll connect you with our team. Share your name and WhatsApp number — they usually reply within ${site.replyTime}.`);
    setOpts([]);
    setStage("handoff");
    track("help_chat", { action: "handoff" });
  }

  function restart() {
    setMsgs([{ id: nextId.current++, from: "bot", text: GREETING }]);
    setStage("chat");
    setTopic("General");
    setContext("");
    setQuestion("");
    setErrors({});
    mainMenu();
  }

  // ---------- Hand-off to the team ----------

  function transcript() {
    const lines = msgs.map((m) => `${m.from === "user" ? "Customer" : "Bot"}: ${m.text.replace(/\n+/g, " ")}`);
    const head = `Help chat — ${topic}${context ? ` · ${context}` : ""}`;
    let body = lines.join("\n");
    if (head.length + body.length > 1900) body = `…\n${body.slice(-(1900 - head.length))}`;
    return `${head}\n${body}`;
  }

  function waText(refId?: string) {
    const lastQuestion = question;
    return [
      `Hi ${site.shortName}, I need help${refId ? ` (Ref ${refId})` : ""}.`,
      `Topic: ${topic}`,
      context && `About: ${context}`,
      lastQuestion && lastQuestion !== context && `My question: ${lastQuestion}`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  async function sendLead(ev: React.FormEvent) {
    ev.preventDefault();
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name";
    if (!/^\+?[0-9\s-]{10,16}$/.test(form.phone.trim())) e.phone = "Please enter a valid WhatsApp number";
    if (!form.consent) e.consent = "Please accept so our team can contact you";
    setErrors(e);
    if (Object.keys(e).length) return;
    const res = await submit({ kind: "CONTACT", ...form, message: transcript() }, { enquiry_type: "help_chat" });
    if (res.ok) setStage("sent");
  }

  // ---------- Effects ----------

  useEffect(() => {
    let alive = true;
    fetch("/api/help/", { signal: AbortSignal.timeout(15000) })
      .then((r) => (r.ok ? r.json() : null))
      .then((k: HelpKnowledge | null) => {
        if (alive) setKnow(k);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, opts, stage]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  function onSend(ev: React.FormEvent) {
    ev.preventDefault();
    const text = input.trim();
    if (!text) return;
    setInput("");
    say("user", text);
    setQuestion(text);
    if (stage !== "chat") setStage("chat");
    answerFree(text);
  }

  const menu = loaded ? (opts ?? mainOptions()) : [];
  const waHref = whatsappLink(s.whatsapp, waText(ref || undefined));

  return (
    <section
      id="help-chat"
      role="dialog"
      aria-label="EcoSoul help chat"
      className={`${open ? "flex" : "hidden"} fixed inset-x-2 top-16 bottom-36 z-40 flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10 sm:inset-auto sm:right-5 sm:bottom-20 sm:h-[min(600px,calc(100vh-7rem))] sm:w-[380px]`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 bg-forest-700 px-4 py-3 text-white">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 font-bold" aria-hidden="true">ES</div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold leading-tight">EcoSoul Help</p>
          <p className="text-xs text-forest-100">Instant answers · our team on WhatsApp</p>
        </div>
        <button type="button" onClick={restart} className="rounded-lg bg-white/15 p-2 hover:bg-white/25" aria-label="Start over" title="Start over">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />
          </svg>
        </button>
        <button type="button" onClick={onClose} className="rounded-lg bg-white/15 p-2 hover:bg-white/25" aria-label="Close help chat">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      {/* Conversation */}
      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto bg-slate-50 px-3 py-4" aria-live="polite">
        {msgs.map((m) => (
          <div key={m.id} className={m.from === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                m.from === "user"
                  ? "max-w-[85%] rounded-2xl rounded-br-sm bg-forest-700 px-4 py-2 text-sm text-white"
                  : "max-w-[90%] rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-sm whitespace-pre-line text-slate-800 shadow-sm ring-1 ring-slate-200"
              }
            >
              {m.text}
              {m.links && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.links.map((l) => (
                    <Link key={l.href} href={l.href} className="font-semibold text-forest-700 underline underline-offset-2">
                      {l.label} →
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {!loaded && (
          <div className="flex gap-1 px-2 py-1" role="status" aria-label="Loading">
            {[0, 150, 300].map((d) => (
              <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
            ))}
          </div>
        )}

        {stage === "chat" && menu.length > 0 && (
          <div className="flex flex-col items-start gap-2 pt-1">
            {menu.map((o) => (
              <button
                key={o.label}
                type="button"
                onClick={o.run}
                className="rounded-full border border-forest-600 bg-white px-4 py-1.5 text-left text-sm text-forest-800 transition-colors hover:bg-forest-50"
              >
                {o.label}
              </button>
            ))}
          </div>
        )}

        {stage === "handoff" && (
          <form onSubmit={sendLead} noValidate className="relative space-y-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
            <Honeypot value={form.website} onChange={(x) => setForm((f) => ({ ...f, website: x }))} />
            <div>
              <label htmlFor="hc-name" className="text-sm font-medium text-slate-700">Your name</label>
              <input
                id="hc-name"
                autoComplete="name"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                aria-invalid={errors.name ? true : undefined}
              />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="hc-phone" className="text-sm font-medium text-slate-700">WhatsApp number</label>
              <input
                id="hc-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                aria-invalid={errors.phone ? true : undefined}
              />
              {errors.phone && <p className="field-error">{errors.phone}</p>}
            </div>
            <label className="flex items-start gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 accent-forest-700"
                checked={form.consent}
                onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
              />
              <span>
                EcoSoul may contact me about this request, as described in the{" "}
                <Link href="/privacy-policy/" target="_blank" className="font-medium text-forest-700 underline">Privacy Policy</Link>.
              </span>
            </label>
            {errors.consent && <p className="field-error">{errors.consent}</p>}
            {formError && <p className="text-sm text-red-700" role="alert">{formError}</p>}
            <button type="submit" className="btn-primary w-full" disabled={status === "submitting"}>
              {status === "submitting" ? "Sending…" : "Send to EcoSoul team"}
            </button>
            <a
              href={whatsappLink(s.whatsapp, waText())}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("click_whatsapp", { placement: "help_chat_direct" })}
              className="block text-center text-xs font-medium text-forest-700 underline"
            >
              Skip — just open WhatsApp
            </a>
          </form>
        )}

        {stage === "sent" && (
          <div className="space-y-3 rounded-2xl bg-white p-4 text-sm text-slate-800 shadow-sm ring-1 ring-slate-200" role="status">
            <p>
              Thank you, {form.name.trim().split(" ")[0]}! Your request <strong className="font-mono">{ref}</strong> has reached our team.
              Tap below to continue on WhatsApp — your question is already typed in.
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("click_whatsapp", { placement: "help_chat" })}
              className="flex items-center justify-center gap-2 rounded-full bg-[#1fa855] px-4 py-2.5 font-semibold text-white hover:bg-[#178f47]"
            >
              <WhatsAppIcon className="h-5 w-5" /> Continue on WhatsApp
            </a>
            <button type="button" onClick={restart} className="w-full text-center text-xs font-medium text-forest-700 underline">
              Ask something else
            </button>
          </div>
        )}
      </div>

      {/* Free-text input */}
      <form onSubmit={onSend} className="flex gap-2 border-t border-slate-200 bg-white p-3">
        <label htmlFor="hc-input" className="sr-only">Type your question</label>
        <input
          id="hc-input"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
          placeholder="Type your question…"
          value={input}
          maxLength={300}
          onChange={(e) => setInput(e.target.value)}
          autoComplete="off"
        />
        <button type="submit" className="btn-secondary px-4" disabled={!loaded || !input.trim()}>
          Send
        </button>
      </form>
    </section>
  );
}
