# Project Rules — Lab 4 Homework 3: Interactive Card-Swipe Deck ("Hẹn Hò Nhưng Không Yêu" Edition)

## 1. Core Engineering Philosophy
- Strict 4-Stage Contract-First Loop: **Contract -> Fail Test -> Implement -> Refactor**.
- Atomic Git Commits using Conventional Commits (`init:`, `feat:`, `test:`, `fix:`, `docs:`, `refactor:`).
- Zero unhandled promise rejections, zero console warnings, deterministic single-render state updates.

## 2. Frontend Rules (React 19 + React Router v7)
- **Routing**: Use React Router v7 (`<Routes>`, `<Route element={...}>`, `<Outlet />`, `<NavLink className={({ isActive }) => ...}>`). Never use legacy v5 `<Switch>`, `component={...}`, or `exact`.
- **Derived State**: Compute asymmetric score and remaining deck directly during render (or `useMemo`). Never use `useEffect` + `useState` chains to mirror derived state.
- **Data Fetching**: Every async `fetch` inside `useEffect` MUST use `AbortController` with cleanup `() => controller.abort()` and `if (!controller.signal.aborted)` guards in `try / catch / finally`.
- **Event Handling**: Support dual Keyboard (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `Backspace`) and Pointer (`onPointerDown`, `onPointerUp`) gestures.
- **Accessibility (WCAG 2.2 AA)**: Every icon-only button MUST have a descriptive `aria-label`. Loading skeletons must use `aria-busy="true"` and `aria-live="polite"`. Error alerts must use `role="alert"`.
- **Styling**: Use native CSS Grid and `@media` queries (no `react-media`, no Material-UI v4, no `defaultProps`).

## 3. Backend Rules (Express + Mongoose 8)
- **Secrets**: Never hardcode MongoDB connection strings. Enforce `if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing');`.
- **Mongoose 8**: Use `await mongoose.connect(process.env.MONGODB_URI)` without deprecated flags (`useNewUrlParser`, `useUnifiedTopology`). Use `async/await` (never Mongoose 5 callbacks).
- **Performance & Validation**: Use `.lean()` on read-only `GET` queries. Validate `POST` request bodies strictly, return `400` on invalid input, and generate IDs with `crypto.randomUUID()` when needed.
- **CORS**: Configure `cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' })`.
