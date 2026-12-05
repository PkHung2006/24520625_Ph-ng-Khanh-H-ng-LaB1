import { useEffect, useRef } from 'react';

export default function PhotoLightboxDialog({
  photo,
  onClose,
  onNavigate,
  hasPrev,
  hasNext,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (photo) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [photo]);

  const handleBackdropClick = (event) => {
    if (event.target === dialogRef.current) {
      dialogRef.current?.close();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="lightbox-dialog"
      aria-labelledby="lightbox-title"
      aria-modal="true"
      onClose={onClose}
      onClick={handleBackdropClick}
    >
      {photo && (
        <div className="lightbox-content">
          <div className="lightbox-header">
            <div>
              <span className="category-pill">{photo.category}</span>
              <h2 id="lightbox-title" className="lightbox-title">
                {photo.title}
              </h2>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close photo lightbox"
            >
              ✕
            </button>
          </div>

          <figure className="lightbox-figure">
            <img
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              className="lightbox-img"
            />
            <figcaption className="lightbox-notes">{photo.notes}</figcaption>
          </figure>

          <dl className="lightbox-meta">
            <div>
              <dt>Case Code</dt>
              <dd>{photo.caseCode}</dd>
            </div>
            <div>
              <dt>Captured At</dt>
              <dd>{photo.capturedAt}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{photo.location}</dd>
            </div>
            <div>
              <dt>Unit</dt>
              <dd>{photo.photographer}</dd>
            </div>
          </dl>

          <div className="lightbox-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => onNavigate(-1)}
              disabled={!hasPrev}
              aria-label="Previous photo"
            >
              ← Previous
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => onNavigate(1)}
              disabled={!hasNext}
              aria-label="Next photo"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
