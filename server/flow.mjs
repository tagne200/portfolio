// Mesure d'audience « flow » : validation des événements, anonymisation et agrégation.
// Aucune donnée personnelle n'est conservée : ni adresse IP, ni cookie, ni identifiant durable.
// Un visiteur est un condensat (IP + navigateur + sel du jour) qui change chaque jour.

import crypto from "node:crypto";

export const EVENT_TYPES = new Set(["pageview", "click", "leave"]);
const SESSION_PATTERN = /^[a-z0-9]{8,32}$/;
const ZONE_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;
const BOT_PATTERN =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|monitor|curl|wget|python-requests/i;

export function isBot(userAgent = "") {
  return !userAgent || BOT_PATTERN.test(userAgent);
}

export function dayOf(date) {
  return date.toISOString().slice(0, 10);
}

function cleanText(value, max) {
  if (typeof value !== "string") return undefined;
  const text = value.replace(/\s+/g, " ").trim().slice(0, max);
  return text || undefined;
}

function cleanNumber(value, min, max) {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return undefined;
  return Math.min(max, Math.max(min, number));
}

function deviceOf(viewportWidth) {
  if (!viewportWidth) return "inconnu";
  if (viewportWidth < 640) return "mobile";
  if (viewportWidth < 1024) return "tablette";
  return "ordinateur";
}

function referrerHost(referrer, ownHost) {
  if (typeof referrer !== "string" || !referrer) return undefined;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (!host || host === ownHost) return undefined;
    return host.slice(0, 80);
  } catch {
    return undefined;
  }
}

/**
 * Transforme un événement reçu du navigateur en ligne à stocker, ou renvoie null s'il est invalide.
 * `context` : { now: Date, visitor: string, ownHost: string }.
 */
export function sanitizeEvent(raw, context) {
  if (!raw || typeof raw !== "object" || !EVENT_TYPES.has(raw.type)) return null;
  const path = cleanText(raw.path, 120);
  if (!path || !path.startsWith("/")) return null;
  const session = typeof raw.sid === "string" && SESSION_PATTERN.test(raw.sid) ? raw.sid : null;
  if (!session) return null;

  const event = {
    ts: context.now.toISOString(),
    d: dayOf(context.now),
    v: context.visitor,
    s: session,
    type: raw.type,
    path: path.split(/[?#]/)[0] || "/",
  };

  if (raw.type === "pageview") {
    event.device = deviceOf(cleanNumber(raw.vw, 0, 10000));
    const ref = referrerHost(raw.ref, context.ownHost);
    if (ref) event.ref = ref;
  } else if (raw.type === "click") {
    const label = cleanText(raw.label, 80);
    if (!label) return null;
    event.label = label;
    event.zone = typeof raw.zone === "string" && ZONE_PATTERN.test(raw.zone) ? raw.zone : "page";
  } else {
    if (typeof raw.pv !== "string" || !SESSION_PATTERN.test(raw.pv)) return null;
    event.pv = raw.pv;
    event.duration = cleanNumber(raw.duration, 0, 3600) ?? 0;
    event.scroll = cleanNumber(raw.scroll, 0, 100) ?? 0;
  }
  return event;
}

/** Condensat quotidien du visiteur : impossible à relier d'un jour à l'autre ou à une IP. */
export function visitorHash(salt, ip, userAgent) {
  return crypto
    .createHash("sha256")
    .update(`${salt}|${ip}|${userAgent}`)
    .digest("hex")
    .slice(0, 16);
}

/** Compare deux secrets en temps constant. */
export function safeEqual(a, b) {
  const left = crypto.createHash("sha256").update(String(a)).digest();
  const right = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(left, right);
}

function top(map, limit, toItem) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
    .slice(0, limit)
    .map(toItem);
}

function increment(map, key, by = 1) {
  map.set(key, (map.get(key) ?? 0) + by);
}

/** Agrège les événements des `days` derniers jours (jour courant compris). */
export function aggregate(events, { days, now }) {
  const dayKeys = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    dayKeys.push(dayOf(new Date(now.getTime() - offset * 86400000)));
  }
  const inRange = new Set(dayKeys);

  const daily = new Map(dayKeys.map((day) => [day, { pageviews: 0, visitors: new Set() }]));
  const sessions = new Set();
  const visitors = new Set();
  const pages = new Map();
  const referrers = new Map();
  const devices = new Map();
  const zones = new Map();
  const elements = new Map();
  let pageviews = 0;
  let clicks = 0;
  // Pour chaque page vue, la durée et le défilement les plus grands reçus.
  const leaves = new Map();

  for (const event of events) {
    if (!inRange.has(event.d)) continue;
    const dayVisitor = `${event.d}:${event.v}`;
    sessions.add(event.s);
    visitors.add(dayVisitor);
    daily.get(event.d).visitors.add(dayVisitor);

    if (event.type === "pageview") {
      pageviews += 1;
      daily.get(event.d).pageviews += 1;
      increment(pages, event.path);
      increment(referrers, event.ref ?? "Accès direct");
      increment(devices, event.device ?? "inconnu");
    } else if (event.type === "click") {
      clicks += 1;
      increment(zones, `${event.path}\u0000${event.zone}`);
      increment(elements, `${event.path}\u0000${event.zone}\u0000${event.label}`);
    } else if (event.type === "leave") {
      const key = `${event.s}:${event.pv}`;
      const previous = leaves.get(key);
      leaves.set(key, {
        duration: Math.max(previous?.duration ?? 0, event.duration),
        scroll: Math.max(previous?.scroll ?? 0, event.scroll),
      });
    }
  }

  let durationSum = 0;
  let scrollSum = 0;
  for (const leave of leaves.values()) {
    durationSum += leave.duration;
    scrollSum += leave.scroll;
  }

  return {
    range: { days, from: dayKeys[0], to: dayKeys[dayKeys.length - 1] },
    totals: {
      pageviews,
      visits: sessions.size,
      visitors: visitors.size,
      clicks,
      avgDuration: leaves.size ? Math.round(durationSum / leaves.size) : 0,
      avgScroll: leaves.size ? Math.round(scrollSum / leaves.size) : 0,
    },
    daily: dayKeys.map((day) => ({
      day,
      pageviews: daily.get(day).pageviews,
      visitors: daily.get(day).visitors.size,
    })),
    pages: top(pages, 10, ([path, count]) => ({ path, count })),
    referrers: top(referrers, 8, ([source, count]) => ({ source, count })),
    devices: top(devices, 4, ([device, count]) => ({ device, count })),
    zones: top(zones, 12, ([key, count]) => {
      const [path, zone] = key.split("\u0000");
      return { path, zone, count };
    }),
    elements: top(elements, 15, ([key, count]) => {
      const [path, zone, label] = key.split("\u0000");
      return { path, zone, label, count };
    }),
  };
}
