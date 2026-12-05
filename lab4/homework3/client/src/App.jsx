import { Routes, Route, Link } from 'react-router';
import { useSwipeDeckApi } from './hooks/useSwipeDeckApi.js';
import { AppLayout } from './components/AppLayout.jsx';
import { SwipeDeck } from './components/SwipeDeck.jsx';
import { HistoryPage } from './pages/HistoryPage.jsx';

function NotFoundPage() {
  return (
    <div className="empty-state" role="alert">
      <h2>404 — Không tìm thấy trang</h2>
      <p>Đường dẫn bạn truy cập không tồn tại trong ứng dụng.</p>
      <Link to="/" className="btn-primary">
        Về trang Swipe Deck
      </Link>
    </div>
  );
}

export default function App() {
  const deckApi = useSwipeDeckApi();

  return (
    <Routes>
      <Route path="/" element={<AppLayout deckApi={deckApi} />}>
        <Route index element={<SwipeDeck />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
