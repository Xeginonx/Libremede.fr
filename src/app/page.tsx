// src\app\page.tsx
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchForm, type Pastille } from "@/components/SearchForm";
import { SITE, SECTIONS_ACCUEIL } from "@/config/site";
import { asList, categories, chargerRemedes, norm } from "@/lib/remedes";
import { majuscule, tendances } from "@/lib/tendances";
import type { Mode } from "@/lib/mode";

export default async function Accueil() {
  const remedes = await chargerRemedes();
  // Mêmes compteurs que l'appli (recherches et fiches vues)
  const tend = await tendances(process.env);
  const cats = categories(remedes);
  const nbProprietes = new Set(
    remedes.flatMap((r) => asList(r.proprietes).map(norm)),
  ).size;
  const nbSymptomes = new Set(
    remedes.flatMap((r) => asList(r.symptomes).map(norm)),
  ).size;

  // Mêmes tendances que l'appli (symptômes et remèdes). Pas de tendance pour les propriétés.
  const pastilles: { mode: Mode; titre: string; items: Pastille[] }[] = [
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
      items: tend.remedes.map((t) => ({
        label: majuscule(t.query),
        q: t.query,
        mode: "remede" as const,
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
