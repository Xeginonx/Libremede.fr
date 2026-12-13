// src\components\ContactForm.tsx
"use client";

import { useRef, useState } from "react";

// Mêmes types et mêmes règles que le formulaire de l'appli (app/(tabs)/contact.tsx)
const TYPES = [
  { key: "erreur", label: "Erreur / incohérence" },
  { key: "suggestion", label: "Suggestion" },
  { key: "question", label: "Question" },
  { key: "remerciement", label: "Remerciements" },
] as const;

const MIN = 10;
const MAX = 2000;

export function ContactForm({ dbUrl }: { dbUrl: string }) {
  const [type, setType] = useState<string>("");
  const [remede, setRemede] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [piege, setPiege] = useState(""); // champ invisible : seuls les robots le remplissent
  const [envoi, setEnvoi] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState(false);
  const ouvertA = useRef(Date.now());

  const ok = type !== "" && message.trim().length >= MIN && !envoi;

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!ok) return;
    setEnvoi(true);
    setErreur(false);
    try {
      // Robot probable (champ piège rempli, ou formulaire envoyé en moins de 3 s) : on fait semblant
      const robot = piege !== "" || Date.now() - ouvertA.current < 3000;
      if (!robot) {
        const res = await fetch(
          `${dbUrl.replace(/\/$/, "")}/messages_contact.json`,
          {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              type,
              remede: remede.trim() || null,
              message: message.trim().slice(0, MAX),
              email: email.trim() || null,
              ts: Date.now(),
            }),
          },
        );
        if (!res.ok) throw new Error(String(res.status));
      }
      setEnvoye(true);
    } catch {
      setErreur(true);
    } finally {
      setEnvoi(false);
    }
  }

  function recommencer() {
    setType("");
    setRemede("");
    setMessage("");
    setEmail("");
    setEnvoye(false);
    ouvertA.current = Date.now();
  }

  if (envoye) {
    return (
      <div className="contact-ok" role="status">
        <h2>Message envoyé</h2>
        <p className="muted">
          Merci pour votre retour, il nous aide à améliorer Libremède.
          {email.trim() ? " Nous vous répondrons si nécessaire." : ""}
        </p>
        <button type="button" className="btn btn-amber" onClick={recommencer}>
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={envoyer}>
      <p className="muted">
        Une erreur dans une fiche, une suggestion, une question ? Écrivez-nous,
        chaque retour compte.
      </p>

      <fieldset className="champ">
        <legend>Type de message *</legend>
        <div className="types" role="radiogroup">
          {TYPES.map((t) => (
            <button
              key={t.key}
              type="button"
              role="radio"
              aria-checked={type === t.key}
              className={
                type === t.key ? `type on t-${t.key}` : `type t-${t.key}`
              }
              onClick={() => setType(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="champ">
        <span>
          Remède concerné <small>(optionnel)</small>
        </span>
        <input
          value={remede}
          onChange={(e) => setRemede(e.target.value)}
          maxLength={120}
          placeholder="Ex : Lavande vraie, Magnésium bisglycinate…"
        />
      </label>

      <label className="champ">
        <span>
          Message * <small>(min. {MIN} caractères)</small>
        </span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={MAX}
          rows={6}
          placeholder="Décrivez l'erreur, la suggestion ou votre question…"
        />
        <small className="compte">{message.trim().length} caractères</small>
      </label>

      <label className="champ">
        <span>
          Votre email <small>(optionnel, pour vous répondre)</small>
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          maxLength={120}
          autoComplete="email"
          placeholder="votre@email.com"
        />
      </label>

      {/* Champ piège, invisible pour les personnes */}
      <div className="piege" aria-hidden="true">
        <label>
          Site web
          <input
            tabIndex={-1}
            autoComplete="off"
            value={piege}
            onChange={(e) => setPiege(e.target.value)}
          />
        </label>
      </div>

      {erreur && (
        <p className="contact-err" role="alert">
          Impossible d&apos;envoyer le message. Vérifiez votre connexion et
          réessayez.
        </p>
      )}
      <button type="submit" className="btn btn-amber" disabled={!ok}>
        {envoi ? "Envoi…" : "Envoyer"}
      </button>
    </form>
  );
}
