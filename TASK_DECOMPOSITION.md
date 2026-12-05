# Task Decomposition — Lab 4 Homework 4

## Sprint 0: Project Setup & Governance
- [x] Initialize Git repository and `.gitignore`
- [x] Create governance files (`project-rules.md`, `TASK_DECOMPOSITION.md`, `.env.example`, `AI_FAILURE_AUDIT.md`)
- [x] Scaffold `client/` (Vite + React 19 + React Router v7)
- [x] Scaffold `server/` (Express + CORS + Mongoose 8 + dotenv)
- [x] Make initial atomic Git commit

## Sprint 1: Backend API & Database Schema
- [ ] Define Mongoose 8 schemas and models
- [ ] Implement `server.js` with `process.env.MONGODB_URI` guard, CORS, and `GET`/`POST` routes
- [ ] Verify API endpoints and error handling (`400`/`404`)

## Sprint 2: Multi-Route SPA & Layout
- [ ] Configure React Router v7 `<Routes>`, nested `<Outlet />`, and `<NavLink>`
- [ ] Implement lazy-loaded routes with `<Suspense>` skeleton fallbacks
- [ ] Implement dynamic route parameter handling (`useParams()`) and 404 boundary

## Sprint 3: Context Form Engine / Interactive State & Custom Hook
- [ ] Implement synchronous derived state / Context validation (zero `useEffect` waterfalls)
- [ ] Implement custom data-fetching hook with `AbortController`
- [ ] Connect frontend UI to backend Express REST API

## Sprint 4: Verification, Accessibility & AI Failure Audit
- [ ] Verify `AbortController` request cancellation under Chrome DevTools Slow 3G
- [ ] Audit WCAG 2.2 AA accessibility and console cleanliness
- [ ] Complete `AI_FAILURE_AUDIT.md`
