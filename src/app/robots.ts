import type { MetadataRoute } from "next";
import { site } from "@/config/site";

const PRIVATE = ["/admin/", "/api/", "/quote/"];

// Search and answer crawlers help people discover and retrieve public EcoSoul pages.
// Googlebot and Bingbot are included explicitly; the wildcard rule also permits other
// standards-compliant search crawlers.
const SEARCH_AND_ASSISTANT_BOTS = [
  "Googlebot",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "meta-externalagent",
];

// These agents are used for model-training or extended-content preferences, not ordinary
// search indexing. Keep this group separate so its policy can be changed independently.
// Current policy: public pages are allowed; private application routes remain disallowed.
const AI_TRAINING_BOTS = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: SEARCH_AND_ASSISTANT_BOTS, allow: "/", disallow: PRIVATE },
      { userAgent: AI_TRAINING_BOTS, allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
