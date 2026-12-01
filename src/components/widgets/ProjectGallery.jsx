import { closeDialog, isBackdropClick } from "../../lib/dialog.js";

export default function ProjectGallery({ dialogRef, project, index, onIndexChange }) {
  const images = project?.images ?? [];
  const image = images[index];
  const count = images.length;

  function close() {
    closeDialog(dialogRef.current);
  }

  function go(step) {
    onIndexChange((index + step + count) % count);
  }

  function handleKeyDown(event) {
    if (count < 2) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="cert-dialog is-preview gallery-dialog"
      closedby="any"
      aria-labelledby="gallery-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (isBackdropClick(event, dialogRef.current)) close();
      }}
      onKeyDown={handleKeyDown}
      style={project ? { "--accent": project.accent } : undefined}
    >
      {image && (
        <>
          <header className="gallery-head">
            <div>
              <p className="cert-dialog-eyebrow">
                Capture {index + 1} sur {count}
              </p>
              <h2 id="gallery-title">{project.title}</h2>
            </div>
            <button type="button" className="resume-close" onClick={close} aria-label="Fermer">
              ✕
            </button>
          </header>

          <figure className={`gallery-figure is-${image.frame ?? "desktop"}`}>
            <div className="gallery-stage">
              {count > 1 && (
                <button
                  type="button"
                  className="gallery-nav is-prev"
                  onClick={() => go(-1)}
                  aria-label="Capture précédente"
                >
                  ‹
                </button>
              )}
              <img
                key={image.src}
                src={image.src}
                width={image.width}
                height={image.height}
                alt={image.caption}
              />
              {count > 1 && (
                <button
                  type="button"
                  className="gallery-nav is-next"
                  onClick={() => go(1)}
                  aria-label="Capture suivante"
                >
                  ›
                </button>
              )}
            </div>
            <figcaption aria-live="polite">{image.caption}</figcaption>
          </figure>

          {count > 1 && (
            <ul className="gallery-thumbs">
              {images.map((item, itemIndex) => (
                <li key={item.src}>
                  <button
                    type="button"
                    className={itemIndex === index ? "is-active" : ""}
                    aria-current={itemIndex === index ? "true" : undefined}
                    aria-label={`Capture ${itemIndex + 1} : ${item.caption}`}
                    onClick={() => onIndexChange(itemIndex)}
                  >
                    <img src={item.src} alt="" loading="lazy" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </dialog>
  );
}
