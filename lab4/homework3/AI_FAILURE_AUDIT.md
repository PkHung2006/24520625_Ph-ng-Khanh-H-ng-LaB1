# AI Failure Mode Audit — Lab 4 Homework 3

> **Evaluation Weight:** 15% of Total Lab Grade  
> **Project:** Full-Stack Interactive Card-Swipe Deck — *"Hẹn Hò Nhưng Không Yêu"* Edition  
> **Purpose:** Document AI failure modes, deprecated API hallucinations, and anti-patterns prevented or resolved during Homework 3 engineering verification.

## Audit Log

| # | Area | AI Failure / Anti-Pattern Risk | Root Cause | Engineering Verification & Resolution |
|---|------|--------------------------------|------------|---------------------------------------|
| 1 | Routing (`App.jsx`) | Legacy React Router v5 `<Switch>` / `component={...}` / `exact` | Outdated training snippets mixing v5 and v7 syntax | Enforced React Router v7 `<Routes>`, `<Route element={...}>`, `<Outlet context={...} />`, and `<NavLink className={({ isActive }) => ...}>`. Verified with `oxlint` and `vite build`. |
| 2 | Derived State (`SwipeDeck.jsx`) | Storing asymmetric score in separate `useState` synchronized via `useEffect([history])` | Cascading double-render waterfall and risk of stale score after LIFO Undo | Replaced with pure synchronous derived calculation `computeSwipeSummary(history)` during render pass (`scoring.js`). Verified via Vitest unit + Backspace undo integration tests. |
| 3 | Async Fetching (`useSwipeDeckApi.js`) | Leaky `didCancel` boolean flag or missing abort guard in `finally` | Out-of-order state updates and React state warnings on unmount/reload | Implemented `AbortController` with `return () => controller.abort()` and `if (!controller.signal.aborted)` guards in `try`, `catch`, and `finally`. |
| 4 | Backend DB (`server.js`) | Hardcoded MongoDB URI, deprecated `useNewUrlParser`/`useUnifiedTopology` flags, or Mongoose 5 callbacks | Legacy Mongoose 5 tutorials in LLM weights | Added strict `if (!process.env.MONGODB_URI) throw new Error(...)` guard, `.env` in `.gitignore`, modern `await mongoose.connect(process.env.MONGODB_URI)` without deprecated options, and `.lean()` on `GET` endpoints. Verified via live MongoDB smoke test. |
| 5 | Accessibility (`SwipeDeck.jsx`) | Unlabelled icon-only buttons (`✕`, `↺`, `★`, `♥`) | Visual-only button generation omitting screen-reader semantics | Added explicit `aria-label` on all 4 action buttons, `aria-hidden="true"` on decorative icons, `aria-live="polite"` status announcements, and `<dl>/<dt>/<dd>` semantic lists. Verified in `SwipeDeck.test.jsx`. |

## Pre-Submission Verification Checklist
- [x] Zero React Router v5 legacy patterns (`<Switch>`, `exact`, `activeClassName`)
- [x] Zero `useEffect` loops for derived state (Asymmetric Score computed synchronously in render)
- [x] Zero hardcoded MongoDB URIs or secrets in tracked files (`.env` ignored by Git)
- [x] Zero deprecated Mongoose flags (`useNewUrlParser`, `useUnifiedTopology`) or callbacks
- [x] All icon-only action buttons have explicit `aria-label` attributes (WCAG 2.2 AA)
- [x] `AbortController` cancels in-flight requests cleanly on unmount/reload
- [x] Automated Vitest suite passes (`npm test`), `oxlint` passes with 0 errors/warnings, and `vite build` succeeds
