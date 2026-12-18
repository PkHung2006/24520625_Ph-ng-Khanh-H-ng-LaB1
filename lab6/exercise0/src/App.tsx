import { useState } from 'react';
import './App.css';
import { AuthModal } from './components/AuthModal';
import { PostComposer } from './components/PostComposer';
import { PostFeed } from './components/PostFeed';
import { useAuth } from './hooks/useAuth';
import { useSocialFeed } from './hooks/useSocialFeed';
import type { Post } from './types/post';

type AuthMode = 'login' | 'register';

const INITIAL_POSTS: Post[] = [
  {
    _id: 'seed-post-001',
    authorUid: 'moderator-s3t',
    username: 's3t_moderator',
    caption:
      'Exercise 0.2 live feed initialized with Zod runtime validation, stable _id keys, and delta-state Pusher sync.',
    mediaUrl:
      'https://placehold.co/800x450/0f172a/38bdf8?text=Lab+6+Exercise+0+Verified',
    createdAt: '2026-12-18T06:00:00.000Z',
  },
];

export function App() {
  const { user, loading, isFirebaseConfigured, signIn, signUp, logOut } =
    useAuth();
  const { posts, isPusherConfigured, mergeDeltaPost } =
    useSocialFeed(INITIAL_POSTS);
  const [modalOpen, setModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const openModal = (mode: AuthMode) => {
    setAuthMode(mode);
    setModalOpen(true);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Lab 6 — Exercise 0</h1>
        <nav aria-label="Authentication actions" className="app-header__actions">
          {loading ? (
            <span>Checking session...</span>
          ) : user ? (
            <>
              <span>
                Signed in as <strong>{user.displayName ?? user.email}</strong>
              </span>
              <button type="button" onClick={() => void logOut()}>
                Log Out
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={() => openModal('login')}>
                Sign In
              </button>
              <button type="button" onClick={() => openModal('register')}>
                Register
              </button>
            </>
          )}
        </nav>
      </header>

      <main className="app-main">
        <section className="status-card" aria-label="Exercise 0 status">
          <h2>Exercise 0.1 &amp; 0.2 Checklist</h2>
          <ul>
            <li>React 19 <code>createRoot</code> + TypeScript Strict + Zod</li>
            <li>
              Firebase Modular Auth (
              {isFirebaseConfigured
                ? 'configured'
                : 'waiting for real keys in .env'}
              )
            </li>
            <li>
              Pusher Delta Sync (
              {isPusherConfigured
                ? 'connected'
                : 'waiting for real VITE_PUSHER_KEY in .env'}
              ) with clean unmount teardown
            </li>
            <li>
              Native <code>FormData</code>, stable <code>key=&#123;post._id&#125;</code>
              , and WCAG semantic <code>&lt;button&gt;</code> &amp;{' '}
              <code>&lt;dialog&gt;</code>
            </li>
          </ul>
        </section>

        <PostComposer
          authorUid={user?.uid ?? 'guest-user'}
          username={user?.displayName ?? user?.email ?? 'guest_engineer'}
          onPostCreated={mergeDeltaPost}
        />

        <PostFeed posts={posts} />
      </main>

      <AuthModal
        open={modalOpen}
        mode={authMode}
        onClose={() => setModalOpen(false)}
        onLogin={signIn}
        onRegister={signUp}
      />
    </div>
  );
}

export default App;
