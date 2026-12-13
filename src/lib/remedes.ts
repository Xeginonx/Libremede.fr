// src\lib\remedes.ts
// Chargement des remèdes "Vérifié" et conversion vers un objet public.
// Règle : seul ce qui est listé dans toPublic() peut sortir du serveur.
// Le champ "source" (admin uniquement) et tous les champs "_..." ne passent jamais.

import {
  BLOCS_FICHE,
  DEFINITIONS_PROPRIETES,
  type BlocKey,
} from "../config/blocs";
import { lireNoeud, type Env } from "./firebase";

export const CATEGORIES: Record<string, string> = {
  huiles_essentielles: "Huiles essentielles",
  plantes_medicinales: "Plantes médicinales",
  hydrolats_eaux_florales: "Hydrolats",
  bourgeons_de_plantes: "Bourgeons",
  fleurs_de_bach: "Fleurs de Bach",
  micronutrition: "Micronutrition",
  techniques_naturopathiques: "Techniques",
  huiles_vegetales: "Huiles végétales",
  alimentation: "Alimentation",
  produits_ruche: "Produits de la ruche",
  champignons_medicinaux: "Champignons",
  boissons_traditionnelles: "Boissons",
};

export type PublicRemede = {
  slug: string; // lavande-vraie
  catSlug: string; // huiles-essentielles
  catLabel: string;
  nom: string;
  nomLatin: string;
  partie: string;
  chemo: string;
  href: string;
  // Définition de chaque propriété de la fiche (clé = libellé de la propriété)
  defs: Record<string, string>;
} & Record<BlocKey, string | string[]>;

export type Categorie = { slug: string; label: string; count: number };

export function norm(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function slugify(s: string): string {
  return norm(s).replace(/ /g, "-") || "fiche";
}

const texte = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

function liste(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(texte).filter(Boolean);
  if (v && typeof v === "object") return liste(Object.values(v));
  const t = texte(v);
  return t ? [t] : [];
}

// Valeur du bloc, ou vide si le bloc est désactivé dans src/config/blocs.ts
function valeurBloc(
  key: BlocKey,
  brut: Record<string, unknown>,
): string | string[] {
  const cfg = BLOCS_FICHE.find((b) => b.key === key);
  const liste_ = cfg?.type === "chips" || cfg?.type === "synergies";
  if (!cfg || !cfg.actif) return liste_ ? [] : "";
  const champ: Record<BlocKey, string> = {
    symptomes: "symptomes",
    proprietes: "proprietes",
    nature: "nature_energetique",
    principes: "principes_actifs",
    synergies: "synergies",
    profil: "profil_emotionnel",
    formes: "formes",
    zones: "zones_application",
    huiles: "huile_vegetale_conseille",
    precautions: "precautions",
    contre_indications: "contre_indications",
    note: "note_importante",
  };
  return liste_ ? liste(brut[champ[key]]) : texte(brut[champ[key]]);
}

function toPublic(
  brut: Record<string, unknown>,
  definitions: Map<string, string>,
): Omit<PublicRemede, "slug" | "href"> | null {
  if (brut._statut !== "verifie" || brut._masque || brut._a_supprimer)
    return null;
  const nom = texte(brut.nom);
  if (!nom) return null;
  const cat = texte(brut.categorie);
  const bloc = (k: BlocKey) => valeurBloc(k, brut);
  const props = asList(bloc("proprietes"));
  const defs: Record<string, string> = {};
  for (const nomProp of props) {
    const d = definitions.get(norm(nomProp));
    if (d) defs[nomProp] = d;
  }
  return {
    catSlug: (cat || "autres").replace(/_/g, "-"),
    catLabel: CATEGORIES[cat] ?? (cat ? cat.replace(/_/g, " ") : "Autres"),
    nom,
    nomLatin: texte(brut.nom_latin),
    partie: texte(brut.partie_plante),
    chemo: texte(brut.chemo_type),
    symptomes: bloc("symptomes"),
    proprietes: bloc("proprietes"),
    nature: bloc("nature"),
    principes: bloc("principes"),
    synergies: bloc("synergies"),
    profil: bloc("profil"),
    formes: bloc("formes"),
    zones: bloc("zones"),
    huiles: bloc("huiles"),
    precautions: bloc("precautions"),
    contre_indications: bloc("contre_indications"),
    note: bloc("note"),
    defs,
  };
}

function construire(
  brut: unknown,
  definitions: Map<string, string>,
): PublicRemede[] {
  const toutes = Object.values(
    (brut ?? {}) as Record<string, Record<string, unknown>>,
  );
  const base = toutes
    .map((r) => (r && typeof r === "object" ? toPublic(r, definitions) : null))
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

  const vus = new Set<string>();
  return base.map((r) => {
    let slug = slugify(r.nom);
    while (vus.has(`${r.catSlug}/${slug}`)) slug += "-2";
    vus.add(`${r.catSlug}/${slug}`);
    return { ...r, slug, href: `/remedes/${r.catSlug}/${slug}/` };
  });
}

// Nœud "proprietes" ({ PROP-001: { nom, famille, definition } }) -> nom normalisé : définition
function definitionsDe(brut: unknown): Map<string, string> {
  const map = new Map<string, string>();
  if (!DEFINITIONS_PROPRIETES || !brut || typeof brut !== "object") return map;
  for (const p of Object.values(
    brut as Record<string, Record<string, unknown>>,
  )) {
    const nom = texte(p?.nom);
    const def = texte(p?.definition);
    if (nom && def) map.set(norm(nom), def);
  }
  return map;
}

let memo: { at: number; data: PublicRemede[] } | null = null;
let attente: Promise<PublicRemede[]> | null = null;

// ttlMs : Infinity pendant le build (une seule lecture), quelques minutes dans une Function.
export async function chargerRemedes(
  env: Env = process.env as Env,
  ttlMs = Infinity,
): Promise<PublicRemede[]> {
  if (memo && Date.now() - memo.at < ttlMs) return memo.data;
  if (attente) return attente;
  attente = (async () => {
    let brut: unknown;
    let brutProps: unknown = null;
    if (env.LIBREMEDE_FIXTURE === "1") {
      const f = await import("./fixtures");
      brut = f.FIXTURE;
      brutProps = f.FIXTURE_PROPRIETES;
    } else {
      // Les deux lectures partent en parallèle
      [brut, brutProps] = await Promise.all([
        lireNoeud(env, "remedes"),
        DEFINITIONS_PROPRIETES
          ? lireNoeud(env, "proprietes")
          : Promise.resolve(null),
      ]);
    }
    const data = construire(brut, definitionsDe(brutProps));
    memo = { at: Date.now(), data };
    return data;
  })().finally(() => {
    attente = null;
  });
  return attente;
}

export function categories(remedes: PublicRemede[]): Categorie[] {
  const map = new Map<string, Categorie>();
  for (const r of remedes) {
    const c = map.get(r.catSlug) ?? {
      slug: r.catSlug,
      label: r.catLabel,
      count: 0,
    };
    c.count++;
    map.set(r.catSlug, c);
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label, "fr"));
}

export function trouverParNom(
  remedes: PublicRemede[],
  nom: string,
): PublicRemede | undefined {
  const n = norm(nom);
  return remedes.find((r) => norm(r.nom) === n);
}

export function asList(v: string | string[]): string[] {
  return Array.isArray(v) ? v : v ? [v] : [];
}
export function asText(v: string | string[]): string {
  return Array.isArray(v) ? v.join(", ") : v;
}
