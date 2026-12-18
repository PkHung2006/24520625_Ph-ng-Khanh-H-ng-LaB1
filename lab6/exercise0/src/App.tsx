import { useState } from 'react';
import './App.css';
import { AuthModal } from './components/AuthModal';
import { useAuth } from './hooks/useAuth';

type AuthMode = 'login' | 'register';

export function App() {
  const { user, loading, isFirebaseConfigured, signIn, signUp, logOut } =
    useAuth();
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
        <section className="status-card" aria-label="Exercise 0.1 status">
          <h2>Exercise 0.1: React 19 createRoot, TS Strict &amp; Auth Hygiene</h2>
          <ul>
            <li>React 19 <code>createRoot</code> hydration active</li>
            <li>
              Firebase v10+ Modular SDK via <code>VITE_*</code> env variables (
              {isFirebaseConfigured
                ? 'configured'
                : 'waiting for real keys in .env'}
              )
            </li>
            <li>
              Single-subscription <code>onAuthStateChanged</code> (no keystroke
              auth storms)
            </li>
            <li>
              Native <code>&lt;dialog&gt;</code> modal with <code>useId()</code>{' '}
              labels, <code>onSubmit</code>, and Zod validation
            </li>
          </ul>
        </section>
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
