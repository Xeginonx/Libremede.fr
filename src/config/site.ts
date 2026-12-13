// src\config\site.ts
// Réglages généraux du site. Tout ce qui se règle à la main est ici.

export const SITE = {
  nom: "Libremède",
  domaine: "libremede.fr",
  description:
    "Plantes, huiles essentielles, hydrolats et autres remèdes naturels : des fiches claires, vérifiées avec une naturopathe.",

  // Robots : bloqués tant que NEXT_PUBLIC_INDEXABLE n'est pas "true"
  indexable: process.env.NEXT_PUBLIC_INDEXABLE === "true",

  // Google Play
  playUrl:
    "https://play.google.com/store/apps/details?id=com.xeginonx.libremede",
  // Note affichée sur le site. null = rien d'affiché (aucune valeur inventée).
  // Exemple le jour où tu as de vrais chiffres : { valeur: "4,8", avis: 32 }
  note: null as { valeur: string; avis: number } | null,

  // Pastilles de l'accueil, sous la barre de recherche. Liste vide = automatique.
  // Symptômes (orange). Auto : les plus fréquents, en ne gardant que les courts.
  // Exemple : ["Stress", "Insomnie", "Fatigue", "Digestion lente", "Anxiété", "Toux"]
  suggestions: [] as string[],
  // Propriétés (turquoise). Auto : les plus fréquentes.
  // Exemple : ["Calmante", "Antiseptique", "Tonique", "Digestive"]
  suggestionsProprietes: [] as string[],
  // Remèdes (vert). Noms exacts des fiches. Auto : les fiches les plus complètes.
  // Exemple : ["Lavande vraie", "Camomille romaine", "Tea tree"]
  populaires: [] as string[],

  julie: {
    nom: "Julie Martin",
    titre: "Naturopathe",
    texte:
      "Les fiches de Libremède sont rédigées et vérifiées avec Julie Martin, naturopathe.",
    photo: null as string | null, // ex. "/julie.jpg" (fichier dans /public)
    rdvUrl: null as string | null, // lien de prise de rendez-vous, null = bouton masqué
  },

  avertissement:
    "Ces informations sont données à titre indicatif et ne remplacent pas un avis médical.",
};

// Sections de la page d'accueil : true = affichée, false = masquée (pas rendue du tout)
export const SECTIONS_ACCUEIL = {
  stats: true,
  categories: true,
  telecharger: true,
  julie: true,
};
