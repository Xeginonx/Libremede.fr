// src\components\Bloc.tsx
// Bloc de fiche "bandeau teinté", repliable (balise <details>, sans JavaScript).
import Link from "next/link";
import type { BlocCfg } from "@/config/blocs";
import type { PublicRemede } from "@/lib/remedes";
import { asList, asText, trouverParNom } from "@/lib/remedes";

export function Bloc({
  cfg,
  valeur,
  tous,
  defs = {},
}: {
  cfg: BlocCfg;
  valeur: string | string[];
  tous: PublicRemede[];
  defs?: Record<string, string>;
}) {
  const items = asList(valeur);
  if (items.length === 0) return null;

  return (
    <details
      className={`bloc${cfg.alerte ? " bloc-alerte" : ""}`}
      open
      style={{ ["--accent" as string]: cfg.accent }}
    >
      <summary>
        <span className="bloc-tile">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={cfg.icon} />
          </svg>
        </span>
        <span className="bloc-label">{cfg.label}</span>
        <span className="bloc-chev" aria-hidden="true">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </summary>
      <div className="bloc-body">
        {cfg.type === "text" && <p className="bloc-text">{asText(valeur)}</p>}
        {cfg.type === "chips" &&
          cfg.key === "proprietes" &&
          Object.keys(defs).length > 0 && (
            <>
              <dl className="defs">
                {items
                  .filter((x) => defs[x])
                  .map((x) => (
                    <div key={x} className="def">
                      <dt>{x}</dt>
                      <dd>{defs[x]}</dd>
                    </div>
                  ))}
              </dl>
              {items.some((x) => !defs[x]) && (
                <div className="chips">
                  {items
                    .filter((x) => !defs[x])
                    .map((x) => (
                      <span key={x} className="chip">
                        {x}
                      </span>
                    ))}
                </div>
              )}
            </>
          )}
        {cfg.type === "chips" &&
          !(cfg.key === "proprietes" && Object.keys(defs).length > 0) && (
            <div className="chips">
              {items.map((x) => (
                <span key={x} className="chip">
                  {x}
                </span>
              ))}
            </div>
          )}
        {cfg.type === "synergies" && (
          <div className="chips">
            {items.map((nom) => {
              const cible = trouverParNom(tous, nom);
              return cible ? (
                <Link key={nom} href={cible.href} className="chip chip-lien">
                  {nom}
                </Link>
              ) : (
                <span key={nom} className="chip">
                  {nom}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </details>
  );
}
