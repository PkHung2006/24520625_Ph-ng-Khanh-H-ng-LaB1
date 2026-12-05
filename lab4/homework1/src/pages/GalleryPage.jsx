import { useSearchParams } from 'react-router';
import { CATEGORIES, PHOTOS } from '../data/photos';
import PhotoLightboxDialog from '../components/PhotoLightboxDialog';

const VALID_CATEGORY_IDS = new Set(CATEGORIES.map((c) => c.id));

export default function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawCategory = searchParams.get('category') || 'all';
  const activeCategory = VALID_CATEGORY_IDS.has(rawCategory)
    ? rawCategory
    : 'all';
  const selectedPhotoId = searchParams.get('photoId');

  // Synchronous derived state (zero useEffect waterfalls)
  const filteredPhotos =
    activeCategory === 'all'
      ? PHOTOS
      : PHOTOS.filter((photo) => photo.category === activeCategory);

  const selectedPhoto = selectedPhotoId
    ? PHOTOS.find((photo) => photo.id === selectedPhotoId) ?? null
    : null;

  const isInvalidPhotoId = Boolean(selectedPhotoId && !selectedPhoto);

  const currentIndex = selectedPhoto
    ? filteredPhotos.findIndex((photo) => photo.id === selectedPhoto.id)
    : -1;

  const handleCategoryChange = (categoryId) => {
    const nextParams = new URLSearchParams(searchParams);
    if (categoryId === 'all') {
      nextParams.delete('category');
    } else {
      nextParams.set('category', categoryId);
    }
    nextParams.delete('photoId');
    setSearchParams(nextParams);
  };

  const handleOpenPhoto = (photoId) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('photoId', photoId);
    setSearchParams(nextParams);
  };

  const handleCloseModal = () => {
    if (!searchParams.has('photoId')) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('photoId');
    setSearchParams(nextParams);
  };

  const handleNavigateModal = (delta) => {
    if (currentIndex === -1) return;
    const target = filteredPhotos[currentIndex + delta];
    if (!target) return;
    handleOpenPhoto(target.id);
  };

  return (
    <section aria-labelledby="gallery-heading">
      <div className="page-header">
        <h1 id="gallery-heading">Evidence &amp; Field Photo Archive</h1>
        <p className="page-lead">
          Showing {filteredPhotos.length} of {PHOTOS.length} verified records.
          Filter state and lightbox selection are deep-linked in the URL.
        </p>
      </div>

      <div
        className="filter-bar"
        role="group"
        aria-label="Filter gallery by category"
      >
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              className={isActive ? 'filter-btn active' : 'filter-btn'}
              aria-pressed={isActive}
              onClick={() => handleCategoryChange(category.id)}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {isInvalidPhotoId && (
        <div className="alert-banner" role="alert">
          <span>
            Record <code>{selectedPhotoId}</code> was not found in the archive.
          </span>
          <button
            type="button"
            className="secondary-btn"
            onClick={handleCloseModal}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="gallery-grid">
        {filteredPhotos.map((photo, index) => (
          <article key={photo.id} className="photo-card">
            <button
              type="button"
              className="photo-trigger"
              onClick={() => handleOpenPhoto(photo.id)}
              aria-label={`Open lightbox for ${photo.title} (${photo.caseCode})`}
            >
              <figure className="photo-figure">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading={index < 2 ? 'eager' : 'lazy'}
                  fetchPriority={index === 0 ? 'high' : 'auto'}
                  decoding="async"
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
            </button>
          </article>
        ))}
      </div>

      <PhotoLightboxDialog
        photo={selectedPhoto}
        onClose={handleCloseModal}
        onNavigate={handleNavigateModal}
        hasPrev={currentIndex > 0}
        hasNext={currentIndex !== -1 && currentIndex < filteredPhotos.length - 1}
      />
    </section>
  );
}
