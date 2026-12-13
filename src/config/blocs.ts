// src\config\blocs.ts
// Blocs de la fiche remède.
//   actif: true  -> le bloc est affiché
//   actif: false -> le bloc n'est PAS affiché, et son contenu n'est même pas
//                   chargé dans la page (il est retiré dès la lecture Firebase).
// L'ordre du tableau = l'ordre d'affichage.

export type BlocKey =
  | "symptomes"
  | "proprietes"
  | "nature"
  | "principes"
  | "synergies"
  | "profil"
  | "formes"
  | "zones"
  | "huiles"
  | "precautions"
  | "contre_indications"
  | "note";

export type BlocType = "chips" | "text" | "synergies";

export type BlocCfg = {
  key: BlocKey;
  label: string;
  type: BlocType;
  actif: boolean;
  accent: string;
  icon: string; // tracé SVG (viewBox 24)
  alerte?: boolean; // style orange d'avertissement
};

export const BLOCS_FICHE: BlocCfg[] = [
  {
    key: "symptomes",
    label: "Indications",
    type: "chips",
    actif: true,
    accent: "#003F39",
    icon: "M3 12h4l3-8 4 16 3-8h4",
  },
  {
    key: "proprietes",
    label: "Propriétés",
    type: "chips",
    actif: true,
    accent: "#009F9F",
    icon: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
  },
  {
    key: "nature",
    label: "Nature énergétique",
    type: "text",
    actif: true,
    accent: "#D58125",
    icon: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  },
  {
    key: "principes",
    label: "Principes actifs",
    type: "text",
    actif: true,
    accent: "#00876E",
    icon: "M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3",
  },
  {
    key: "synergies",
    label: "Synergies",
    type: "synergies",
    actif: true,
    accent: "#0A524A",
    icon: "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1",
  },
  {
    key: "profil",
    label: "Profil émotionnel",
    type: "text",
    actif: true,
    accent: "#00876E",
    icon: "M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z",
  },
  {
    key: "formes",
    label: "Formes disponibles",
    type: "chips",
    actif: true,
    accent: "#009F9F",
    icon: "M4 7h16M4 12h16M4 17h10",
  },
  {
    key: "zones",
    label: "Zones d'application",
    type: "chips",
    actif: true,
    accent: "#00876E",
    icon: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z",
  },
  {
    key: "huiles",
    label: "Huiles végétales conseillées",
    type: "chips",
    actif: true,
    accent: "#D58125",
    icon: "M12 3c3 4 5 6.5 5 9.5a5 5 0 01-10 0C7 9.5 9 7 12 3z",
  },
  {
    key: "contre_indications",
    label: "Contre-indications",
    type: "chips",
    actif: true,
    accent: "#D58125",
    alerte: true,
    icon: "M12 3a9 9 0 100 18 9 9 0 000-18zM5.6 5.6l12.8 12.8",
  },
  {
    key: "precautions",
    label: "Précautions",
    type: "text",
    actif: true,
    accent: "#D58125",
    alerte: true,
    icon: "M12 3l10 18H2zM12 10v5M12 18v.5",
  },
  {
    key: "note",
    label: "À noter",
    type: "text",
    actif: true,
    accent: "#003F39",
    icon: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8v.5",
  },
];

// Définitions des propriétés (nœud "proprietes" de Firebase) affichées dans le bloc Propriétés.
// false = non lues dans la base, absentes du site.
export const DEFINITIONS_PROPRIETES = true;

export const blocsActifs = () => BLOCS_FICHE.filter((b) => b.actif);
