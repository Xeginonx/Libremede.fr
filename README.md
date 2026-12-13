# Libremède — site public (libremede.fr)

Next.js, site statique généré au build depuis Firebase (remèdes « Vérifié » uniquement).
Hébergement : Cloudflare Pages. Recherche : Pages Function `functions/api/search.ts`.

## Ce qu'il faut régler

| Quoi | Où |
|---|---|
| Logo | déposer `public/logo.png` |
| Masquer / afficher un bloc de fiche (Synergies, etc.) | `src/config/blocs.ts` → `actif: true/false` |
| Masquer / afficher une section d'accueil | `src/config/site.ts` → `SECTIONS_ACCUEIL` |
| Lien Google Play, note, Julie (photo, rendez-vous) | `src/config/site.ts` |
| Robots | variable `NEXT_PUBLIC_INDEXABLE` (`false` = tout bloqué) |

Un bloc à `actif: false` n'est pas seulement caché : son contenu n'est même pas lu dans la
base, donc absent du code de la page.

## Variables d'environnement (voir `.env.example`)

`FIREBASE_DATABASE_URL`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `NEXT_PUBLIC_INDEXABLE`.
Le compte de service est nécessaire dès que les règles Realtime Database interdisent la lecture publique.

## Cloudflare Pages

- Framework preset : Next.js (Static HTML Export)
- Build command : `npm run build`
- Build output directory : `out`
- Variables : celles ci-dessus (clé privée en « Secret »), pour Production.
- Après chaque vérification de fiche dans Libremède Admin : relancer un déploiement
  (ou créer un « Deploy hook » et l'appeler).

## Local

```
npm install
copy .env.example .env.local     (puis remplir)
npm run dev
```

Sans base : `LIBREMEDE_FIXTURE=1` dans `.env.local` (données factices, jamais en production).
La recherche utilise la Function : pour la tester en local, `npm run build` puis `npm run preview`.
