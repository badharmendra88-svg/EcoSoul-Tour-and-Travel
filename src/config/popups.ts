// Scheduled website popups. Each campaign shows only between `start` (inclusive) and
// `end` (exclusive), in India time, then switches itself off — no redeploy needed.
// Preview any campaign outside its dates with ?popup_preview=<id> (e.g. /?popup_preview=services).

export type PopupCampaign = {
  id: "taxi" | "services";
  start: string; // ISO date-time with +05:30 (IST)
  end: string;
  // UTM tags added to every link in the popup, so enquiries and Google Analytics show the popup as the source
  utm: { source: string; medium: string; campaign: string };
  // Pages where this popup is not shown
  skip: RegExp[];
};

// Pages where a popup would interrupt a task in progress
const TASK_PAGES = [/^\/quote\//, /^\/pay/, /^\/contact/, /^\/offline/];

export const popupCampaigns: PopupCampaign[] = [
  {
    id: "taxi",
    start: "2026-12-01T00:00:00+05:30", // 1 Dec
    end: "2026-12-06T00:00:00+05:30", // through 5 Dec
    utm: { source: "website", medium: "popup", campaign: "taxi_popup_dec2026" },
    skip: [...TASK_PAGES, /taxi/],
  },
  {
    id: "services",
    start: "2026-12-07T00:00:00+05:30", // 7 Dec
    end: "2026-12-13T00:00:00+05:30", // through 12 Dec
    utm: { source: "website", medium: "popup", campaign: "services_popup_dec2026" },
    skip: TASK_PAGES,
  },
];

/** The campaign running at `now`, if any. */
export function activeCampaign(now = Date.now()) {
  return popupCampaigns.find((c) => now >= Date.parse(c.start) && now < Date.parse(c.end));
}

/** `href` with the campaign's UTM tags; `content` says which button was clicked. */
export function withUtm(href: string, c: PopupCampaign, content: string) {
  const q = new URLSearchParams({ utm_source: c.utm.source, utm_medium: c.utm.medium, utm_campaign: c.utm.campaign, utm_content: content });
  return `${href}${href.includes("?") ? "&" : "?"}${q}`;
}
