// src\lib\fixtures.ts
// Données factices, uniquement pour développer sans base (LIBREMEDE_FIXTURE=1).
// Ne jamais utiliser pour un vrai déploiement.

type R = Record<string, unknown>;

const base = (id: string, o: R): [string, R] => [
  id,
  { _statut: "verifie", ...o },
];

// Nœud "proprietes" factice
export const FIXTURE_PROPRIETES: Record<string, R> = {
  "PROP-001": {
    nom: "Calmante",
    famille: "Système nerveux",
    definition: "Apaise l'agitation nerveuse et favorise la détente.",
  },
  "PROP-002": {
    nom: "Antispasmodique",
    famille: "Digestif",
    definition: "Diminue les spasmes des muscles lisses (intestin, bronches).",
  },
};

export const FIXTURE: Record<string, R> = Object.fromEntries([
  base("HE-1", {
    nom: "Lavande vraie",
    nom_latin: "Lavandula angustifolia",
    categorie: "huiles_essentielles",
    partie_plante: "Sommités fleuries",
    nature_energetique: "Tempérée, légèrement fraîche.",
    principes_actifs:
      "Linalol et acétate de linalyle, responsables de l'action calmante.",
    symptomes: ["Stress", "Insomnie", "Palpitations", "Spasmes", "Anxiété"],
    proprietes: ["Calmante", "Antispasmodique", "Cicatrisante"],
    synergies: ["Camomille romaine", "Mélisse", "Remède inconnu"],
    contre_indications: ["Femmes enceintes de moins de 3 mois"],
    precautions:
      "Demandez conseil à un professionnel de santé en cas de traitement sédatif.",
    source: "NE DOIT JAMAIS APPARAÎTRE",
  }),
  base("HE-2", {
    nom: "Camomille romaine",
    nom_latin: "Chamaemelum nobile",
    categorie: "huiles_essentielles",
    partie_plante: "Fleurs",
    symptomes: ["Stress", "Insomnie", "Irritabilité"],
    proprietes: ["Calmante", "Anti-inflammatoire"],
    synergies: ["Lavande vraie"],
  }),
  base("HE-3", {
    nom: "Menthe poivrée",
    nom_latin: "Mentha x piperita",
    categorie: "huiles_essentielles",
    partie_plante: "Parties aériennes",
    symptomes: ["Nausées", "Maux de tête", "Digestion lente"],
    proprietes: ["Tonique", "Antispasmodique"],
  }),
  base("PM-1", {
    nom: "Mélisse",
    nom_latin: "Melissa officinalis",
    categorie: "plantes_medicinales",
    partie_plante: "Feuilles",
    symptomes: ["Anxiété", "Digestion lente", "Stress"],
    proprietes: ["Calmante", "Digestive"],
    formes: ["Infusion", "Teinture mère"],
  }),
  base("PM-2", {
    nom: "Passiflore",
    nom_latin: "Passiflora incarnata",
    categorie: "plantes_medicinales",
    partie_plante: "Parties aériennes",
    symptomes: ["Insomnie", "Nervosité"],
    proprietes: ["Sédative douce"],
  }),
  base("HF-1", {
    nom: "Lavande vraie",
    nom_latin: "Lavandula angustifolia",
    categorie: "hydrolats_eaux_florales",
    partie_plante: "Sommités fleuries",
    symptomes: ["Peau irritée", "Coups de soleil"],
    proprietes: ["Apaisante"],
  }),
  base("HF-2", {
    nom: "Rose de Damas",
    nom_latin: "Rosa damascena",
    categorie: "hydrolats_eaux_florales",
    symptomes: ["Peau sensible"],
    proprietes: ["Apaisante", "Tonique"],
  }),
  [
    "PM-X",
    {
      _statut: "a_verifier",
      nom: "Fiche non vérifiée",
      categorie: "plantes_medicinales",
    },
  ],
  [
    "PM-Y",
    {
      _statut: "verifie",
      _masque: true,
      nom: "Fiche masquée",
      categorie: "plantes_medicinales",
    },
  ],
]);
