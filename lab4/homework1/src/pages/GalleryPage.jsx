import { PHOTOS } from '../data/photos';

export default function GalleryPage() {
  return (
    <section aria-labelledby="gallery-heading">
      <div className="page-header">
        <h1 id="gallery-heading">Evidence &amp; Field Photo Archive</h1>
        <p className="page-lead">
          Showing {PHOTOS.length} verified records. Category deep linking and native{' '}
          <code>&lt;dialog&gt;</code> lightbox will be connected in Step 3.
        </p>
      </div>

      <div className="gallery-grid">
        {PHOTOS.map((photo) => (
          <article key={photo.id} className="photo-card">
            <figure className="photo-figure">
              <img
                src={photo.src}
                alt={photo.alt}
                width={photo.width}
                height={photo.height}
                loading="lazy"
                className="photo-img"
              />
              <figcaption className="photo-caption">
                <span className="category-pill">{photo.category}</span>
                <h2 className="photo-title">{photo.title}</h2>
                <dl className="photo-meta">
                  <div>
                    <dt>Case</dt>
                    <dd>{photo.caseCode}</dd>
                  </div>
                  <div>
                    <dt>Captured</dt>
                    <dd>{photo.capturedAt}</dd>
                  </div>
                </dl>
              </figcaption>
            </figure>
          </article>
        ))}
      </div>
    </section>
  );
}
