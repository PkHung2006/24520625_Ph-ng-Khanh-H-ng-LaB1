# Task Decomposition

## Sprint 1 — Router Migration

### 1. Router layout
- Create `/people` with a list of people and an `<Outlet />` for child routes.
- Use `NavLink` to highlight the selected person.
- Verify that clicking a name updates the URL and keeps the list visible.
- Commit: `feat: router layout`

### 2. Detail route handling
- Create `/people/:id` and read the ID with `useParams()`.
- Show the matching person's name and role. Show a 404 message for an unknown ID.
- Load `PersonDetail` with `React.lazy()` and show a matching skeleton with `Suspense`.
- Add `aria-busy="true"` and `aria-live="polite"` to the loading fallback.
- Check direct URL access, layout stability (CLS = 0), and a clean browser console.
- Commit: `feat: detail route handling`