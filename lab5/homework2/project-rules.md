# Project Rules — Homework 2 (Esports Fair-Play Appeal Tribunal)

## 1. Architecture & Routing (React Router v7)
- Use React Router v7 declarative APIs (`<Routes>`, `<Route>`, `<Outlet />`, `<NavLink className={({ isActive }) => ...}>`, `useParams()`).
- Strictly forbidden: legacy React Router v5 APIs (`<Switch>`, `<Redirect>`, `exact`, `activeClassName`).
- Provide explicit 404 boundary guards (`role="alert"`) for invalid `:playerID` routes.

## 2. State & Synchronous Form Validation
- Form validation must be derived **synchronously during the render pass** via React Context (`FormContext`) — zero `useEffect` validation waterfalls.
- Derived metrics (e.g., Disproportionality Matrix) must be computed during render (`useMemo`), never synced via `useEffect` + `useState`.

## 3. Data Fetching & Side Effects
- All `fetch` calls inside `useEffect` must use `AbortController` with `signal.aborted` guards in `try/catch/finally` and `return () => controller.abort()`.
- Timers (`useAppealSlaTimer`) must compute remaining time from absolute system clock deltas (`deadline - Date.now()`) and resync on `visibilitychange` (zero tab-drift).

## 4. Backend & Security (Express + Mongoose 8)
- Read `process.env.MONGODB_URI` with a startup guard; never hardcode credentials.
- Use Mongoose 8 `async/await` patterns only — no deprecated connection flags (`useNewUrlParser`, `useUnifiedTopology`) and no removed Mongoose 5 callbacks.
- Configure `cors({ origin: process.env.CLIENT_ORIGIN })` and validate all `POST` payloads before persistence.

## 5. Accessibility (WCAG 2.2 AA) & Semantic HTML
- Bind form labels and errors with `useId()`, `aria-invalid`, `aria-describedby`, and `role="alert"`.
- Render structured key-value data (dossiers, submitted appeal summaries) using `<dl>`, `<dt>`, and `<dd>`.
- Every icon-only button must have an explicit `aria-label`.

## 6. Git & Engineering Workflow
- Follow the 4-Stage Contract-First Loop: `Contract -> Fail Test -> Implement -> Refactor`.
- Use atomic Conventional Commits (`init:`, `feat:`, `fix:`, `test:`, `docs:`, `refactor:`).
