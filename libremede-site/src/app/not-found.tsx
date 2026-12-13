// src\app\not-found.tsx
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap page-simple">
        <h1>Page introuvable</h1>
        <p className="muted">Cette fiche n&apos;existe pas ou n&apos;est pas encore publiée.</p>
        <Link href="/remedes/" className="btn btn-amber">Voir les remèdes</Link>
      </main>
      <Footer />
    </>
  );
}
