// src\app\telecharger\page.tsx
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { DownloadCard } from "@/components/DownloadCard";

export const metadata: Metadata = { title: "Télécharger l'application" };

const ETAPES = [
  "Ouvrez la page Libremède sur Google Play (ou scannez le QR code avec votre téléphone).",
  "Installez l'application, gratuitement.",
  "Cherchez un remède, un symptôme ou une propriété, et gardez vos fiches en favoris.",
];

const ATOUTS = [
  {
    t: "Recherche en trois temps",
    d: "Par remède, par symptôme ou par propriété.",
  },
  { t: "Favoris", d: "Retrouvez vos fiches en un geste." },
  { t: "Historique", d: "Revenez aux fiches consultées récemment." },
  {
    t: "Deux thèmes de couleurs",
    d: "Choisissez l'ambiance qui vous convient.",
  },
];

export default function Telecharger() {
  return (
    <>
      <Header actif="app" />
      <main>
        <section className="hero hero-compact">
          <div className="wrap hero-in">
            <div className="hero-main">
              <p className="eyebrow">Application Android</p>
              <h1>Libremède dans votre poche</h1>
              <p className="lead">
                Toutes les fiches, où que vous soyez, avec vos favoris et votre
                historique.
              </p>
            </div>
            <aside className="hero-side">
              <DownloadCard
                titre="Télécharger"
                texte="Gratuit sur Google Play."
              />
            </aside>
          </div>
        </section>

        <section className="wrap section">
          <h2>Comment ça marche</h2>
          <ol className="steps">
            {ETAPES.map((e, i) => (
              <li key={e}>
                <span className="step-n">{i + 1}</span>
                <span>{e}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="wrap section">
          <h2>Dans l&apos;application</h2>
          <div className="atouts">
            {ATOUTS.map((a) => (
              <div key={a.t} className="atout">
                <strong>{a.t}</strong>
                <span>{a.d}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
