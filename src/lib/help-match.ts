
// Matching for the help chat's free-text box (components/HelpChatPanel.tsx). Pure functions, no React,
// so the behaviour can be checked from a script.

/** What GET /api/help returns: built on the server from the same data the pages use. */
export type HelpKnowledge = {
  places: { id: string; name: string; kind: string }[];
  routes: { a: string; b: string; km: number; time: string; fromFare: number | null; vehicle: string | null; path: string | null }[];
  guides: { title: string; quickAnswer: string; path: string }[];
  packages: { title: string; path: string; duration: string; startingPrice: number | null }[];
  faqs: { q: string; a: string; path: string }[];
};

export type HelpRoute = HelpKnowledge["routes"][number];

export type HelpMatch =
  | { type: "route"; route: HelpRoute; from: string }
  | { type: "pickTo"; from: string }
  | { type: "pickFrom"; to: string }
  | { type: "answer"; text: string; href: string }
  | { type: "none" };

/** "Sonprayag (Kedarnath route)" → "Sonprayag", "Delhi / NCR" → "Delhi". */
export const shortName = (name: string) => name.replace(/ \(.*\)$/, "").replace(" / NCR", "");

// Extra ways people write place names (other towns nearby, common misspellings)
const ALIASES: Record<string, string[]> = {
  jollygrant: ["dehradun airport", "jolly grant", "jollygrant"],
  pantnagar: ["pantnagar"],
  corbett: ["jim corbett", "corbett", "ramnagar"],
  delhi: ["delhi", "noida", "gurgaon", "gurugram", "ghaziabad", "faridabad", "ncr"],
  nainital: ["nainital", "naintal"],
  auli: ["auli", "joshimath"],
  // Road trips to the Char Dham end at these towns
  sonprayag: ["kedarnath", "kedar", "gaurikund", "sonprayag"],
  barkot: ["yamunotri", "barkot"],
  uttarkashi: ["gangotri", "uttarkashi"],
};

// Hinglish and everyday words mapped to the words our answers use
const SYNONYMS: Record<string, string> = {
  kitna: "cost", kitne: "cost", kiraya: "fare", paisa: "cost", paise: "cost", price: "cost", budget: "cost", expensive: "cost",
  rate: "fare", charge: "fare", charges: "fare",
  mausam: "weather", barish: "monsoon", baarish: "monsoon", rain: "monsoon", rains: "monsoon", snowfall: "snow", baraf: "snow",
  cancel: "cancellation", cancelled: "cancellation", refund: "cancellation",
  payment: "pay", upi: "pay", advance: "pay", booking: "book", heli: "helicopter",
  permit: "registration", permits: "registration", register: "registration",
  kab: "when", month: "when", season: "when", pack: "packing", kapde: "packing",
};
const STOP = new Set([
  "the", "and", "for", "you", "your", "are", "can", "what", "how", "with", "from", "this", "that", "have", "does", "will",
  "kya", "hai", "hain", "mujhe", "please", "want", "need", "about", "there", "trip", "uttarakhand", "tell", "know",
]);
/** Below this the bot says it has no ready answer and offers the team (about one key-word match on a fairly rare word). */
const MIN_SCORE = 4;
const ROUTE_WORDS = new Set(["fare", "taxi", "cab", "car", "cost", "distance", "drive", "reach", "km"]);

/** Content words of a text, normalised (lower case, plural "s" dropped, synonyms applied). */
export function tokens(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP.has(w))
    .map((w) => SYNONYMS[w] ?? w.replace(/(?<!s)s$/, ""));
}

/** Places named in the text, in the order they appear. Where two names start at the same spot
 * ("dehradun airport" and "dehradun"), the longer one wins. */
export function placesIn(text: string, places: HelpKnowledge["places"]) {
  const lower = ` ${text.toLowerCase().replace(/[^a-z0-9\s]/g, " ")} `;
  const found: { id: string; at: number; len: number }[] = [];
  for (const p of places) {
    const names = [...(ALIASES[p.id] ?? []), shortName(p.name).toLowerCase(), p.id];
    let hit: { at: number; len: number } | null = null;
    for (const n of names) {
      const at = lower.indexOf(` ${n}`);
      if (at >= 0 && (!hit || at < hit.at || (at === hit.at && n.length > hit.len))) hit = { at, len: n.length };
    }
    if (hit) found.push({ id: p.id, ...hit });
  }
  found.sort((x, y) => x.at - y.at || y.len - x.len);
  return found.filter((f, i) => i === 0 || f.at !== found[i - 1].at);
}

export function routeBetween(know: HelpKnowledge, a: string, b: string) {
  return know.routes.find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
}

/** Best reply to a typed question: a route between two named places, else the closest FAQ or guide answer. */
export function matchQuestion(know: HelpKnowledge, text: string): HelpMatch {
  const found = placesIn(text, know.places);
  for (let i = 0; i < found.length; i++)
    for (let j = i + 1; j < found.length; j++) {
      const route = routeBetween(know, found[i].id, found[j].id);
      if (route) return { type: "route", route, from: found[i].id };
    }

  const words = tokens(text);
  if (found.length >= 1 && words.some((w) => ROUTE_WORDS.has(w))) {
    const place = know.places.find((p) => p.id === found[0].id)!;
    if (know.routes.some((r) => r.a === place.id || r.b === place.id))
      return place.kind === "destination" ? { type: "pickFrom", to: place.id } : { type: "pickTo", from: place.id };
  }

  if (words.some((w) => ["hotel", "homestay", "stay", "room", "resort"].includes(w)))
    return {
      type: "answer",
      text: "Yes — we book hotels, homestays and resorts across Uttarakhand, on their own or with your car and driver. Tell us the place, dates and number of rooms and we send options with prices.",
      href: "/hotel-booking/",
    };

  const candidates = [
    ...know.faqs.map((f) => ({ key: f.q, text: f.a, href: f.path })),
    ...know.guides.map((g) => ({ key: g.title, text: g.quickAnswer, href: g.path })),
  ];
  const docs = candidates.map((c) => ({ ...c, keyWords: new Set(tokens(c.key)), bodyWords: new Set(tokens(c.text)) }));
  // Rare words ("permit", "helicopter") say more about the question than common ones ("char", "dham")
  const weight = (w: string) => {
    const df = docs.filter((d) => d.keyWords.has(w) || d.bodyWords.has(w)).length;
    return df ? Math.log((docs.length + 1) / df) : 0;
  };
  const weights = new Map(words.map((w) => [w, weight(w)]));
  let best: { text: string; href: string; score: number; size: number } | null = null;
  for (const d of docs) {
    const score = words.reduce((sum, w) => sum + (d.keyWords.has(w) ? 2 : d.bodyWords.has(w) ? 0.4 : 0) * weights.get(w)!, 0);
    // On a tie the shorter question is the more direct match ("How do I pay?" over "Do I need to pay to send an enquiry?")
    if (!best || score > best.score + 1e-9 || (Math.abs(score - best.score) < 1e-9 && d.keyWords.size < best.size))
      best = { text: d.text, href: d.href, score, size: d.keyWords.size };
  }
  return best && best.score >= MIN_SCORE ? { type: "answer", text: best.text, href: best.href } : { type: "none" };
}
