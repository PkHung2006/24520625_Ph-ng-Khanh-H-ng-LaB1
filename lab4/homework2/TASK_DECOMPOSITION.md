# Task Decomposition — Homework 2: Full-Stack Esports Fair-Play Appeal Tribunal

## Sprint 0: Project Setup & Governance
- [x] Initialize Git repository and `.gitignore`
- [x] Scaffold `client/` (Vite + React 19 + React Router v7)
- [x] Scaffold `server/` (Express + Mongoose 8 + CORS + dotenv)
- [x] Author `project-rules.md`, `TASK_DECOMPOSITION.md`, `AI_FAILURE_AUDIT.md`, and `.env.example`

## Sprint 1: Backend Express + Mongoose 8 REST API
- [ ] Configure `server/server.js` with `process.env.MONGODB_URI` guard, CORS, and JSON middleware
- [ ] Define Mongoose 8 schemas/models for `Dossier` and `Appeal` (with seed data for `himass` & `tanvuu`)
- [ ] Implement `GET /api/dossiers`, `GET /api/dossiers/:playerID` (with 404 handling)
- [ ] Implement `GET /api/appeals` and `POST /api/appeals` with payload validation & `crypto.randomUUID()`

## Sprint 2: Multi-Route Dossier Navigation & Disproportionality Matrix
- [ ] Build `FairPlayAppealPortal.jsx` layout with React Router v7 `<NavLink>` & `<Outlet />`
- [ ] Implement `/dossier/:playerID` (`himass`, `tanvuu`) and 404 boundary in `DossierView.jsx`
- [ ] Implement custom hook with `AbortController` for fetching dossier data
- [ ] Compute Disproportionality Derived Matrix via `useMemo()` and render details with `<dl>/<dt>/<dd>`

## Sprint 3: Context-Driven Appeal Form Engine
- [ ] Create `FormContext.js` (`createContext`, `useFormContext`)
- [ ] Build `SimpleForm.jsx` with synchronous derived validation (zero `useEffect` loops)
- [ ] Build accessible `InputField.jsx` (`useId`, `aria-invalid`, `aria-describedby`, `role="alert"`)
- [ ] Build `ShowData.jsx` semantic `<dl>` inspector for submitted appeal data

## Sprint 4: Zero-Drift SLA Countdown Hook
- [ ] Implement `useAppealSlaTimer.js` using system clock delta (`deadline - Date.now()`)
- [ ] Attach `visibilitychange` listener to prevent tab-throttling drift
- [ ] Integrate SLA countdown banner into the Appeal Portal

## Sprint 5: Verification, Accessibility & Post-Mortem Audit
- [ ] Verify `AbortController` request cancellation under Chrome DevTools Slow 3G
- [ ] Verify zero-drift countdown across background tab switches
- [ ] Verify WCAG 2.2 AA compliance and zero console warnings
- [ ] Complete `AI_FAILURE_AUDIT.md` with documented AI issues and engineering fixes
