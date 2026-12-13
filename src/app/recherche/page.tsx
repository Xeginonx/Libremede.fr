// src\app\recherche\page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchResults } from "@/components/SearchResults";
import { categories, chargerRemedes } from "@/lib/remedes";
import { pastillesTendances, tendances } from "@/lib/tendances";

export const metadata: Metadata = { title: "Rechercher un remède" };

export default async function Recherche() {
  const [remedes, tend] = await Promise.all([
    chargerRemedes(),
    tendances(process.env),
  ]);
  const cats = categories(remedes).map((c) => ({
    slug: c.slug,
    label: c.label,
    count: c.count,
  }));
  // Mêmes tendances que l'accueil et que l'appli
  const pastilles = pastillesTendances(tend, remedes);
  return (
    <>
      <Header actif="recherche" />
      <main className="wrap page-simple">
        <h1>Rechercher</h1>
        <Suspense fallback={null}>
          <SearchResults pastilles={pastilles} categories={cats} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
