import { useCallback, useEffect, useRef, useState } from "react";
import { closeDialog, isBackdropClick } from "../../lib/dialog.js";
import { isFlowOptedOut, setFlowOptOut } from "../../lib/flow.js";

const TOKEN_KEY = "flow-token";
const PERIODS = [
  { days: 7, label: "7 j" },
  { days: 30, label: "30 j" },
  { days: 90, label: "90 j" },
];

const PAGE_LABELS = {
  "/": "Accueil",
  "/a-propos": "À propos",
  "/certifications": "Certifications",
};

const ZONE_LABELS = {
  top: "Accueil — en-tête",
  about: "À propos",
  skills: "Compétences",
  experience: "Expérience",
  projects: "Projets",
  academics: "Formation",
  games: "Jeux",
  contact: "Contact",
  navigation: "Barre de navigation",
  "pied-de-page": "Pied de page",
  dialogue: "Fenêtres (CV, certificats, captures)",
  page: "Reste de la page",
};

const ERRORS = {
  401: "Code d'accès incorrect.",
  429: "Trop de tentatives. Réessayez dans un quart d'heure.",
  503: "Le code d'accès n'est pas encore configuré sur le serveur (secret FLOW_TOKEN).",
  network:
    "Serveur de statistiques injoignable. En local, lancez « npm run build » puis « npm start ».",
};

const dayFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const fullDayFormat = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const numberFormat = new Intl.NumberFormat("fr-FR");

function readToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
}

function storeToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // stockage indisponible : le code sera redemandé
  }
}

function formatDuration(seconds) {
  if (!seconds) return "—";
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return minutes ? `${minutes} min ${rest} s` : `${seconds} s`;
}

function pageLabel(path) {
  return PAGE_LABELS[path] ?? path;
}

function zoneLabel(path, zone) {
  const name = ZONE_LABELS[zone] ?? zone;
  return path === "/" ? name : `${pageLabel(path)} · ${name}`;
}

// ---------- Graphique : pages vues par jour ----------

function DailyChart({ daily }) {
  const [hovered, setHovered] = useState(null);
  const max = Math.max(1, ...daily.map((item) => item.pageviews));
  const ticks = [0, Math.floor((daily.length - 1) / 2), daily.length - 1];
  const point = hovered === null ? null : daily[hovered];

  return (
    <figure className="flow-chart">
      <figcaption className="flow-panel-title">Pages vues par jour</figcaption>
      <div className="flow-chart-plot" onMouseLeave={() => setHovered(null)}>
        <span className="flow-chart-max" aria-hidden="true">
          {numberFormat.format(max)}
        </span>
        <div className="flow-chart-bars" style={{ "--count": daily.length }}>
          {daily.map((item, index) => (
            <div
              key={item.day}
              className={`flow-chart-col ${hovered === index ? "is-hovered" : ""}`}
              onMouseEnter={() => setHovered(index)}
            >
              <span
                className="flow-chart-bar"
                style={{ height: `${(item.pageviews / max) * 100}%` }}
              />
            </div>
          ))}
        </div>
        {point && (
          <div
            className={`flow-tooltip ${
              hovered / daily.length > 0.66 ? "is-left" : hovered / daily.length < 0.34 ? "is-right" : ""
            }`}
            style={{ left: `${((hovered + 0.5) / daily.length) * 100}%` }}
            role="presentation"
          >
            <strong>{fullDayFormat.format(new Date(point.day))}</strong>
            <span>
              {numberFormat.format(point.pageviews)} page{point.pageviews > 1 ? "s" : ""} vue
              {point.pageviews > 1 ? "s" : ""}
            </span>
            <span>
              {numberFormat.format(point.visitors)} visiteur{point.visitors > 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>
      <div className="flow-chart-axis" aria-hidden="true">
        {[...new Set(ticks)].map((index) => (
          <span key={index} style={{ left: `${((index + 0.5) / daily.length) * 100}%` }}>
            {dayFormat.format(new Date(daily[index].day))}
          </span>
        ))}
      </div>
      <details className="flow-table">
        <summary>Voir les données en tableau</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">Jour</th>
              <th scope="col">Pages vues</th>
              <th scope="col">Visiteurs</th>
            </tr>
          </thead>
          <tbody>
            {[...daily].reverse().map((item) => (
              <tr key={item.day}>
                <td>{fullDayFormat.format(new Date(item.day))}</td>
                <td>{numberFormat.format(item.pageviews)}</td>
                <td>{numberFormat.format(item.visitors)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}

// ---------- Classements ----------

function RankList({ title, items, empty = "Aucune donnée sur la période." }) {
  const max = Math.max(1, ...items.map((item) => item.count));
  return (
    <section className="flow-panel">
      <h3 className="flow-panel-title">{title}</h3>
      {items.length === 0 ? (
        <p className="flow-empty">{empty}</p>
      ) : (
        <ol className="flow-rank">
          {items.map((item) => (
            <li key={item.key}>
              <div className="flow-rank-text">
                <span className="flow-rank-label">{item.label}</span>
                {item.hint && <span className="flow-rank-hint">{item.hint}</span>}
              </div>
              <span className="flow-rank-value">{numberFormat.format(item.count)}</span>
              <span className="flow-rank-track" aria-hidden="true">
                <span style={{ width: `${(item.count / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

// ---------- Tableau de bord ----------

export default function FlowDashboard({ onClosed }) {
  const dialogRef = useRef(null);
  const [token, setToken] = useState(readToken);
  const [draft, setDraft] = useState("");
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState(token ? "loading" : "locked");
  const [error, setError] = useState("");
  const [optedOut, setOptedOut] = useState(isFlowOptedOut);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    const handleClose = () => onClosed();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClosed]);

  const load = useCallback(async (accessToken, period) => {
    setStatus("loading");
    setError("");
    try {
      const response = await fetch(`/api/flow/stats?days=${period}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });
      if (!response.ok) {
        if (response.status === 401) {
          storeToken("");
          setToken("");
        }
        setError(ERRORS[response.status] ?? ERRORS.network);
        setStatus(response.status === 401 ? "locked" : "error");
        return;
      }
      setStats(await response.json());
      setStatus("ready");
    } catch {
      setError(ERRORS.network);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    if (token) load(token, days);
  }, [token, days, load]);

  function unlock(event) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    storeToken(value);
    setToken(value);
    setDraft("");
    // Par défaut, les visites du propriétaire ne sont plus comptées sur ce navigateur.
    if (!isFlowOptedOut()) {
      setFlowOptOut(true);
      setOptedOut(true);
    }
  }

  function lock() {
    storeToken("");
    setToken("");
    setStats(null);
    setStatus("locked");
  }

  function toggleOptOut(event) {
    setFlowOptOut(event.target.checked);
    setOptedOut(event.target.checked);
  }

  const totals = stats?.totals;
  const kpis = totals
    ? [
        { label: "Visites", value: numberFormat.format(totals.visits), hint: "sessions" },
        { label: "Visiteurs uniques", value: numberFormat.format(totals.visitors), hint: "par jour, cumulés" },
        { label: "Pages vues", value: numberFormat.format(totals.pageviews) },
        { label: "Clics", value: numberFormat.format(totals.clicks) },
        { label: "Durée moyenne", value: formatDuration(totals.avgDuration), hint: "par page vue" },
        { label: "Défilement moyen", value: totals.avgScroll ? `${totals.avgScroll} %` : "—" },
      ]
    : [];

  return (
    <dialog
      ref={dialogRef}
      className="cert-dialog flow-dialog"
      closedby="any"
      aria-labelledby="flow-title"
      data-flow-ignore=""
      onCancel={(event) => {
        event.preventDefault();
        closeDialog(dialogRef.current);
      }}
      onClick={(event) => {
        if (isBackdropClick(event, dialogRef.current)) closeDialog(dialogRef.current);
      }}
    >
      <header className="flow-head">
        <div>
          <p className="cert-dialog-eyebrow">Mesure d'audience anonyme</p>
          <h2 id="flow-title">flow</h2>
        </div>
        <div className="flow-head-actions">
          {token && (
            <>
              <div className="flow-periods" role="group" aria-label="Période">
                {PERIODS.map((period) => (
                  <button
                    key={period.days}
                    type="button"
                    className={days === period.days ? "is-active" : ""}
                    aria-pressed={days === period.days}
                    onClick={() => setDays(period.days)}
                  >
                    {period.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => load(token, days)}
                disabled={status === "loading"}
              >
                Actualiser
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={lock}>
                Verrouiller
              </button>
            </>
          )}
          <button
            type="button"
            className="resume-close"
            onClick={() => closeDialog(dialogRef.current)}
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
      </header>

      {status === "locked" && (
        <form className="flow-lock" onSubmit={unlock}>
          <label className="field">
            <span>Code d'accès</span>
            <input
              type="password"
              autoComplete="current-password"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              autoFocus
            />
          </label>
          {error && <p className="flow-error">{error}</p>}
          <button type="submit" className="btn btn-primary">
            Ouvrir le tableau de bord
          </button>
        </form>
      )}

      {status === "loading" && !stats && <p className="flow-empty">Chargement…</p>}

      {status === "error" && (
        <div className="flow-lock">
          <p className="flow-error">{error}</p>
          <button type="button" className="btn btn-ghost" onClick={() => load(token, days)}>
            Réessayer
          </button>
        </div>
      )}

      {stats && status !== "locked" && (
        <div className={`flow-body ${status === "loading" ? "is-loading" : ""}`}>
          <ul className="flow-kpis">
            {kpis.map((kpi) => (
              <li key={kpi.label}>
                <span className="flow-kpi-label">{kpi.label}</span>
                <strong>{kpi.value}</strong>
                {kpi.hint && <span className="flow-kpi-hint">{kpi.hint}</span>}
              </li>
            ))}
          </ul>

          <DailyChart daily={stats.daily} />

          <div className="flow-grid">
            <RankList
              title="Zones les plus cliquées"
              items={stats.zones.map((item) => ({
                key: `${item.path}-${item.zone}`,
                label: zoneLabel(item.path, item.zone),
                count: item.count,
              }))}
            />
            <RankList
              title="Éléments les plus cliqués"
              items={stats.elements.map((item) => ({
                key: `${item.path}-${item.zone}-${item.label}`,
                label: item.label,
                hint: zoneLabel(item.path, item.zone),
                count: item.count,
              }))}
            />
            <RankList
              title="Pages les plus vues"
              items={stats.pages.map((item) => ({
                key: item.path,
                label: pageLabel(item.path),
                hint: item.path,
                count: item.count,
              }))}
            />
            <RankList
              title="Provenance des visites"
              items={stats.referrers.map((item) => ({
                key: item.source,
                label: item.source,
                count: item.count,
              }))}
            />
            <RankList
              title="Appareils"
              items={stats.devices.map((item) => ({
                key: item.device,
                label: item.device.charAt(0).toUpperCase() + item.device.slice(1),
                count: item.count,
              }))}
            />
          </div>

          <footer className="flow-foot">
            <label className="flow-optout">
              <input type="checkbox" checked={optedOut} onChange={toggleOptOut} />
              Ne pas compter mes propres visites sur ce navigateur
            </label>
            <p>
              Sans cookie ni adresse IP conservée · Do Not Track respecté · données gardées 13 mois.
            </p>
          </footer>
        </div>
      )}
    </dialog>
  );
}
