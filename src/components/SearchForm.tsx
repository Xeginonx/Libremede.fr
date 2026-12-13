// src\components\SearchForm.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Mode, Resultat } from "@/lib/mode";

const MODES: { id: Mode; label: string; placeholder: string }[] = [
  { id: "remede", label: "Remède", placeholder: "Lavande, menthe, camomille…" },
  {
    id: "symptome",
    label: "Symptôme",
    placeholder: "Stress, insomnie, nausées…",
  },
  {
    id: "propriete",
    label: "Propriété",
    placeholder: "Calmante, antispasmodique…",
  },
];

// Pastille de l'accueil : colorée selon le type (remède, symptôme, propriété)
export type Pastille = { label: string; q: string; mode: Mode; href?: string };

type Suggestion = {
  key: string;
  label: string;
  latin: string;
  sub: string;
  href: string;
};

// Un caractère -> un caractère, sans accent ni majuscule : les positions restent celles du texte d'origine
const simple = (t: string) =>
  [...t].map((c) => c.normalize("NFD").charAt(0).toLowerCase()).join("");

// Surligne les lettres qui correspondent à la saisie (sans tenir compte des accents ni des majuscules)
function Surligne({ texte, q }: { texte: string; q: string }) {
  const n = simple(q.trim());
  const i = n.length >= 2 ? simple(texte).indexOf(n) : -1;
  if (i < 0) return <>{texte}</>;
  const lettres = [...texte];
  return (
    <>
      {lettres.slice(0, i).join("")}
      <mark>{lettres.slice(i, i + n.length).join("")}</mark>
      {lettres.slice(i + n.length).join("")}
    </>
  );
}

// Remède : on propose des fiches. Symptôme / Propriété : on propose des termes.
function versSuggestions(items: Resultat[], mode: Mode): Suggestion[] {
  if (mode === "remede") {
    return items.slice(0, 6).map((r) => ({
      key: r.href,
      label: r.nom,
      latin: r.nomLatin,
      sub: r.catLabel,
      href: r.href,
    }));
  }
  const vus = new Map<string, string>();
  for (const r of items)
    if (r.indice) vus.set(r.indice.toLowerCase(), r.indice);
  return [...vus.values()].slice(0, 6).map((label) => ({
    key: label,
    label,
    latin: "",
    sub: "",
    href: `/recherche/?mode=${mode}&q=${encodeURIComponent(label)}`,
  }));
}

export function SearchForm({
  modeInitial = "remede",
  qInitial = "",
  pastilles = [],
  plat = false,
}: {
  modeInitial?: Mode;
  qInitial?: string;
  pastilles?: { mode: Mode; titre: string; items: Pastille[] }[];
  plat?: boolean;
}) {
  const [mode, setMode] = useState<Mode>(modeInitial);
  const [q, setQ] = useState(qInitial);
  const [items, setItems] = useState<Resultat[]>([]);
  const [ouvert, setOuvert] = useState(false);
  const champ = useRef<HTMLDivElement>(null);
  const courant = MODES.find((m) => m.id === mode) ?? MODES[0];

  // Suggestions pendant la frappe (200 ms après la dernière touche)
  useEffect(() => {
    const t = q.trim();
    if (t.length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const id = setTimeout(() => {
      fetch(`/api/search?mode=${mode}&q=${encodeURIComponent(t)}`, {
        signal: ctrl.signal,
      })
        .then((r) => (r.ok ? r.json() : []))
        .then((r: unknown) =>
          setItems(Array.isArray(r) ? (r as Resultat[]) : []),
        )
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [q, mode]);

  // Ferme la liste en cliquant ailleurs
  useEffect(() => {
    const hors = (e: MouseEvent) => {
      if (champ.current && !champ.current.contains(e.target as Node))
        setOuvert(false);
    };
    document.addEventListener("mousedown", hors);
    return () => document.removeEventListener("mousedown", hors);
  }, []);

  const sugg = versSuggestions(items, mode);

  return (
    <div className={plat ? "search-card search-flat" : "search-card"}>
      <div className="tabs" role="tablist" aria-label="Type de recherche">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={m.id === mode}
            className={m.id === mode ? `tab on m-${m.id}` : `tab m-${m.id}`}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <form action="/recherche/" method="get" className="search-row">
        <input type="hidden" name="mode" value={mode} />
        <div className="search-field" ref={champ}>
          <label className="sr-only" htmlFor="q">
            Rechercher
          </label>
          <input
            id="q"
            name="q"
            type="search"
            required
            minLength={2}
            maxLength={60}
            autoComplete="off"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOuvert(true);
            }}
            onFocus={() => setOuvert(true)}
            onKeyDown={(e) => e.key === "Escape" && setOuvert(false)}
            placeholder={courant.placeholder}
          />
          {ouvert && sugg.length > 0 && (
            <ul className="sugg" role="listbox" aria-label="Suggestions">
              {sugg.map((s) => (
                <li key={s.key} role="option" aria-selected="false">
                  <Link href={s.href} onClick={() => setOuvert(false)}>
                    <span className="sugg-main">
                      <span className="sugg-nom">
                        <Surligne texte={s.label} q={q} />
                      </span>
                      {s.latin && (
                        <em className="sugg-latin">
                          <Surligne texte={s.latin} q={q} />
                        </em>
                      )}
                    </span>
                    {s.sub && <small>{s.sub}</small>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="submit" className="btn btn-amber">
          Rechercher
        </button>
      </form>
      {pastilles.map(
        (g) =>
          g.mode === mode &&
          g.items.length > 0 && (
            <div key={g.mode} className="chips-group">
              <span className="chips-titre">Tendances · {g.titre}</span>
              <div className="chips-row">
                {g.items.map((p) => (
                  <Link
                    key={p.label}
                    href={
                      p.href ??
                      `/recherche/?mode=${p.mode}&q=${encodeURIComponent(p.q)}`
                    }
                    className={`pill m-${p.mode}`}
                  >
                    {p.label}
                  </Link>
                ))}
              </div>
            </div>
          ),
      )}
    </div>
  );
}
