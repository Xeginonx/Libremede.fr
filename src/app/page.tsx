// src\app\page.tsx
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchForm } from "@/components/SearchForm";
import { DownloadCard } from "@/components/DownloadCard";
import { SITE, SECTIONS_ACCUEIL } from "@/config/site";
import { asList, categories, chargerRemedes, norm } from "@/lib/remedes";
import { plusFrequents } from "@/lib/search";

export default async function Accueil() {
  const remedes = await chargerRemedes();
  const cats = categories(remedes);
  const nbProprietes = new Set(
    remedes.flatMap((r) => asList(r.proprietes).map(norm)),
  ).size;
  const nbSymptomes = new Set(
    remedes.flatMap((r) => asList(r.symptomes).map(norm)),
  ).size;

  // Suggestions : celles de site.ts, sinon les symptômes les plus fréquents parmi les courts
  // (on écarte les longs libellés de type "Terrain ... / ...").
  const auto = plusFrequents(
    remedes.map((r) =>
      asList(r.symptomes).filter((s) => s.length <= 22 && !s.includes("/")),
    ),
    6,
  );
  const suggestions = (
    SITE.suggestions.length > 0 ? SITE.suggestions : auto
  ).map((label) => ({
    label,
    mode: "symptome" as const,
  }));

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
        <section className="hero">
          <div className="wrap hero-in">
            <div className="hero-main">
              <p className="eyebrow">Remèdes naturels</p>
              <h1>Trouvez le bon remède, simplement.</h1>
              <p className="lead">{SITE.description}</p>
              <SearchForm suggestions={suggestions} />
            </div>
            {SECTIONS_ACCUEIL.telecharger && (
              <aside className="hero-side">
                <DownloadCard />
              </aside>
            )}
          </div>
        </section>

        {SECTIONS_ACCUEIL.stats && stats.length > 0 && (
          <section className="wrap stats" aria-label="Libremède en chiffres">
            {stats.map((s) => (
              <div key={s.l} className="stat">
                <strong>{s.n}</strong>
                <span>{s.l}</span>
              </div>
            ))}
          </section>
        )}

        {SECTIONS_ACCUEIL.categories && cats.length > 0 && (
          <section className="wrap section">
            <div className="section-head">
              <h2>Par catégorie</h2>
              <Link href="/remedes/" className="more">
                Tout voir
              </Link>
            </div>
            <div className="cat-grid">
              {cats.map((c) => (
                <Link
                  key={c.slug}
                  href={`/remedes/${c.slug}/`}
                  className="cat-card"
                >
                  <span className="cat-name">{c.label}</span>
                  <span className="cat-count">
                    {c.count} remède{c.count > 1 ? "s" : ""}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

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
