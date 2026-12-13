// functions\api\search.ts
// Cloudflare Pages Function : recherche côté serveur, 20 résultats maximum.
// Les données ne sont jamais envoyées en bloc au navigateur.
// À protéger en plus par une règle Cloudflare "Rate limiting" sur /api/search.

import { chargerRemedes } from "../../src/lib/remedes";
import { chercher, modeValide } from "../../src/lib/search";

type Env = Record<string, string | undefined>;
type Contexte = { request: Request; env: Env };

const TTL = 10 * 60 * 1000; // relit Firebase au plus toutes les 10 minutes

const entetes = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
};

export async function onRequestGet({ request, env }: Contexte): Promise<Response> {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").slice(0, 60);
  const mode = modeValide(url.searchParams.get("mode"));

  if (q.trim().length < 2) {
    return new Response("[]", { headers: entetes });
  }
  try {
    const remedes = await chargerRemedes(env, TTL);
    return new Response(JSON.stringify(chercher(remedes, q, mode)), { headers: entetes });
  } catch {
    return new Response(JSON.stringify({ erreur: "indisponible" }), { status: 503, headers: entetes });
  }
}
