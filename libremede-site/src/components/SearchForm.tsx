// src\components\SearchForm.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import type { Mode } from "@/lib/mode";

const MODES: { id: Mode; label: string; placeholder: string }[] = [
  { id: "remede", label: "Remède", placeholder: "Lavande, menthe, camomille…" },
  { id: "symptome", label: "Symptôme", placeholder: "Stress, insomnie, nausées…" },
  { id: "propriete", label: "Propriété", placeholder: "Calmante, antispasmodique…" },
];

export function SearchForm({
  modeInitial = "remede",
  qInitial = "",
  suggestions = [],
  sombre = false,
}: {
  modeInitial?: Mode;
  qInitial?: string;
  suggestions?: { label: string; mode: Mode }[];
  sombre?: boolean;
}) {
  const [mode, setMode] = useState<Mode>(modeInitial);
  const courant = MODES.find((m) => m.id === mode) ?? MODES[0];

  return (
    <div className={`search-card${sombre ? " search-dark" : ""}`}>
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
        <label className="sr-only" htmlFor="q">Rechercher</label>
        <input
          id="q"
          name="q"
          type="search"
          required
          minLength={2}
          maxLength={60}
          autoComplete="off"
          defaultValue={qInitial}
          placeholder={courant.placeholder}
        />
        <button type="submit" className="btn btn-amber">Rechercher</button>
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
