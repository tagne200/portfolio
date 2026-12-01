import { Link } from "../../lib/router.jsx";
import { closeDialog, isBackdropClick } from "../../lib/dialog.js";
import CertificationSeal from "./CertificationSeal.jsx";

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(isoDate) {
  return dateFormat.format(new Date(isoDate));
}

export default function CertificationDialog({ dialogRef, certification, domain, mode }) {
  const isPreview = mode === "preview";

  function close() {
    closeDialog(dialogRef.current);
  }

  function handleCancel(event) {
    event.preventDefault();
    close();
  }

  function handleBackdropClick(event) {
    if (isBackdropClick(event, dialogRef.current)) close();
  }

  return (
    <dialog
      ref={dialogRef}
      className={`cert-dialog ${isPreview ? "is-preview" : ""}`}
      closedby="any"
      aria-labelledby="cert-dialog-title"
      onCancel={handleCancel}
      onClick={handleBackdropClick}
      style={domain ? { "--accent": domain.accent } : undefined}
    >
      {certification && (
        <>
          <header className="cert-dialog-head">
            <CertificationSeal className="cert-seal" />
            <div>
              <p className="cert-dialog-eyebrow">
                {isPreview ? "Aperçu du document" : certification.kind ?? "Certificat de réussite"}
              </p>
              <h2 id="cert-dialog-title">{certification.title}</h2>
            </div>
            <button type="button" className="resume-close" onClick={close} aria-label="Fermer">
              ✕
            </button>
          </header>

          {isPreview ? (
            <figure className="cert-dialog-preview">
              <img
                key={certification.preview}
                src={certification.preview}
                width={certification.previewSize?.[0] ?? 1400}
                height={certification.previewSize?.[1] ?? 990}
                alt={`${certification.kind ?? "Certificat"} « ${certification.title} » délivré par ${certification.issuer} à ${certification.holder}`}
              />
              {certification.birthDateRedacted && (
                <figcaption>Date de naissance masquée par souci de confidentialité.</figcaption>
              )}
            </figure>
          ) : (
            <>
              <dl className="cert-dialog-facts">
                <div>
                  <dt>Délivré par</dt>
                  <dd>{certification.issuer}</dd>
                </div>
                {certification.issued && (
                  <div>
                    <dt>Date d'obtention</dt>
                    <dd>{formatDate(certification.issued)}</dd>
                  </div>
                )}
                <div>
                  <dt>Titulaire</dt>
                  <dd>{certification.holder}</dd>
                </div>
                {certification.number && (
                  <div>
                    <dt>N° de certificat</dt>
                    <dd className="cert-dialog-number">{certification.number}</dd>
                  </div>
                )}
                <div>
                  <dt>Domaine</dt>
                  <dd>{domain?.label}</dd>
                </div>
              </dl>

              <div className="tag-row">
                {certification.skills.map((skill) => (
                  <span key={skill} className="tag">
                    {skill}
                  </span>
                ))}
              </div>
            </>
          )}

          <footer className="cert-dialog-actions">
            {isPreview && (
              <a
                className="btn btn-primary"
                href={certification.preview}
                target="_blank"
                rel="noreferrer"
              >
                Ouvrir en grand
              </a>
            )}
            <Link
              href="/#contact"
              className={`btn ${isPreview ? "btn-ghost" : "btn-primary"}`}
              onClick={() => dialogRef.current.close()}
            >
              Demander l'original
            </Link>
            <button type="button" className="btn btn-ghost" onClick={close}>
              Fermer
            </button>
          </footer>
        </>
      )}
    </dialog>
  );
}
