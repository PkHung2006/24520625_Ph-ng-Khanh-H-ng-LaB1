# AI Failure Mode Audit — Lab 4 Homework 4 (`<SituationshipAnalyzer />`)

> Worth 15% of Total Lab Grade. Documents engineering verification against common AI hallucinations, legacy React anti-patterns, and architectural failure modes encountered or prevented during Homework 4.

---

## Audited Failure Modes & Engineering Fixes

### Issue #1: 'Situationship' Boolean Soup Instead of Deterministic FSM
- **Sprint / File:** Sprint 1 — `client/src/fsm/relationshipFsm.js`
- **AI Failure / Anti-Pattern:** Naive AI-generated implementations model relationship state with independent booleans (`isDating`, `isLoved`, `hasTitle`, `isGhosted`), allowing contradictory UI states (e.g., `isDating=true && isLoved=false && isGhosted=true` simultaneously).
- **Root Cause & Verification:** Inspected state transitions against `hen-ho-khong-yeu-spec.ts` and verified invalid transitions (such as `DATING_NO_LOVE -> FRIENDS`) via Node assertion script.
- **Manual Fix Applied:** Replaced boolean flags with a strict 4-phase Finite State Machine (`PHASES`: `FRIENDS`, `DATING_NO_LOVE`, `OFFICIAL_LOVE`, `GHOSTED_EXIT`), an explicit `ALLOWED_TRANSITIONS` whitelist, and an immutable `relationshipReducer`.

### Issue #2: `useEffect` Validation & Derived Score Waterfalls
- **Sprint / File:** Sprint 1 & Sprint 3 — `client/src/fsm/relationshipFsm.js`, `client/src/components/SituationshipAnalyzer.jsx`
- **AI Failure / Anti-Pattern:** Generative AI frequently stores derived scores (`emScore`, `aiDoScore`) and form validation errors in separate `useState` hooks synchronized via chained `useEffect` hooks, causing cascading re-renders and stale UI values.
- **Root Cause & Verification:** Audited component render flow against `project-rules.md` (zero `useEffect` for validation or derived metrics).
- **Manual Fix Applied:** Implemented pure synchronous helpers (`deriveEffortMetrics(state)` and `validateSignalForm(signalForm)`) executed directly during the render pass with zero `useEffect` hooks.

### Issue #3: Uncancelled Ghosting Promises & Stale Timers on Target Switch
- **Sprint / File:** Sprint 2 — `client/src/hooks/useGhostingTimer.js`
- **AI Failure / Anti-Pattern:** AI often writes `setTimeout` + `let didCancel = false` without `AbortController`, leaving pending promises unresolved when switching from `'EM'` to `'AI_DO'` or unmounting, risking memory leaks and late `GHOSTED_EXIT` transitions.
- **Root Cause & Verification:** Verified `useGhostingTimer` cleanup behavior when `activeTarget` changes mid-countdown and ensured all state updates are guarded by `!controller.signal.aborted`.
- **Manual Fix Applied:** Built an abortable `waitForGhostTimeout(ms, signal)` helper driven by `new AbortController()` inside `useEffect`, calling `controller.abort()` and `clearInterval(tickId)` in cleanup and on target switch.

### Issue #4: Missing Accessible Form Bindings & Silent Red-Flag Alerts
- **Sprint / File:** Sprint 3 — `client/src/components/SituationshipAnalyzer.jsx`
- **AI Failure / Anti-Pattern:** AI-generated forms frequently omit unique `id`/`htmlFor` pairs, omit `aria-invalid`/`aria-describedby` on invalid inputs, and render alerts in plain `<div>` elements invisible to screen readers.
- **Root Cause & Verification:** Audited DOM structure and WCAG 2.2 AA compliance for 375px mobile viewport and keyboard/screen-reader accessibility.
- **Manual Fix Applied:** Generated stable unique IDs with React's `useId()` for every input and error message, added `aria-invalid`, `aria-describedby`, `role="alert"`, and wrapped Red-Flag + Ghosting announcements in `<output role="status" aria-live="polite">`.

---

## Verification Summary
- **Production Build:** `vite build` passed cleanly (`0` errors, `0` warnings).
- **FSM Assertion Check:** Passed (`emScore: 10`, `aiDoScore: 50`, `isRedFlag: true`, invalid transitions blocked).
- **Git Hygiene:** Atomic Conventional Commits across Sprints 0–4; `.env` and `node_modules/` excluded via `.gitignore`.
