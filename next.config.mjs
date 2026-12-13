// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Site statique : les pages sont générées au build depuis Firebase,
  // aucune donnée brute n'est publiée (pas de JSON, pas d'API de listing).
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
