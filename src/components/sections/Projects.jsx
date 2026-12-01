import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { PROJECTS } from "../../data/placeholderContent.js";
import ProjectGallery from "../widgets/ProjectGallery.jsx";

const FILTERS = [
  { id: "all", label: "Tous" },
  { id: "featured", label: "Mis en avant" },
];

function hasLink(url) {
  return Boolean(url) && url !== "#";
}

export default function Projects() {
  const [filter, setFilter] = useState("all");
  const [galleryProject, setGalleryProject] = useState(null);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const galleryRef = useRef(null);
  const visible = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.featured);

  function openGallery(project, index = 0) {
    flushSync(() => {
      setGalleryProject(project);
      setGalleryIndex(index);
    });
    galleryRef.current.showModal();
  }

  return (
    <section className="section" id="projects">
      <div className="container">
        <div className="section-head reveal">
          <span className="section-kicker">Projets</span>
          <h2>Ce que j'ai construit</h2>
          <div className="filter-row">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                className={`filter-btn ${filter === item.id ? "is-active" : ""}`}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="projects-grid">
          {visible.map((project, index) => {
            const cover = project.images?.[0];
            return (
              <article
                key={project.title}
                className={`project-card card ${cover ? "has-cover" : ""}`}
                style={{ "--accent": project.accent, animationDelay: `${index * 70}ms` }}
              >
                {cover && (
                  <button
                    type="button"
                    className="project-cover"
                    onClick={() => openGallery(project)}
                    aria-haspopup="dialog"
                    aria-label={`Voir les captures de ${project.title}`}
                  >
                    <img
                      src={cover.src}
                      width={cover.width}
                      height={cover.height}
                      alt=""
                      loading="lazy"
                    />
                    <span className="project-cover-badge">
                      {project.images.length} capture{project.images.length > 1 ? "s" : ""}
                    </span>
                  </button>
                )}
                <div className="project-top">
                  <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
                  {project.featured && <span className="project-flag">★ À la une</span>}
                </div>
                <h3>{project.title}</h3>
                <p className="project-subtitle">{project.subtitle}</p>
                <p>{project.description}</p>
                <div className="tag-row">
                  {project.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="project-links">
                  {cover && (
                    <button
                      type="button"
                      className="project-link-btn"
                      onClick={() => openGallery(project)}
                      aria-haspopup="dialog"
                    >
                      Captures
                    </button>
                  )}
                  {hasLink(project.links.demo) && (
                    <a href={project.links.demo} target="_blank" rel="noreferrer">
                      Démo ↗
                    </a>
                  )}
                  {hasLink(project.links.code) && (
                    <a href={project.links.code} target="_blank" rel="noreferrer">
                      Code ↗
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectGallery
        dialogRef={galleryRef}
        project={galleryProject}
        index={galleryIndex}
        onIndexChange={setGalleryIndex}
      />
    </section>
  );
}
