// src\lib\mode.ts
// Types et helper partagés avec le navigateur. Ne doit importer AUCUN module de données.

export type Mode = "remede" | "symptome" | "propriete";

export type Resultat = {
  nom: string;
  nomLatin: string;
  catLabel: string;
  href: string;
  indice: string;
};

export function modeValide(m: string | null | undefined): Mode {
  return m === "symptome" || m === "propriete" ? m : "remede";
}
