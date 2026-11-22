import { ACADEMICS, EXPERIENCES, PROFILE } from "../data/placeholderContent.js";
import { useReveal } from "../hooks/useReveal.js";
import { Link } from "../lib/router.jsx";

function startYear(period) {
  return Number(period.match(/\d{4}/)?.[0] ?? 0);
}

// Expériences et formations réunies sur une seule frise, de la plus récente à la plus ancienne.
const JOURNEY = [
  ...EXPERIENCES.map((job) => ({
    kind: "Expérience",
    title: job.role,
    place: `${job.company} · ${job.location}`,
    period: job.period,
    accent: "var(--color-teal)",
  })),
  ...ACADEMICS.map((entry) => ({
    kind: "Formation",
    title: entry.degree,
    place: entry.school,
    period: entry.period,
    accent: "var(--color-primary)",
  })),
].sort((a, b) => startYear(b.period) - startYear(a.period));

export default function About({ onOpenResume }) {
  useReveal();

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="about-hero-glow" aria-hidden="true" />
        <div className="container about-hero-inner">
          <div className="about-hero-copy">
            <Link href="/" className="about-back">
              <span aria-hidden="true">←</span> Retour à l'accueil
            </Link>
            <span className="section-kicker">À propos</span>
            <h1>
              Moi, c'est <span className="about-hero-script">{PROFILE.signature}</span>
            </h1>
            <p className="about-hero-lead">{PROFILE.tagline}</p>
            <ul className="about-hero-stats">
              {PROFILE.stats.map((stat) => (
                <li key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <figure className="about-portrait">
            <span className="about-portrait-ring" aria-hidden="true" />
            <picture>
              <source srcSet="/kenneth-tagne-nathan.webp" type="image/webp" />
              <img
                src="/kenneth-tagne-nathan.jpg"
                alt={`Portrait de ${PROFILE.name}, développeur full-stack`}
                width="800"
                height="800"
                fetchPriority="high"
              />
            </picture>
          </figure>
        </div>
      </section>

      <section className="section about-story" aria-labelledby="about-story-title">
        <div className="container about-grid">
          <div className="about-text reveal">
            <span className="section-kicker">Mon histoire</span>
            <h2 id="about-story-title">Qui je suis</h2>
            {PROFILE.bio.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <aside className="about-card card reveal" aria-label="En bref">
            <div className="about-row">
              <span>Localisation</span>
              <strong>{PROFILE.location}</strong>
            </div>
            <div className="about-row">
              <span>Langues</span>
              <strong>{PROFILE.languages}</strong>
            </div>
            <div className="about-row">
              <span>Statut</span>
              <strong className="about-status">
                <span className="live-dot" aria-hidden="true" />
                {PROFILE.status.label}
              </strong>
            </div>
            <div className="about-socials">
              {PROFILE.socials.map((social) => (
                <a key={social.label} href={social.url} target="_blank" rel="noreferrer">
                  {social.label}
                </a>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="section about-journey" aria-labelledby="about-journey-title">
        <div className="container">
          <div className="section-head reveal">
            <span className="section-kicker">Parcours</span>
            <h2 id="about-journey-title">Mon parcours en bref</h2>
            <p className="section-sub">
              Mes expériences et mes formations réunies, de la plus récente à la plus ancienne.
            </p>
          </div>

          <ol className="journey">
            {JOURNEY.map((step) => (
              <li
                key={`${step.kind}-${step.title}-${step.period}`}
                className="journey-item reveal"
                style={{ "--accent": step.accent }}
              >
                <span className="journey-period">{step.period}</span>
                <div className="journey-body">
                  <span className="journey-kind">{step.kind}</span>
                  <h3>{step.title}</h3>
                  <p>{step.place}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="about-links reveal">
            <Link href="/#experience" className="btn btn-ghost">
              Détail des expériences
            </Link>
            <Link href="/certifications" className="btn btn-ghost">
              Mes certifications <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section about-traits" aria-labelledby="about-traits-title">
        <div className="container">
          <div className="section-head reveal">
            <span className="section-kicker">Personnalité</span>
            <h2 id="about-traits-title">Ce qui me caractérise</h2>
          </div>

          <div className="traits-grid">
            <article className="trait-card card reveal" style={{ "--accent": "var(--color-primary)" }}>
              <h3>Qualités</h3>
              <div className="tag-row">
                {PROFILE.qualities.map((quality) => (
                  <span key={quality} className="tag">
                    {quality}
                  </span>
                ))}
              </div>
            </article>
            <article className="trait-card card reveal" style={{ "--accent": "var(--color-pink)" }}>
              <h3>Centres d'intérêt</h3>
              <div className="tag-row">
                {PROFILE.interests.map((interest) => (
                  <span key={interest} className="tag">
                    {interest}
                  </span>
                ))}
              </div>
            </article>
          </div>

          <aside className="about-cta card reveal">
            <div>
              <h2>{PROFILE.status.label}</h2>
              <p>Mon CV détaille mes projets et mes compétences. Je réponds sous 48h.</p>
            </div>
            <div className="about-cta-actions">
              <button type="button" className="btn btn-ghost" onClick={onOpenResume}>
                Consulter mon CV
              </button>
              <Link href="/#contact" className="btn btn-primary">
                Me contacter
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
