import { useEffect, useRef, useState } from 'react';
import { Menu, X, Send, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { ROOMS } from '../constants/rooms';
import { useChatState, useChatDispatch } from '../context/ChatProvider';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom';
import {
  auth,
  onAuthStateChanged,
  signInWithGoogle,
  logoutUser,
  getAuthToken,
} from '../lib/firebase';
import '../styles/ChatWorkspace.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function ChatWorkspace() {
  const { activeRoom, messages, loadingMessages, error, user, drawerOpen } =
    useChatState();
  const dispatch = useChatDispatch();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  // Leak-free Pusher subscription (strictly [roomId, dispatch])
  useRealtimeRoom(activeRoom);

  // Sync Firebase v10+ Auth state
  useEffect(() => {
    if (!auth) {
      dispatch({ type: 'SET_USER', payload: null });
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        dispatch({
          type: 'SET_USER',
          payload: {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || firebaseUser.email,
            email: firebaseUser.email,
          },
        });
      } else {
        dispatch({ type: 'SET_USER', payload: null });
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

  // Fetch room message history with AbortController teardown
  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: 'SET_LOADING', payload: true });

    fetch(`${API_URL}/api/messages/${activeRoom}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        dispatch({ type: 'SET_MESSAGES', payload: Array.isArray(data) ? data : [] });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        dispatch({
          type: 'SET_ERROR',
          payload: `Unable to load messages: ${err.message}`,
        });
      });

    return () => controller.abort();
  }, [activeRoom, dispatch]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const currentRoom = ROOMS.find((room) => room.id === activeRoom) || ROOMS[0];

  async function handleLogin() {
    try {
      dispatch({ type: 'SET_ERROR', payload: null });
      await signInWithGoogle();
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: `Sign-in failed: ${err.message}` });
    }
  }

  async function handleLogout() {
    try {
      await logoutUser();
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: `Sign-out failed: ${err.message}` });
    }
  }

  async function handleSendMessage(e) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || sending) return;

    if (!user) {
      dispatch({
        type: 'SET_ERROR',
        payload: 'Please sign in with Google to post messages.',
      });
      return;
    }

    setSending(true);
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const token = await getAuthToken();
      const res = await fetch(`${API_URL}/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          roomId: activeRoom,
          text: trimmed,
        }),
      });

      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || `HTTP ${res.status}`);
      }

      // Append immediately; reducer deduplicates when Pusher Change Stream arrives
      dispatch({ type: 'APPEND_MESSAGE', payload: body });
      setDraft('');
    } catch (err) {
      dispatch({ type: 'SET_ERROR', payload: `Send failed: ${err.message}` });
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="chat-workspace-container">
      <header className="chat-topbar">
        <div className="chat-topbar-left">
          <button
            type="button"
            className="drawer-toggle"
            aria-controls="room-drawer"
            aria-expanded={drawerOpen}
            aria-label={drawerOpen ? 'Close rooms menu' : 'Open rooms menu'}
            onClick={() => dispatch({ type: 'TOGGLE_DRAWER' })}
          >
            {drawerOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>

          <div className="chat-title-group">
            <h1 className="chat-title">{currentRoom.name}</h1>
            <p className="chat-subtitle">{currentRoom.subtitle}</p>
          </div>
        </div>

        <div className="auth-controls">
          {user ? (
            <>
              <span className="auth-user-name" title={user.displayName}>
                <ShieldCheck
                  size={16}
                  aria-hidden="true"
                  style={{ verticalAlign: 'text-bottom', marginRight: 4 }}
                />
                {user.displayName}
              </span>
              <button
                type="button"
                className="auth-btn"
                onClick={handleLogout}
                aria-label="Sign out"
              >
                <LogOut size={18} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              className="auth-btn"
              onClick={handleLogin}
              aria-label="Sign in with Google"
            >
              <LogIn size={18} aria-hidden="true" />
              <span>Google Sign-In</span>
            </button>
          )}
        </div>
      </header>

      <div className="chat-body">
        <aside
          id="room-drawer"
          className="chat-drawer"
          aria-label="Chat rooms"
          aria-expanded={drawerOpen}
        >
          <h2 className="drawer-heading">Active Rooms</h2>
          <nav aria-label="Room selection">
            <ul className="room-list">
              {ROOMS.map((room) => {
                const isActive = room.id === activeRoom;
                return (
                  <li key={room.id}>
                    <button
                      type="button"
                      className="room-btn"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() =>
                        dispatch({ type: 'SET_ACTIVE_ROOM', payload: room.id })
                      }
                    >
                      <span className="room-badge">{room.badge}</span>
                      <span className="room-name">{room.name}</span>
                      <span className="room-desc">{room.subtitle}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <main className="chat-main">
          <div
            className="chat-messages"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label={`${currentRoom.name} messages`}
          >
            {loadingMessages && (
              <p className="chat-empty">Loading room messages...</p>
            )}

            {!loadingMessages && messages.length === 0 && (
              <p className="chat-empty">
                No messages yet in {currentRoom.name}. Sign in and start the
                discussion!
              </p>
            )}

            {messages.map((msg) => {
              const isOwn = user && msg.senderUid === user.uid;
              const formattedTime = msg.createdAt
                ? new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '';

              return (
                <article
                  key={msg._id}
                  className={`chat-bubble ${isOwn ? 'chat-bubble--own' : ''}`}
                >
                  <div className="chat-bubble-meta">
                    <span className="chat-bubble-sender">{msg.senderName}</span>
                    {formattedTime && <time dateTime={msg.createdAt}>{formattedTime}</time>}
                  </div>
                  <p className="chat-bubble-text">{msg.text}</p>
                </article>
              );
            })}
            <div ref={bottomRef} />
          </div>

          {error && (
            <div className="chat-status-banner" role="alert">
              {error}
            </div>
          )}

          <form className="chat-composer" onSubmit={handleSendMessage}>
            <label htmlFor="chat-message-input" className="sr-only">
              Write a message to {currentRoom.name}
            </label>
            <input
              id="chat-message-input"
              type="text"
              className="chat-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                user
                  ? `Message ${currentRoom.name}...`
                  : 'Sign in with Google to send messages'
              }
              disabled={!user || sending}
              maxLength={2000}
              autoComplete="off"
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={!user || sending || !draft.trim()}
              aria-label="Send message"
            >
              <Send size={18} aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
