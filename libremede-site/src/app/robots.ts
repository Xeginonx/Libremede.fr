// src\app\robots.ts
import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export const dynamic = "force-static";

// Avant le lancement : tout est interdit à tous les robots.
// Après le lancement : on autorise les moteurs de recherche, mais pas les robots d'IA
// ni les aspirateurs connus (à compléter par les règles Cloudflare).
const ROBOTS_REFUSES = [
  "GPTBot", "ChatGPT-User", "OAI-SearchBot", "ClaudeBot", "Claude-Web", "anthropic-ai",
  "CCBot", "Google-Extended", "PerplexityBot", "Bytespider", "Amazonbot", "Applebot-Extended",
  "FacebookBot", "meta-externalagent", "cohere-ai", "Diffbot", "ImagesiftBot", "Omgilibot",
  "HTTrack", "WebCopier", "SiteSucker", "Scrapy",
];

export default function robots(): MetadataRoute.Robots {
  if (!SITE.indexable) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  return {
    rules: [
      { userAgent: ROBOTS_REFUSES, disallow: "/" },
      { userAgent: "*", allow: "/", disallow: "/api/" },
    ],
  };
}
