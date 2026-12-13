// src\app\remedes\[cat]\page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { categories, chargerRemedes } from "@/lib/remedes";

export const dynamicParams = false;

export async function generateStaticParams() {
  return categories(await chargerRemedes()).map((c) => ({ cat: c.slug }));
}

type Props = { params: Promise<{ cat: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cat } = await params;
  const c = categories(await chargerRemedes()).find((x) => x.slug === cat);
  return { title: c ? c.label : "Catégorie" };
}

export default async function Categorie({ params }: Props) {
  const { cat } = await params;
  const tous = await chargerRemedes();
  const c = categories(tous).find((x) => x.slug === cat);
  if (!c) notFound();
  const liste = tous.filter((r) => r.catSlug === cat);

  return (
    <>
      <Header actif="remedes" />
      <main className="wrap page-simple">
        <nav className="crumbs" aria-label="Fil d'Ariane">
          <Link href="/">Accueil</Link>
          <span>/</span>
          <Link href="/remedes/">Remèdes</Link>
          <span>/</span>
          <span>{c.label}</span>
        </nav>
        <h1>{c.label}</h1>
        <p className="muted">
          {c.count} remède{c.count > 1 ? "s" : ""}
        </p>
        <ul className="list">
          {liste.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="row-card">
                <span className="row-main">
                  <span className="row-name">{r.nom}</span>
                  {r.nomLatin && <span className="row-latin">{r.nomLatin}</span>}
                </span>
                {r.partie && (
                  <span className="row-side">
                    <span className="badge badge-soft">{r.partie}</span>
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </>
  );
}
