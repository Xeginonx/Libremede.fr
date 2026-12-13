// src\components\Footer.tsx
import Link from "next/link";
import { SITE } from "@/config/site";
import { Logo } from "./Header";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-in">
        <div className="brand brand-foot">
          <Logo taille={36} />
          <span>{SITE.nom}</span>
        </div>
        <nav aria-label="Pied de page" className="foot-nav">
          <Link href="/remedes/">Remèdes</Link>
          <Link href="/recherche/">Rechercher</Link>
          <Link href="/telecharger/">L&apos;application</Link>
          <Link href="/contact/">Contact</Link>
        </nav>
        <span className="foot-note">
          {SITE.avertissement} · © {SITE.domaine}
        </span>
      </div>
    </footer>
  );
}
