// src\app\remedes\page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { categories, chargerRemedes } from "@/lib/remedes";

export const metadata: Metadata = { title: "Remèdes par catégorie" };

export default async function Remedes() {
  const cats = categories(await chargerRemedes());
  return (
    <>
      <Header actif="remedes" />
      <main className="wrap page-simple">
        <h1>Remèdes</h1>
        <p className="muted">Choisissez une catégorie, ou utilisez la recherche.</p>
        <div className="cat-grid">
          {cats.map((c) => (
            <Link key={c.slug} href={`/remedes/${c.slug}/`} className="cat-card">
              <span className="cat-name">{c.label}</span>
              <span className="cat-count">
                {c.count} remède{c.count > 1 ? "s" : ""}
              </span>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
