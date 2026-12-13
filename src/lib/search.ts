// src\lib\search.ts
// Recherche : 20 résultats maximum, jamais la liste complète.

import { asList, norm, type PublicRemede } from "./remedes";
import type { Mode, Resultat } from "./mode";

export { modeValide } from "./mode";
export type { Mode, Resultat } from "./mode";

export const MAX_RESULTATS = 20;

export function chercher(remedes: PublicRemede[], q: string, mode: Mode): Resultat[] {
  const n = norm(q);
  if (n.length < 2) return [];
  const sortie: { score: number; r: Resultat }[] = [];

  for (const r of remedes) {
    let score = 0;
    let indice = "";
    if (mode === "remede") {
      const a = norm(r.nom);
      const l = norm(r.nomLatin);
      if (a.startsWith(n)) score = 3;
      else if (a.includes(n)) score = 2;
      else if (l.includes(n)) score = 1;
    } else {
      const champ = mode === "symptome" ? asList(r.symptomes) : asList(r.proprietes);
      const hit = champ.find((x) => norm(x).includes(n));
      if (hit) {
        score = norm(hit).startsWith(n) ? 2 : 1;
        indice = hit;
      }
    }
    if (score > 0) {
      sortie.push({
        score,
        r: { nom: r.nom, nomLatin: r.nomLatin, catLabel: r.catLabel, href: r.href, indice },
      });
    }
  }

  return sortie
    .sort((a, b) => b.score - a.score || a.r.nom.localeCompare(b.r.nom, "fr"))
    .slice(0, MAX_RESULTATS)
    .map((x) => x.r);
}

// Les plus fréquents, pour les suggestions de l'accueil
export function plusFrequents(valeurs: string[][], max: number): string[] {
  const compte = new Map<string, { label: string; n: number }>();
  for (const liste of valeurs) {
    for (const v of liste) {
      const k = norm(v);
      const c = compte.get(k) ?? { label: v, n: 0 };
      c.n++;
      compte.set(k, c);
    }
  }
  return [...compte.values()]
    .sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, "fr"))
    .slice(0, max)
    .map((c) => c.label);
}
