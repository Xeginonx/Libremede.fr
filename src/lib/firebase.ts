// src\lib\firebase.ts
// Lecture de la base Firebase (Realtime Database) côté serveur uniquement.
// Aucune clé n'est envoyée au navigateur. Fonctionne au build (Node) et dans
// une Pages Function Cloudflare (Web Crypto, pas de dépendance firebase-admin).

export type Env = Record<string, string | undefined>;

const SCOPE =
  "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

let jeton: { valeur: string; exp: number } | null = null;

function b64url(data: ArrayBuffer | string): string {
  const bytes =
    typeof data === "string"
      ? new TextEncoder().encode(data)
      : new Uint8Array(data);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemVersDer(pem: string): ArrayBuffer {
  const corps = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s+/g, "");
  const bin = atob(corps);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

// Jeton OAuth du compte de service. null si aucune clé n'est configurée
// (lecture publique de la base).
async function jetonService(env: Env): Promise<string | null> {
  const email = env.FIREBASE_CLIENT_EMAIL;
  const cle = env.FIREBASE_PRIVATE_KEY;
  if (!email || !cle) return null;
  if (jeton && jeton.exp > Date.now() + 60_000) return jeton.valeur;

  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemVersDer(cle.replace(/\\n/g, "\n")),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const now = Math.floor(Date.now() / 1000);
  const entete = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const corps = b64url(
    JSON.stringify({
      iss: email,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    }),
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(`${entete}.${corps}`),
  );
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${entete}.${corps}.${b64url(signature)}`,
    }),
  });
  if (!res.ok) throw new Error(`Jeton Firebase refusé (${res.status})`);
  const json = (await res.json()) as {
    access_token: string;
    expires_in: number;
  };
  jeton = {
    valeur: json.access_token,
    exp: Date.now() + json.expires_in * 1000,
  };
  return jeton.valeur;
}

export async function lireNoeud(env: Env, chemin: string): Promise<unknown> {
  const base = env.FIREBASE_DATABASE_URL;
  if (!base) throw new Error("FIREBASE_DATABASE_URL manquant");
  const token = await jetonService(env);
  const url =
    `${base.replace(/\/$/, "")}/${chemin}.json` +
    (token ? `?access_token=${encodeURIComponent(token)}` : "");
  // revalidate: 120 = mis en cache le temps du build (obligatoire pour un site
  // statique : "no-store" fait échouer les pages) mais jamais réutilisé d'un build à l'autre. Ignoré hors Next.
  const res = await fetch(url, { next: { revalidate: 120 } } as RequestInit);
  if (!res.ok)
    throw new Error(`Lecture Firebase "${chemin}" refusée (${res.status})`);
  return res.json();
}
