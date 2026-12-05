import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router';
import PhotoGalleryLayout from './components/PhotoGalleryLayout';
import GalleryPage from './pages/GalleryPage';
import NotFoundPage from './pages/NotFoundPage';

const AboutPage = lazy(() => import('./pages/AboutPage'));

function RouteSkeleton() {
  return (
    <div
      className="route-skeleton"
      aria-busy="true"
      aria-live="polite"
      role="status"
    >
      Loading view...
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PhotoGalleryLayout />}>
        <Route index element={<GalleryPage />} />
        <Route
          path="about"
          element={
            <Suspense fallback={<RouteSkeleton />}>
              <AboutPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
