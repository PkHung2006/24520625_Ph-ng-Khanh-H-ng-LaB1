# Task Decomposition — Lab 4 Homework 4: 'Hẹn Hò Nhưng Không Yêu' State Machine (`<SituationshipAnalyzer />`)

## Goal
Build `<SituationshipAnalyzer />` (V-Pop FSM) solving 'Situationship' Boolean Soup with a strict Finite State Machine, Asymmetric Effort Reducer with Pure Derived State, a 5-second 'Seen Không Rep' Ghosting Timer with `AbortController`, and a WCAG 2.2 AA 375px mobile-first UI.

## Sprint 0: Project Setup & Governance
- [x] Initialize Git repository and `.gitignore`
- [x] Create governance files (`project-rules.md`, `TASK_DECOMPOSITION.md`, `.env.example`, `AI_FAILURE_AUDIT.md`)
- [x] Scaffold `client/` (Vite + React 19 + React Router v7)
- [x] Scaffold `server/` (Express + CORS + Mongoose 8 + dotenv)
- [x] Make initial atomic Git commit

## Sprint 1: Finite State Machine & Asymmetric Effort Derived State
- [x] Ban Boolean Soup with 4-phase `PHASES` (`FRIENDS`, `DATING_NO_LOVE`, `OFFICIAL_LOVE`, `GHOSTED_EXIT`) and `ALLOWED_TRANSITIONS`
- [x] Implement immutable `relationshipReducer` for `TRANSITION`, `ADD_SIGNAL`, `SWITCH_TARGET`, and `RESET`
- [x] Implement pure `deriveEffortMetrics(state)` for asymmetric scoring (`Em cố trăm lần` vs `Ai đó một phần`) and Red-Flag derivation
- [x] Verify FSM transitions and derived metrics, then commit Sprint 1

## Sprint 2: 'Seen Không Rep' Ghosting Timer & AbortController Hook
- [x] Implement `useGhostingTimer` custom hook with 5-second reply timeout and `AbortController`
- [x] Abort pending promises cleanly when switching target to `'AI_DO'` or unmounting
- [x] Trigger `'GHOSTED_EXIT'` / ghosting status cleanly without memory leaks

## Sprint 3: `<SituationshipAnalyzer />` 375px UI, `useId()` & `<output>` Accessibility
- [ ] Build `<SituationshipAnalyzer />` with semantic HTML and 375px mobile-first responsive CSS
- [ ] Bind all signal form inputs with `useId()`, `aria-invalid`, and synchronous validation
- [ ] Announce Red-Flag and Ghosting alerts via `<output role="status" aria-live="polite">`

## Sprint 4: Verification, Optional Backend Persistence & AI Failure Audit
- [ ] Test 375px layout, keyboard navigation, and DevTools Console/Network cleanliness
- [ ] (Optional) Connect `server/` Express + Mongoose 8 API for persisting `EffortSignal` logs
- [ ] Complete `AI_FAILURE_AUDIT.md` and final atomic Git commits
