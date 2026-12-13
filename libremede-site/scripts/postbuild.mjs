// scripts\postbuild.mjs
// Écrit out/_headers (en-têtes Cloudflare Pages) après le build.
// Tant que NEXT_PUBLIC_INDEXABLE n'est pas "true", on ajoute X-Robots-Tag: noindex.
import { writeFileSync, mkdirSync } from "node:fs";

const indexable = process.env.NEXT_PUBLIC_INDEXABLE === "true";

const securite = [
  "  X-Content-Type-Options: nosniff",
  "  Referrer-Policy: strict-origin-when-cross-origin",
  "  X-Frame-Options: DENY",
];
const robots = indexable ? [] : ["  X-Robots-Tag: noindex, nofollow, noarchive"];

mkdirSync("out", { recursive: true });
writeFileSync("out/_headers", `/*\n${[...securite, ...robots].join("\n")}\n`);

console.log(
  indexable
    ? "_headers écrit — site INDEXABLE"
    : "_headers écrit — robots BLOQUÉS (noindex + robots.txt Disallow)",
);
