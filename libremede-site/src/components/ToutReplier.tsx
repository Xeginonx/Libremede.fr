// src\components\ToutReplier.tsx
"use client";

import { useState } from "react";

export function ToutReplier() {
  const [ouvert, setOuvert] = useState(true);
  return (
    <button
      type="button"
      className="link-btn"
      onClick={() => {
        document
          .querySelectorAll<HTMLDetailsElement>("details.bloc")
          .forEach((d) => (d.open = !ouvert));
        setOuvert(!ouvert);
      }}
    >
      {ouvert ? "Tout replier" : "Tout déplier"}
    </button>
  );
}
