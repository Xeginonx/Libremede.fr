// src\app\layout.tsx
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(`https://${SITE.domaine}`),
  title: {
    default: `${SITE.nom} — ${SITE.slogan}`,
    template: `%s — ${SITE.nom}`,
  },
  description: SITE.description,
  // Robots bloqués tant que NEXT_PUBLIC_INDEXABLE n'est pas "true"
  robots: SITE.indexable
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#003F39" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
