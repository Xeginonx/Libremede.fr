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

type Suggestion = { key: string; label: string; sub: string; href: string };

// Remède : on propose des fiches. Symptôme / Propriété : on propose des termes.
function versSuggestions(items: Resultat[], mode: Mode): Suggestion[] {
  if (mode === "remede") {
    return items
      .slice(0, 6)
      .map((r) => ({
        key: r.href,
        label: r.nom,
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
    sub: "",
    href: `/recherche/?mode=${mode}&q=${encodeURIComponent(label)}`,
  }));
}

export function SearchForm({
  modeInitial = "remede",
  qInitial = "",
  suggestions = [],
}: {
  modeInitial?: Mode;
  qInitial?: string;
  suggestions?: { label: string; mode: Mode }[];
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
    <div className="search-card">
      <div className="tabs" role="tablist" aria-label="Type de recherche">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={m.id === mode}
            className={m.id === mode ? "tab on" : "tab"}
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
                    <span>{s.label}</span>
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
      {suggestions.length > 0 && (
        <div className="chips-row">
          {suggestions.map((s) => (
            <Link
              key={s.label}
              href={`/recherche/?mode=${s.mode}&q=${encodeURIComponent(s.label)}`}
              className="chip-link"
            >
              {s.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
