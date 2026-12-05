# Task Decomposition — Lab 4 Homework 1

## Goal
Build a Production Multi-Route Photo & Evidence Gallery SPA using React 19, React Router v7, `useSearchParams()`, and native HTML5 `<dialog>` with WCAG 2.2 AA compliance and 100/100 Lighthouse performance.

## Work Breakdown Structure (WBS)
- [x] **Task 0 — Scaffold & Governance**: Initialize Vite + React 19 + `react-router` v7, create governance files (`project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, `.env.example`).
- [x] **Task 1 — Multi-Route Layout & Data**: Create mock photo/evidence dataset and `PhotoGalleryLayout.jsx` with React Router v7 `<Routes>`, `<Outlet />`, `<NavLink>`, and responsive CSS Grid.
- [x] **Task 2 — Deep Linking (`useSearchParams`)**: Sync category filters (`?category=...`) and selected photo modal (`?photoId=...`) with URL query parameters.
- [x] **Task 3 — Native HTML5 `<dialog>` Lightbox**: Implement accessible modal viewer with `dialogRef.current.showModal()` / `close()`, `onClose` URL sync, and keyboard/focus management.
- [x] **Task 4 — Performance & WCAG 2.2 AA Audit**: Verify CLS = 0, explicit `aspect-ratio`, `aria-label` on controls, automated Vitest integration tests, and finalize `AI_FAILURE_AUDIT.md`.
