import test from "node:test";
import assert from "node:assert/strict";
import { aggregate, isBot, safeEqual, sanitizeEvent, visitorHash } from "./flow.mjs";

const now = new Date("2026-12-01T10:00:00Z");
const context = { now, visitor: "abc123", ownHost: "kennethtagne.site" };
const sid = "session0001";

test("sanitizeEvent garde une page vue valide et ne retient que le domaine du référent", () => {
  const event = sanitizeEvent(
    {
      type: "pageview",
      path: "/a-propos?utm=x",
      sid,
      pv: "pageview0001",
      vw: 390,
      ref: "https://www.linkedin.com/feed/?x=1",
    },
    context,
  );
  assert.equal(event.path, "/a-propos");
  assert.equal(event.device, "mobile");
  assert.equal(event.ref, "linkedin.com");
  assert.equal(event.d, "2026-12-01");
  assert.equal(event.v, "abc123");
});

test("sanitizeEvent ignore le référent interne", () => {
  const event = sanitizeEvent(
    { type: "pageview", path: "/", sid, vw: 1400, ref: "https://kennethtagne.site/a-propos" },
    context,
  );
  assert.equal(event.ref, undefined);
  assert.equal(event.device, "ordinateur");
});

test("sanitizeEvent rejette les événements invalides", () => {
  assert.equal(sanitizeEvent(null, context), null);
  assert.equal(sanitizeEvent({ type: "hack", path: "/", sid }, context), null);
  assert.equal(sanitizeEvent({ type: "pageview", path: "relative", sid }, context), null);
  assert.equal(sanitizeEvent({ type: "pageview", path: "/", sid: "<script>" }, context), null);
  assert.equal(sanitizeEvent({ type: "click", path: "/", sid, label: "   " }, context), null);
  assert.equal(sanitizeEvent({ type: "leave", path: "/", sid, duration: 4 }, context), null);
});

test("sanitizeEvent borne les valeurs et neutralise une zone invalide", () => {
  const click = sanitizeEvent(
    { type: "click", path: "/", sid, zone: "../etc", label: "x".repeat(300) },
    context,
  );
  assert.equal(click.zone, "page");
  assert.equal(click.label.length, 80);

  const leave = sanitizeEvent(
    { type: "leave", path: "/", sid, pv: "pageview0001", duration: 99999, scroll: -5 },
    context,
  );
  assert.equal(leave.duration, 3600);
  assert.equal(leave.scroll, 0);
});

test("visitorHash change avec le sel du jour", () => {
  const a = visitorHash("sel-1", "1.2.3.4", "Firefox");
  assert.equal(a, visitorHash("sel-1", "1.2.3.4", "Firefox"));
  assert.notEqual(a, visitorHash("sel-2", "1.2.3.4", "Firefox"));
  assert.equal(a.length, 16);
});

test("isBot et safeEqual", () => {
  assert.equal(isBot("Googlebot/2.1"), true);
  assert.equal(isBot(""), true);
  assert.equal(isBot("Mozilla/5.0 (Windows NT 10.0) Firefox/140.0"), false);
  assert.equal(safeEqual("secret", "secret"), true);
  assert.equal(safeEqual("secret", "secreT"), false);
});

test("aggregate compte visites, visiteurs, zones et garde la durée maximale par page vue", () => {
  const base = { d: "2026-12-01", v: "v1", s: "s1" };
  const events = [
    { ...base, type: "pageview", path: "/", device: "mobile" },
    { ...base, type: "click", path: "/", zone: "projects", label: "Captures" },
    { ...base, type: "click", path: "/", zone: "projects", label: "Captures" },
    { ...base, type: "click", path: "/", zone: "contact", label: "Envoyer le message" },
    { ...base, type: "leave", path: "/", pv: "p1", duration: 20, scroll: 40 },
    { ...base, type: "leave", path: "/", pv: "p1", duration: 50, scroll: 80 },
    { d: "2026-11-30", v: "v2", s: "s2", type: "pageview", path: "/a-propos", ref: "github.com" },
    { d: "2026-11-30", v: "v2", s: "s2", type: "leave", path: "/a-propos", pv: "p2", duration: 10, scroll: 20 },
    { d: "2026-10-01", v: "v3", s: "s3", type: "pageview", path: "/" },
  ];

  const stats = aggregate(events, { days: 7, now });
  assert.equal(stats.totals.pageviews, 2);
  assert.equal(stats.totals.visits, 2);
  assert.equal(stats.totals.visitors, 2);
  assert.equal(stats.totals.clicks, 3);
  assert.equal(stats.totals.avgDuration, 30);
  assert.equal(stats.totals.avgScroll, 50);
  assert.equal(stats.daily.length, 7);
  assert.deepEqual(stats.daily.at(-1), { day: "2026-12-01", pageviews: 1, visitors: 1 });
  assert.deepEqual(stats.zones[0], { path: "/", zone: "projects", count: 2 });
  assert.deepEqual(stats.elements[0], { path: "/", zone: "projects", label: "Captures", count: 2 });
  assert.deepEqual(stats.referrers.map((item) => item.source).sort(), ["Accès direct", "github.com"]);
});
