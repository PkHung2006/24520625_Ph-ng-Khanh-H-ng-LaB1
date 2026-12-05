import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import SituationshipAnalyzer from './components/SituationshipAnalyzer';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SituationshipAnalyzer />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
