// src\components\Header.tsx
import Link from "next/link";
import { SITE } from "@/config/site";

export function Logo({ taille = 42 }: { taille?: number }) {
  return (
    // Fichier à déposer dans /public/logo.png
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.png"
      alt={SITE.nom}
      width={taille}
      height={taille}
      className="logo-img"
    />
  );
}

const Fleche = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
  </svg>
);

export function Header({
  actif,
}: {
  actif?: "recherche" | "remedes" | "app" | "contact";
}) {
  return (
    <header className="site-header">
      <div className="wrap header-in">
        <Link href="/" className="brand" aria-label={`${SITE.nom}, accueil`}>
          <Logo />
          <span>{SITE.nom}</span>
        </Link>
        <nav aria-label="Navigation principale" className="nav">
          <Link
            href="/recherche/"
            className={actif === "recherche" ? "on" : ""}
          >
            Rechercher
          </Link>
          <Link href="/remedes/" className={actif === "remedes" ? "on" : ""}>
            Remèdes
          </Link>
          <Link href="/telecharger/" className={actif === "app" ? "on" : ""}>
            L&apos;application
          </Link>
          <Link href="/contact/" className={actif === "contact" ? "on" : ""}>
            Contact
          </Link>
        </nav>
        <Link href="/telecharger/" className="btn btn-amber btn-sm">
          <Fleche />
          <span className="hide-sm">Télécharger l&apos;app</span>
          <span className="show-sm">App</span>
        </Link>
      </div>
    </header>
  );
}
