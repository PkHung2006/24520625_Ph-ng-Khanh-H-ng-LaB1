import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router';
import FairPlayAppealPortal from './components/FairPlayAppealPortal.jsx';
import DossierSkeleton from './components/DossierSkeleton.jsx';

const DossierView = lazy(() => import('./components/DossierView.jsx'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<FairPlayAppealPortal />}>
        <Route index element={<Navigate to="/dossier/himass" replace />} />
        <Route
          path="dossier/:playerID"
          element={
            <Suspense fallback={<DossierSkeleton />}>
              <DossierView />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/dossier/himass" replace />} />
      </Route>
    </Routes>
  );
}
