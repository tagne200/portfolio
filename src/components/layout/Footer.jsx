import { lazy, Suspense, useState } from "react";
import { PROFILE } from "../../data/placeholderContent.js";

// Chargé seulement au premier clic : les visiteurs ne téléchargent pas le tableau de bord.
const FlowDashboard = lazy(() => import("../widgets/FlowDashboard.jsx"));

export default function Footer() {
  const [flowOpen, setFlowOpen] = useState(false);

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="footer-signature">{PROFILE.signature}</p>
          <p className="footer-note">
            Conçu et développé avec React + Vite — {new Date().getFullYear()}
            <button
              type="button"
              className="flow-trigger"
              onClick={() => setFlowOpen(true)}
              aria-haspopup="dialog"
              data-flow-ignore=""
            >
              flow
            </button>
          </p>
          {flowOpen && (
            <Suspense fallback={null}>
              <FlowDashboard onClosed={() => setFlowOpen(false)} />
            </Suspense>
          )}
        </div>
        <div className="footer-links">
          {PROFILE.socials.map((social) => (
            <a key={social.label} href={social.url} target="_blank" rel="noreferrer">
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
