// src\components\SearchResults.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SearchForm, type Pastille } from "./SearchForm";
import type { Mode } from "@/lib/mode";
import { modeValide, type Resultat } from "@/lib/mode";

type Etat =
  | { s: "vide" }
  | { s: "charge" }
  | { s: "ok"; items: Resultat[] }
  | { s: "erreur" };

type Cat = { slug: string; label: string; count: number };

export function SearchResults({
  pastilles = [],
  categories = [],
}: {
  pastilles?: { mode: Mode; titre: string; items: Pastille[] }[];
  categories?: Cat[];
}) {
  const params = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const mode = modeValide(params.get("mode"));
  const [etat, setEtat] = useState<Etat>({ s: "vide" });

  useEffect(() => {
    if (q.length < 2) {
      setEtat({ s: "vide" });
      return;
    }
    const ctrl = new AbortController();
    setEtat({ s: "charge" });
    fetch(`/api/search?mode=${mode}&q=${encodeURIComponent(q)}`, {
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((items: Resultat[]) => setEtat({ s: "ok", items }))
      .catch((e) => {
        if (e?.name !== "AbortError") setEtat({ s: "erreur" });
      });
    return () => ctrl.abort();
  }, [q, mode]);

  return (
    <>
      <SearchForm
        key={`${mode}-${q}`}
        modeInitial={mode}
        qInitial={q}
        pastilles={etat.s === "vide" ? pastilles : []}
      />
      {etat.s === "vide" && categories.length > 0 && (
        <section className="parcourir">
          <div className="section-head">
            <h2>Ou parcourez par catégorie</h2>
            <Link href="/remedes/" className="more">
              Tout voir
            </Link>
          </div>
          <div className="cat-grid">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/remedes/${c.slug}/`}
                className="cat-card"
              >
                <span className="cat-name">{c.label}</span>
                <span className="cat-count">
                  {c.count} remède{c.count > 1 ? "s" : ""}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
      <div className="results" aria-live="polite">
        {etat.s === "charge" && <p className="muted">Recherche…</p>}
        {etat.s === "erreur" && (
          <p className="muted">
            La recherche est momentanément indisponible. Réessayez dans un
            instant.
          </p>
        )}
        {etat.s === "ok" && etat.items.length === 0 && (
          <p className="muted">Aucun résultat pour « {q} ».</p>
        )}
        {etat.s === "ok" && etat.items.length > 0 && (
          <>
            <p className="muted">
              {etat.items.length} résultat{etat.items.length > 1 ? "s" : ""}
              {etat.items.length >= 20
                ? " (les 20 premiers, affinez votre recherche)"
                : ""}
            </p>
            <ul className="list">
              {etat.items.map((r) => (
                <li key={r.href}>
                  <Link href={r.href} className="row-card">
                    <span className="row-main">
                      <span className="row-name">{r.nom}</span>
                      {r.nomLatin && (
                        <span className="row-latin">{r.nomLatin}</span>
                      )}
                    </span>
                    <span className="row-side">
                      {r.indice && <span className="hint">{r.indice}</span>}
                      <span className="badge">{r.catLabel}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
