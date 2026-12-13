// src\components\DownloadCard.tsx
// Encart de téléchargement Google Play + QR code + note de l'app.
import QRCode from "qrcode";
import { SITE } from "@/config/site";

const Etoile = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="#EDA64F" aria-hidden="true">
    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
  </svg>
);

export function PlayBadge() {
  return (
    <a href={SITE.playUrl} className="play" aria-label="Disponible sur Google Play" rel="noopener">
      <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 2.8v18.4c0 .5.5.8.9.5l15-9.2c.4-.2.4-.8 0-1L4.9 2.3c-.4-.3-.9 0-.9.5z" fill="#EDA64F" />
      </svg>
      <span className="play-txt">
        <small>DISPONIBLE SUR</small>
        <strong>Google Play</strong>
      </span>
    </a>
  );
}

export async function DownloadCard({
  titre = "Libremède dans votre poche",
  texte = "Favoris, historique et recherche instantanée, où que vous soyez.",
  qr = true,
}: {
  titre?: string;
  texte?: string;
  qr?: boolean;
}) {
  const svg = qr
    ? await QRCode.toString(SITE.playUrl, {
        type: "svg",
        margin: 0,
        color: { dark: "#003F39", light: "#FFFFFF" },
      })
    : null;

  return (
    <div className="dl-card">
      <h3>{titre}</h3>
      <p>{texte}</p>
      <div className="dl-row">
        <PlayBadge />
        {svg && (
          <div className="qr" title="Scanner avec le téléphone">
            <div className="qr-img" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg }} />
            <span>Scanner</span>
          </div>
        )}
      </div>
      <div className="dl-foot">
        {SITE.note ? (
          <span className="note">
            <Etoile />
            {SITE.note.valeur} · {SITE.note.avis} avis
          </span>
        ) : (
          <span />
        )}
        <a href={SITE.playUrl} rel="noopener">Noter l&apos;app</a>
      </div>
    </div>
  );
}
