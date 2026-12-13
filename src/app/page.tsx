// src\app\page.tsx
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchForm, type Pastille } from "@/components/SearchForm";
import { SITE, SECTIONS_ACCUEIL } from "@/config/site";
import {
  asList,
  categories,
  chargerRemedes,
  norm,
  trouverParNom,
} from "@/lib/remedes";
import { plusFrequents } from "@/lib/search";
import type { Mode } from "@/lib/mode";

export default async function Accueil() {
  const remedes = await chargerRemedes();
  const cats = categories(remedes);
  const nbProprietes = new Set(
    remedes.flatMap((r) => asList(r.proprietes).map(norm)),
  ).size;
  const nbSymptomes = new Set(
    remedes.flatMap((r) => asList(r.symptomes).map(norm)),
  ).size;

  // Symptômes : ceux de site.ts, sinon les plus fréquents parmi les courts
  // (on écarte les longs libellés de type "Terrain ... / ...").
  const symptomes =
    SITE.suggestions.length > 0
      ? SITE.suggestions
      : plusFrequents(
          remedes.map((r) =>
            asList(r.symptomes).filter(
              (s) => s.length <= 22 && !s.includes("/"),
            ),
          ),
          5,
        );
  const proprietes =
    SITE.suggestionsProprietes.length > 0
      ? SITE.suggestionsProprietes
      : plusFrequents(
          remedes.map((r) => asList(r.proprietes)),
          5,
        );
  const populaires =
    SITE.populaires.length > 0
      ? SITE.populaires
          .map((n) => trouverParNom(remedes, n))
          .filter((r): r is NonNullable<typeof r> => Boolean(r))
      : [...remedes]
          .sort(
            (a, b) =>
              asList(b.symptomes).length +
              asList(b.proprietes).length -
              (asList(a.symptomes).length + asList(a.proprietes).length),
          )
          .slice(0, 5);

  const pastilles: { mode: Mode; titre: string; items: Pastille[] }[] = [
    {
      mode: "symptome",
      titre: "symptômes",
      items: symptomes.map((label) => ({ label, mode: "symptome" as const })),
    },
    {
      mode: "propriete",
      titre: "propriétés",
      items: proprietes.map((label) => ({ label, mode: "propriete" as const })),
    },
    {
      mode: "remede",
      titre: "remèdes",
      items: populaires.map((r) => ({
        label: r.nom,
        mode: "remede" as const,
        href: r.href,
      })),
    },
  ];

  const stats = [
    { n: remedes.length, l: "remèdes" },
    { n: cats.length, l: "catégories" },
    { n: nbProprietes, l: "propriétés" },
    { n: nbSymptomes, l: "symptômes" },
  ].filter((s) => s.n > 0);

  return (
    <>
      <Header />
      <main>
        <section className="home">
          <div className="home-in">
            <div className="home-main">
              <h1>{SITE.slogan}</h1>
              <p className="home-lead">{SITE.description}</p>
              {SECTIONS_ACCUEIL.stats && stats.length > 0 && (
                <p className="home-stats">
                  {stats.map((s) => `${s.n} ${s.l}`).join(" · ")}
                </p>
              )}
              <SearchForm plat pastilles={pastilles} />
            </div>

            {SECTIONS_ACCUEIL.categories && cats.length > 0 && (
              <aside className="home-cats" aria-label="Catégories">
                <div className="home-cats-head">
                  <h2>Catégories</h2>
                  <Link href="/remedes/">Tout voir</Link>
                </div>
                <ul>
                  {cats.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/remedes/${c.slug}/`}>
                        <span>{c.label}</span>
                        <small>{c.count}</small>
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </section>

        {SECTIONS_ACCUEIL.julie && SITE.julie.texte && (
          <section className="wrap section">
            <div className="julie">
              <div className="avatar" aria-hidden="true">
                {SITE.julie.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={SITE.julie.photo} alt="" />
                ) : (
                  SITE.julie.nom
                    .split(" ")
                    .map((m) => m[0])
                    .join("")
                )}
              </div>
              <div className="julie-txt">
                <h2>{SITE.julie.nom}</h2>
                <p className="muted">{SITE.julie.titre}</p>
                <p>{SITE.julie.texte}</p>
                <p className="muted small">{SITE.avertissement}</p>
              </div>
              {SITE.julie.rdvUrl && (
                <a
                  href={SITE.julie.rdvUrl}
                  className="btn btn-amber"
                  rel="noopener"
                >
                  Prendre rendez-vous
                </a>
              )}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
