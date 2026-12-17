import { createContext, useContext, useReducer } from 'react';
import { ROOMS } from '../constants/rooms';

const ChatStateContext = createContext(null);
const ChatDispatchContext = createContext(null);

const initialState = {
  activeRoom: ROOMS[0].id,
  messages: [],
  loadingMessages: false,
  error: null,
  user: null,
  authReady: false,
  drawerOpen: false,
};

// Pure reducer: zero side effects
export function chatReducer(state, action) {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, authReady: true };
    case 'SET_ACTIVE_ROOM':
      return {
        ...state,
        activeRoom: action.payload,
        messages: [],
        error: null,
        drawerOpen: false,
      };
    case 'SET_LOADING':
      return { ...state, loadingMessages: action.payload };
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload, loadingMessages: false, error: null };
    case 'APPEND_MESSAGE': {
      const incoming = action.payload;
      if (!incoming || incoming.roomId !== state.activeRoom) {
        return state;
      }
      const exists = state.messages.some((msg) => msg._id === incoming._id);
      if (exists) {
        return state;
      }
      return { ...state, messages: [...state.messages, incoming] };
    }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loadingMessages: false };
    case 'TOGGLE_DRAWER':
      return { ...state, drawerOpen: !state.drawerOpen };
    case 'SET_DRAWER':
      return { ...state, drawerOpen: action.payload };
    default:
      return state;
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  return (
    <ChatStateContext.Provider value={state}>
      <ChatDispatchContext.Provider value={dispatch}>
        {children}
      </ChatDispatchContext.Provider>
    </ChatStateContext.Provider>
  );
}

export function useChatState() {
  const ctx = useContext(ChatStateContext);
  if (!ctx) throw new Error('useChatState must be used within ChatProvider');
  return ctx;
}

export function useChatDispatch() {
  const ctx = useContext(ChatDispatchContext);
  if (!ctx) throw new Error('useChatDispatch must be used within ChatProvider');
  return ctx;
}
