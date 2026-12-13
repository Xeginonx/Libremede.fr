// src\app\remedes\[cat]\[slug]\page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DownloadCard } from "@/components/DownloadCard";
import { Bloc } from "@/components/Bloc";
import { ToutReplier } from "@/components/ToutReplier";
import { blocsActifs } from "@/config/blocs";
import { SITE } from "@/config/site";
import { asList, chargerRemedes } from "@/lib/remedes";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await chargerRemedes()).map((r) => ({
    cat: r.catSlug,
    slug: r.slug,
  }));
}

type Props = { params: Promise<{ cat: string; slug: string }> };

async function trouver({ params }: Props) {
  const { cat, slug } = await params;
  const tous = await chargerRemedes();
  return { tous, r: tous.find((x) => x.catSlug === cat && x.slug === slug) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { r } = await trouver(props);
  if (!r) return { title: "Fiche" };
  return {
    title: r.nomLatin ? `${r.nom} (${r.nomLatin})` : r.nom,
    description: `${r.nom} : ${r.catLabel.toLowerCase()}, indications, propriétés et précautions.`,
  };
}

export default async function Fiche(props: Props) {
  const { tous, r } = await trouver(props);
  if (!r) notFound();

  const blocs = blocsActifs().filter((b) => asList(r[b.key]).length > 0);
  const associes = asList(r.synergies)
    .map((nom) => tous.find((x) => x.nom.toLowerCase() === nom.toLowerCase()))
    .filter((x): x is NonNullable<typeof x> => !!x)
    .slice(0, 5);

  return (
    <>
      <Header actif="remedes" />
      <main>
        <section className="fiche-hero">
          <div className="wrap">
            <nav className="crumbs crumbs-dark" aria-label="Fil d'Ariane">
              <Link href="/">Accueil</Link>
              <span>/</span>
              <Link href="/remedes/">Remèdes</Link>
              <span>/</span>
              <Link href={`/remedes/${r.catSlug}/`}>{r.catLabel}</Link>
              <span>/</span>
              <span>{r.nom}</span>
            </nav>
            <div className="fiche-titre">
              <div>
                <div className="badges">
                  <span className="badge badge-amber">{r.catLabel}</span>
                  {r.partie && (
                    <span className="badge badge-night">{r.partie}</span>
                  )}
                  {r.chemo && (
                    <span className="badge badge-night">CT {r.chemo}</span>
                  )}
                </div>
                <h1>{r.nom}</h1>
                {r.nomLatin && <p className="latin">{r.nomLatin}</p>}
              </div>
              <Link href="/telecharger/" className="btn btn-amber">
                Ouvrir dans l&apos;app
              </Link>
            </div>
          </div>
        </section>

        <div className="wrap fiche-grid">
          <div>
            <div className="fiche-tools">
              <span className="muted">
                {blocs.length} section{blocs.length > 1 ? "s" : ""}
              </span>
              <ToutReplier />
            </div>
            {blocs.map((b) => (
              <Bloc
                key={b.key}
                cfg={b}
                valeur={r[b.key]}
                tous={tous}
                defs={r.defs}
              />
            ))}
            <p className="muted small">{SITE.avertissement}</p>
          </div>

          <aside className="fiche-side">
            <DownloadCard
              titre="Retrouvez cette fiche dans l'app"
              texte="Favoris, historique et recherche instantanée."
              qr={false}
            />
            {associes.length > 0 && (
              <div className="side-card">
                <h3 className="side-title">Remèdes associés</h3>
                <ul className="side-list">
                  {associes.map((a) => (
                    <li key={a.href}>
                      <Link href={a.href}>{a.nom}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}
