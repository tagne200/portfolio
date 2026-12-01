// Traceur de la mesure d'audience « flow » (voir server/flow.mjs).
// Sans cookie ni identifiant durable : un identifiant de session aléatoire vit le temps de l'onglet.
// Respecte Do Not Track et Global Privacy Control, et reste inactif en développement.

const ENDPOINT = "/api/flow/event";
const INTERACTIVE = "a, button, summary, [role='button'], [data-flow]";
const IGNORED = "[data-flow-ignore], input, textarea, select";

const enabled =
  typeof window !== "undefined" &&
  (import.meta.env.PROD || import.meta.env.VITE_FLOW_DEV === "true") &&
  navigator.doNotTrack !== "1" &&
  window.doNotTrack !== "1" &&
  navigator.globalPrivacyControl !== true;

function sessionId() {
  try {
    let id = sessionStorage.getItem("flow-sid");
    if (!id) {
      id = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
      sessionStorage.setItem("flow-sid", id);
    }
    return id;
  } catch {
    // Stockage bloqué : identifiant propre à ce chargement de page.
    sessionId.fallback ??= Math.random().toString(36).slice(2, 14);
    return sessionId.fallback;
  }
}

const OPT_OUT_KEY = "flow-optout";

/** Vrai si ce navigateur a demandé à ne pas être compté (réglage du tableau de bord). */
export function isFlowOptedOut() {
  try {
    return localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

export function setFlowOptOut(value) {
  try {
    if (value) localStorage.setItem(OPT_OUT_KEY, "1");
    else localStorage.removeItem(OPT_OUT_KEY);
  } catch {
    // stockage indisponible : réglage non mémorisé
  }
}

function send(payload) {
  if (isFlowOptedOut()) return;
  const body = JSON.stringify({ ...payload, sid: sessionId() });
  try {
    if (navigator.sendBeacon?.(ENDPOINT, new Blob([body], { type: "application/json" }))) return;
  } catch {
    // on tente fetch ci-dessous
  }
  fetch(ENDPOINT, {
    method: "POST",
    body,
    keepalive: true,
    headers: { "Content-Type": "application/json" },
  }).catch(() => {});
}

// ---------- Pages vues, durée et défilement ----------

let currentPath = null;
let pageviewId = "";
let pageStart = 0;
let visibleSince = 0;
let visibleTime = 0;
let maxScroll = 0;
let firstView = true;

function scrollPercent() {
  const doc = document.documentElement;
  const scrollable = doc.scrollHeight - window.innerHeight;
  if (scrollable <= 0) return 100;
  return Math.round((window.scrollY / scrollable) * 100);
}

// Envoie la durée visible cumulée de la page courante : le serveur garde la plus grande
// valeur reçue pour chaque page vue (`pv`), même si l'onglet a été masqué plusieurs fois.
function flushLeave() {
  if (!currentPath || !pageStart) return;
  if (visibleSince) visibleTime += Date.now() - visibleSince;
  visibleSince = document.visibilityState === "visible" ? Date.now() : 0;
  const duration = Math.round(visibleTime / 1000);
  if (duration > 0) {
    send({ type: "leave", path: currentPath, pv: pageviewId, duration, scroll: maxScroll });
  }
}

export function trackPageview(pathname) {
  if (!enabled || pathname === currentPath) return;
  flushLeave();
  currentPath = pathname;
  pageviewId = Math.random().toString(36).slice(2, 14);
  pageStart = Date.now();
  visibleSince = document.visibilityState === "visible" ? pageStart : 0;
  visibleTime = 0;
  maxScroll = 0;
  send({
    type: "pageview",
    path: pathname,
    pv: pageviewId,
    ref: firstView ? document.referrer : "",
    vw: window.innerWidth,
  });
  firstView = false;
}

// ---------- Clics ----------

function labelOf(element) {
  const text =
    element.dataset.flow ||
    element.getAttribute("aria-label") ||
    element.getAttribute("title") ||
    element.textContent;
  const label = (text || "").replace(/\s+/g, " ").trim();
  if (label) return label.slice(0, 80);
  const href = element.getAttribute("href");
  return href ? href.slice(0, 80) : "";
}

function zoneOf(element) {
  const zone = element.closest("[data-flow-zone], section[id], header, footer, dialog");
  if (!zone) return "page";
  if (zone.dataset.flowZone) return zone.dataset.flowZone;
  if (zone.id) return zone.id;
  if (zone.tagName === "DIALOG") return "dialogue";
  return zone.tagName.toLowerCase() === "header" ? "navigation" : "pied-de-page";
}

function onClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  const element = target?.closest(INTERACTIVE);
  if (!element || element.closest(IGNORED)) return;
  const label = labelOf(element);
  if (label) send({ type: "click", path: currentPath ?? location.pathname, zone: zoneOf(element), label });
}

function onScroll() {
  const percent = scrollPercent();
  if (percent > maxScroll) maxScroll = Math.min(100, percent);
}

function onVisibilityChange() {
  if (document.visibilityState === "hidden") flushLeave();
  else visibleSince = Date.now();
}

let started = false;

export function startFlow() {
  if (!enabled || started) return;
  started = true;
  document.addEventListener("click", onClick, { capture: true, passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
}
