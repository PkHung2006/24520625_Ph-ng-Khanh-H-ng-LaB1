# Project Rules — Lab 4 Homework 1 (Photo & Evidence Gallery SPA)

## Architecture & Modern Standards
- **Routing**: Use React Router v7 (`react-router`) with `<BrowserRouter>`, `<Routes>`, `<Route>`, `<Outlet />`, `<NavLink className={({ isActive }) => ...}>`, and `useSearchParams()`.
- **Forbidden Legacy APIs**:
  - No React Router v5 syntax (`<Switch>`, `<Redirect>`, `exact`, `activeClassName`, `component={...}`).
  - No `react-media`, `typeface-roboto`, `Component.defaultProps`, or Material-UI v4 (`@material-ui/core`).
  - No `useEffect` validation waterfalls or leaky `didCancel` boolean flags.
- **Layout & Styling**: Native CSS Grid (`grid-template-columns`) and semantic HTML (`<main>`, `<nav>`, `<figure>`, `<figcaption>`, `<dl>/<dt>/<dd>`, `<dialog>`).
- **Modal Lightbox**: Use native HTML5 `<dialog>` with `showModal()` / `close()` synchronized with URL search params (`?photoId=...`).
- **Accessibility (WCAG 2.2 AA)**:
  - All icon-only buttons must have descriptive `aria-label`.
  - Proper keyboard navigation (`Esc` to close dialog, focus management).
  - Descriptive `alt` attributes on all gallery images.
- **Performance (Lighthouse 100/100, CLS = 0)**:
  - Explicit image dimensions / `aspect-ratio` to prevent layout shifts.
  - Lazy-load offscreen images (`loading="lazy"`) and route chunks where appropriate.

## Workflow & Git Hygiene
- Follow the 4-stage loop: Contract → Fail Test → Implement → Refactor.
- Atomic commits with Conventional Commits (`init:`, `feat:`, `fix:`, `test:`, `docs:`).
- Record any AI-generated bugs/hallucinations and manual fixes in `AI_FAILURE_AUDIT.md`.
