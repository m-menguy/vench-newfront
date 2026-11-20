import type { MetadataRoute } from "next";

import { urlAbsolue } from "@/lib/seo";

// Robots d'IA explicitement autorisés : le contenu public de Vench a vocation à être cité (GEO).
const robotsIA = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
  "MistralAI-User",
];

export default function robots(): MetadataRoute.Robots {
  const interdits = ["/mon-compte", "/espace-professionnel", "/api/"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: interdits },
      { userAgent: robotsIA, allow: "/", disallow: interdits },
    ],
    sitemap: urlAbsolue("/sitemap.xml"),
    host: urlAbsolue("/"),
  };
}
