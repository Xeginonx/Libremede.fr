// src\lib\tendances.ts
// Tendances identiques à l'appli : top 5 de recherches_symptomes et recherches_remedes
// (champ "terme", classé par "count"), avec les mêmes valeurs par défaut que l'appli
// quand rien n'est encore enregistré. Lecture serveur uniquement, au build.

import { lireNoeud, type Env } from "./firebase";
import { trouverParNom, type PublicRemede } from "./remedes";
import type { Pastille } from "@/components/SearchForm";

export type Tendance = { query: string; count: number };

// Mêmes défauts que TENDANCES_SYMPTOMES_DEFAUT / TENDANCES_REMEDES_DEFAUT de l'appli
const DEFAUT_SYMPTOMES = [
  "insomnie",
  "stress",
  "digestion",
  "douleur",
  "fatigue",
];
const DEFAUT_REMEDES = [
  "lavande",
  "curcuma",
  "magnésium",
  "ortie",
  "gingembre",
];

export const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

async function top(
  env: Env,
  chemin: string,
  defaut: string[],
  max = 5,
): Promise<Tendance[]> {
  try {
    const brut = await lireNoeud(env, chemin);
    const liste = Object.values(
      (brut ?? {}) as Record<string, { terme?: string; count?: number }>,
    )
      .map((v) => ({
        query: String(v?.terme ?? ""),
        count: Number(v?.count ?? 0),
      }))
      .filter((t) => t.query.length > 0 && t.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, max);
    if (liste.length > 0) return liste;
  } catch {
    // base illisible : on retombe sur les défauts
  }
  return defaut.map((query) => ({ query, count: 0 }));
}

export async function tendances(env: Env) {
  if (env.LIBREMEDE_FIXTURE === "1") {
    return {
      symptomes: DEFAUT_SYMPTOMES.map((query) => ({ query, count: 0 })),
      remedes: DEFAUT_REMEDES.map((query) => ({ query, count: 0 })),
    };
  }
  const [symptomes, remedes] = await Promise.all([
    top(env, "recherches_symptomes", DEFAUT_SYMPTOMES),
    top(env, "recherches_remedes", DEFAUT_REMEDES),
  ]);
  return { symptomes, remedes };
}

// Pastilles de l'accueil et de la page Rechercher. Un remède tendance dont le nom correspond
// exactement à une fiche ouvre la fiche directement ; sinon on passe par la recherche.
export function pastillesTendances(
  tend: { symptomes: Tendance[]; remedes: Tendance[] },
  remedes: PublicRemede[],
): { mode: "symptome" | "remede"; titre: string; items: Pastille[] }[] {
  return [
    {
      mode: "symptome",
      titre: "symptômes",
      items: tend.symptomes.map((t) => ({
        label: majuscule(t.query),
        q: t.query,
        mode: "symptome" as const,
      })),
    },
    {
      mode: "remede",
      titre: "remèdes",
      items: tend.remedes.map((t) => {
        const fiche = trouverParNom(remedes, t.query);
        return {
          label: fiche ? fiche.nom : majuscule(t.query),
          q: t.query,
          mode: "remede" as const,
          href: fiche?.href,
        };
      }),
    },
  ];
}
