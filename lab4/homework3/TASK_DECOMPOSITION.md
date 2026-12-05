# Task Decomposition — Lab 4 Homework 3: Full-Stack Interactive Card-Swipe Deck ("Hẹn Hò Nhưng Không Yêu" Edition)

## Goal
Build a full-stack interactive card-swipe deck SPA using React 19, React Router v7, Express, and Mongoose 8 with dual keyboard/pointer gesture controls, a LIFO Undo Stack, asymmetric derived-state scoring, and full-stack MongoDB persistence.

## Work Breakdown Structure (WBS)

### Sprint 0: Project Setup & Governance
- [x] Initialize Git repository and `.gitignore`
- [x] Scaffold `client/` (Vite + React 19 + React Router v7 + Vitest)
- [x] Scaffold `server/` (Express + Mongoose 8 + CORS + dotenv + nodemon)
- [x] Author `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, and `.env.example`

### Sprint 1: Backend Express + Mongoose 8 REST API (`server/`)
- [x] Configure `server/server.js` with `process.env.MONGODB_URI` guard, CORS, and `express.json()`
- [x] Define Mongoose 8 schemas/models for `Profile` and `Swipe`
- [x] Create seed script (`server/seed/seedProfiles.js`) with sample profiles for *"Hẹn Hò Nhưng Không Yêu"*
- [x] Implement `GET /api/profiles` (using `.lean()`), `POST /api/swipe` (with payload validation & `try/catch`), and undo/history endpoints

### Sprint 2: Frontend Routing & AbortController API Hook (`client/`)
- [x] Configure React Router v7 layout (`<Routes>`, `<Outlet />`, `<NavLink>`)
- [x] Implement custom hook (`useSwipeDeckApi.js`) with `AbortController` and `signal.aborted` guards

### Sprint 3: `SwipeDeck.jsx` — Gestures, LIFO Undo Stack & Derived Score
- [x] Implement dual Keyboard (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `Backspace`) and Pointer (`onPointerDown` / `onPointerUp`) handlers
- [x] Implement LIFO Undo Stack (`history` state + `undoLastSwipe`)
- [x] Compute Asymmetric Score strictly as derived state (`history.reduce(...)`, zero `useEffect`)

### Sprint 4: Accessibility, Verification & Audit
- [x] Ensure WCAG 2.2 AA compliance (`aria-label` on icon buttons, `aria-busy`, `aria-live`, `role="alert"`)
- [x] Write automated Vitest + Testing Library tests for keyboard/pointer swipes, LIFO undo, and asymmetric scoring
- [x] Verify Slow 3G network cancellation in Chrome DevTools and finalize `AI_FAILURE_AUDIT.md`
