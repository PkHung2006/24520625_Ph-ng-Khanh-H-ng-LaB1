import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <section className="prose-panel" role="alert">
      <h1>404 — Route Not Found</h1>
      <p>The requested gallery route does not exist.</p>
      <Link to="/" className="primary-btn">
        Return to Gallery
      </Link>
    </section>
  );
}
