// src\app\recherche\page.tsx
import type { Metadata } from "next";
import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchResults } from "@/components/SearchResults";

export const metadata: Metadata = { title: "Rechercher un remède" };

export default function Recherche() {
  return (
    <>
      <Header actif="recherche" />
      <main className="wrap page-simple">
        <h1>Rechercher</h1>
        <Suspense fallback={null}>
          <SearchResults />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
