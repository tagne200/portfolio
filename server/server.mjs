// Serveur de production du portfolio, sans dépendance : sert le build Vite (avec repli SPA)
// et l'API de mesure d'audience « flow ».
//
// Variables d'environnement :
//   PORT       port d'écoute (8080 par défaut)
//   HOST       adresse d'écoute (0.0.0.0 par défaut)
//   SITE_DIR   dossier du build (../dist par défaut)
//   DATA_DIR   dossier des événements et du code d'accès (./data par défaut)
//   FLOW_TOKEN code d'accès au tableau de bord (sinon lu dans DATA_DIR/flow-token)
//   SITE_HOST  domaine du site, pour ignorer les référents internes

import http from "node:http";
import { createReadStream, promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { aggregate, dayOf, isBot, safeEqual, sanitizeEvent, visitorHash } from "./flow.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "0.0.0.0";
const SITE_DIR = path.resolve(process.env.SITE_DIR || path.join(here, "..", "dist"));
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(here, "data"));
const EVENTS_DIR = path.join(DATA_DIR, "events");
const SITE_HOST = (process.env.SITE_HOST || "kennethtagne.site").replace(/^www\./, "");
const RETENTION_DAYS = 395; // 13 mois
const MAX_BODY = 2048;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};
const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".webmanifest", ".xml", ".txt", ".svg"]);
const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
};

// ---------- Utilitaires HTTP ----------

function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  res.end(body);
}

function sendJson(res, status, data) {
  send(res, status, JSON.stringify(data), {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
}

function clientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded) return forwarded.split(",")[0].trim();
  return req.headers["x-real-ip"] || req.socket.remoteAddress || "";
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("too-large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

// Limiteur simple par IP et par fenêtre glissante (mémoire uniquement).
function createLimiter(max, windowMs) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) if (now - entry.start > windowMs) hits.delete(key);
  }, windowMs).unref();
  return {
    blocked(key) {
      const entry = hits.get(key);
      return Boolean(entry) && Date.now() - entry.start <= windowMs && entry.count >= max;
    },
    hit(key) {
      const now = Date.now();
      const entry = hits.get(key);
      if (!entry || now - entry.start > windowMs) hits.set(key, { start: now, count: 1 });
      else entry.count += 1;
    },
  };
}

const eventLimiter = createLimiter(240, 60_000);
const authLimiter = createLimiter(10, 15 * 60_000);

// ---------- Stockage ----------

let saltDay = "";
let salt = "";

// Le sel du jour est gardé sur disque pour survivre aux redémarrages, puis supprimé le lendemain.
async function currentSalt(now) {
  const day = dayOf(now);
  if (day === saltDay) return salt;
  const file = path.join(DATA_DIR, `salt-${day}`);
  try {
    salt = (await fs.readFile(file, "utf8")).trim();
  } catch {
    salt = crypto.randomBytes(24).toString("hex");
    await fs.writeFile(file, salt, { mode: 0o600 });
  }
  saltDay = day;
  const entries = await fs.readdir(DATA_DIR);
  await Promise.all(
    entries
      .filter((name) => name.startsWith("salt-") && name !== `salt-${day}`)
      .map((name) => fs.rm(path.join(DATA_DIR, name), { force: true })),
  );
  return salt;
}

let writeQueue = Promise.resolve();

function appendEvent(event) {
  const file = path.join(EVENTS_DIR, `${event.d}.ndjson`);
  writeQueue = writeQueue
    .then(() => fs.appendFile(file, `${JSON.stringify(event)}\n`))
    .catch((error) => console.error("[flow] écriture impossible :", error.message));
  return writeQueue;
}

async function readEvents(days, now) {
  const events = [];
  for (let offset = 0; offset < days; offset += 1) {
    const file = path.join(EVENTS_DIR, `${dayOf(new Date(now.getTime() - offset * 86400000))}.ndjson`);
    let content;
    try {
      content = await fs.readFile(file, "utf8");
    } catch {
      continue;
    }
    for (const line of content.split("\n")) {
      if (!line) continue;
      try {
        events.push(JSON.parse(line));
      } catch {
        // ligne tronquée : ignorée
      }
    }
  }
  return events;
}

async function purgeOldEvents() {
  const limit = dayOf(new Date(Date.now() - RETENTION_DAYS * 86400000));
  const files = await fs.readdir(EVENTS_DIR).catch(() => []);
  await Promise.all(
    files
      .filter((name) => /^\d{4}-\d{2}-\d{2}\.ndjson$/.test(name) && name.slice(0, 10) < limit)
      .map((name) => fs.rm(path.join(EVENTS_DIR, name), { force: true })),
  );
}

async function readToken() {
  if (process.env.FLOW_TOKEN) return process.env.FLOW_TOKEN.trim();
  try {
    return (await fs.readFile(path.join(DATA_DIR, "flow-token"), "utf8")).trim();
  } catch {
    return "";
  }
}

// ---------- API flow ----------

async function handleCollect(req, res) {
  const ip = clientIp(req);
  const userAgent = String(req.headers["user-agent"] || "");
  if (eventLimiter.blocked(ip)) return send(res, 429, "");
  eventLimiter.hit(ip);
  if (isBot(userAgent) || req.headers.dnt === "1" || req.headers["sec-gpc"] === "1") {
    return send(res, 204, "");
  }

  let raw;
  try {
    raw = JSON.parse(await readBody(req));
  } catch {
    return send(res, 400, "");
  }

  const now = new Date();
  const visitor = visitorHash(await currentSalt(now), ip, userAgent);
  const event = sanitizeEvent(raw, { now, visitor, ownHost: SITE_HOST });
  if (!event) return send(res, 400, "");
  await appendEvent(event);
  send(res, 204, "");
}

async function handleStats(req, res, url) {
  const ip = clientIp(req);
  if (authLimiter.blocked(ip)) return sendJson(res, 429, { error: "too-many-attempts" });

  const token = await readToken();
  if (!token) return sendJson(res, 503, { error: "not-configured" });

  const header = String(req.headers.authorization || "");
  const given = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!given || !safeEqual(given, token)) {
    authLimiter.hit(ip);
    return sendJson(res, 401, { error: "unauthorized" });
  }

  const days = Math.min(365, Math.max(1, Math.round(Number(url.searchParams.get("days")) || 30)));
  const now = new Date();
  sendJson(res, 200, aggregate(await readEvents(days, now), { days, now }));
}

async function handleApi(req, res, url) {
  if (url.pathname === "/api/flow/health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true });
  }
  if (url.pathname === "/api/flow/event" && req.method === "POST") return handleCollect(req, res);
  if (url.pathname === "/api/flow/stats" && req.method === "GET") return handleStats(req, res, url);
  sendJson(res, 404, { error: "not-found" });
}

// ---------- Fichiers statiques ----------

const gzipCache = new Map();

async function resolveFile(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const target = path.resolve(SITE_DIR, `.${path.posix.normalize(decoded)}`);
  if (target !== SITE_DIR && !target.startsWith(SITE_DIR + path.sep)) return null;
  try {
    const stat = await fs.stat(target);
    if (stat.isFile()) return { file: target, stat };
    if (stat.isDirectory()) {
      const index = path.join(target, "index.html");
      const indexStat = await fs.stat(index);
      return { file: index, stat: indexStat };
    }
  } catch {
    // fichier absent
  }
  return null;
}

function cacheControl(pathname, ext) {
  if (pathname.startsWith("/assets/")) return "public, max-age=31536000, immutable";
  if (ext === ".html") return "no-cache";
  return "public, max-age=3600";
}

async function serveStatic(req, res, url) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, "", { Allow: "GET, HEAD" });
  }

  let found = await resolveFile(url.pathname);
  let status = 200;
  if (!found) {
    // Les URL sans extension sont des routes de l'application : repli sur index.html.
    if (path.posix.extname(url.pathname)) return send(res, 404, "Not found", { "Content-Type": "text/plain" });
    found = await resolveFile("/index.html");
    if (!found) return send(res, 500, "Build introuvable", { "Content-Type": "text/plain" });
  }

  const ext = path.extname(found.file).toLowerCase();
  const headers = {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": cacheControl(url.pathname, ext),
    "Last-Modified": found.stat.mtime.toUTCString(),
  };

  const acceptsGzip = /\bgzip\b/.test(String(req.headers["accept-encoding"] || ""));
  if (COMPRESSIBLE.has(ext) && acceptsGzip) {
    const key = `${found.file}:${found.stat.mtimeMs}`;
    let body = gzipCache.get(key);
    if (!body) {
      body = zlib.gzipSync(await fs.readFile(found.file));
      gzipCache.set(key, body);
    }
    return send(res, status, req.method === "HEAD" ? undefined : body, {
      ...headers,
      "Content-Encoding": "gzip",
      Vary: "Accept-Encoding",
      "Content-Length": body.length,
    });
  }

  res.writeHead(status, { ...SECURITY_HEADERS, ...headers, "Content-Length": found.stat.size });
  if (req.method === "HEAD") return res.end();
  createReadStream(found.file).pipe(res);
}

// ---------- Démarrage ----------

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  try {
    if (url.pathname.startsWith("/api/")) await handleApi(req, res, url);
    else await serveStatic(req, res, url);
  } catch (error) {
    if (error.message === "too-large") return send(res, 413, "");
    console.error("[server]", error);
    if (!res.headersSent) send(res, 500, "");
    else res.end();
  }
});

await fs.mkdir(EVENTS_DIR, { recursive: true });
await purgeOldEvents();
setInterval(() => purgeOldEvents().catch(() => {}), 86400000).unref();

server.listen(PORT, HOST, () => {
  console.log(`[server] ${SITE_DIR} servi sur http://${HOST}:${PORT}`);
});
