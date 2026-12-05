# Project Rules — Lab 4 Homework 4

## 1. Routing & Performance (React Router v7)
- Use React Router v7 (`<Routes>`, `<Route element={...}>`, `<Outlet />`, `<NavLink className={({ isActive }) => ...}>`, `useParams()`, `useSearchParams()`).
- NEVER use deprecated React Router v5 APIs (`<Switch>`, `<Redirect>`, `exact`, `activeClassName`, `component={...}`).
- Use `React.lazy()` + `<Suspense fallback={...}>` with dimension-matched skeletons (`aria-busy="true"`, `aria-live="polite"`) for zero layout shift (`CLS = 0`).

## 2. Synchronous Form Validation & Accessibility (WCAG 2.2 AA)
- Compute form validation errors and `isValid` synchronously during the render pass via React Context (`FormContext`) — NEVER chain `useEffect` hooks for validation.
- Bind labels and error messages with `useId()`, `aria-invalid`, `aria-describedby`, and `role="alert"`.
- Ensure all icon-only buttons have explicit `aria-label` attributes and use semantic HTML (`<dl>`, `<dt>`, `<dd>`, `<dialog>`).

## 3. Data Fetching Hygiene
- Encapsulate API fetching in custom hooks using `AbortController`.
- Guard state updates with `if (!controller.signal.aborted)` inside `try/catch/finally` and call `controller.abort()` in the `useEffect` cleanup function.

## 4. Backend & Database (Express + Mongoose 8)
- Read `MONGODB_URI` exclusively from `process.env.MONGODB_URI` — NEVER hardcode credentials or connection strings.
- Use Mongoose 8 `async/await` queries (`.lean()` for read endpoints) — NEVER use removed Mongoose 5 callbacks or deprecated `useNewUrlParser`/`useUnifiedTopology` options.
- Configure CORS via `cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' })` and validate POST payloads strictly.

## 5. Engineering Workflow
- Follow the 4-stage Contract-First Loop: `[1] Contract -> [2] Fail Test -> [3] Implement -> [4] Refactor`.
- Use atomic Conventional Commits (`init:`, `docs:`, `feat:`, `test:`, `fix:`, `refactor:`).
