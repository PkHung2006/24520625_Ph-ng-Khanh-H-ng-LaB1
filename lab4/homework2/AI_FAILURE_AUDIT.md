# AI Failure Audit — Homework 2 (Esports Fair-Play Appeal Tribunal)

This post-mortem documents concrete AI-generated anti-patterns, environment pitfalls, and static-analysis failures encountered while building the **Himass & TanVuu** Full-Stack Appeal Tribunal, along with manual engineering verification and remediation.

---

### Entry #1: Synchronous `setState` Inside `useEffect` (`react(set-state-in-effect)`)
- **Category**: `useEffect` Cascading Render / React 19 Compiler Rule Violation
- **File / Component**: `client/src/hooks/useAppealSlaTimer.js`
- **What AI Generated (Broken / Anti-Pattern)**:
  ```js
  useEffect(() => {
    if (!deadlineMs || Number.isNaN(deadlineMs)) {
      setRemainingMs(0); // Synchronous setState inside effect body
      return undefined;
    }
    setRemainingMs(computeRemaining());
    // ...
  }, [deadlineMs, initialServerTimeIso]);
  ```
- **Why It Failed (Engineering Analysis)**:
  - Running `npm run lint` (`oxlint` with React 19 hooks rules) flagged `react(set-state-in-effect)`. Calling `setState` synchronously inside `useEffect` causes an extra cascading render pass and forces the React Compiler to skip optimizing the hook.
- **Manual Fix & Verification**:
  - Refactored `useAppealSlaTimer.js` so `useEffect` only subscribes to external systems (`window.setInterval` and `document` `visibilitychange` + `/api/health` resync) and updates `nowMs` / `serverSync` strictly inside asynchronous callbacks.
  - Derived `remainingMs` synchronously during render: `Math.max(0, deadlineMs - (nowMs + serverSync.offsetMs))`.
  - Verified with `npm run lint` (`0 warnings, 0 errors`) and `npm run build` (`237ms`).

---

### Entry #2: Windows `localhost` IPv6 (`::1:27017`) Resolution Mismatch for MongoDB
- **Category**: Environment & Full-Stack Persistence Configuration
- **File / Component**: `.env.example`, `server/.env`
- **What AI Generated (Fragile Default)**:
  ```env
  MONGODB_URI=mongodb://localhost:27017/esports_tribunal
  ```
- **Why It Failed (Engineering Analysis)**:
  - On Windows + modern Node.js, `localhost` resolves to IPv6 `::1` first. `Test-NetConnection -ComputerName localhost -Port 27017` reported `WARNING: TCP connect to (::1 : 27017) failed` because MongoDB bound to IPv4 `127.0.0.1:27017`.
- **Manual Fix & Verification**:
  - Updated `MONGODB_URI` in both `.env.example` and `server/.env` to explicit IPv4 `mongodb://127.0.0.1:27017/esports_tribunal`.
  - Verified live connection (`Connected to MongoDB`, `Seeded initial dossiers: himass, tanvuu`) and HTTP 200/201/400/404 responses against Express.

---

### Entry #3: Preventing `useEffect` Form Validation Waterfalls & State Reset Loops
- **Category**: `useEffect` Validation Loop / Derived State Anti-Pattern
- **File / Component**: `client/src/components/SimpleForm.jsx`, `client/src/components/DossierView.jsx`
- **Typical AI Anti-Pattern Avoided**:
  ```js
  // Anti-pattern: chaining useEffect to validate fields and reset form on playerID change
  useEffect(() => {
    setErrors(validateAppeal(values));
  }, [values]);
  useEffect(() => {
    setValues(INITIAL_VALUES);
  }, [playerID]);
  ```
- **Why It Fails (Engineering Analysis)**:
  - Synchronizing derived validation errors via `useEffect` introduces cascading re-renders per keystroke, stale UI flashes, and potential infinite loops.
- **Manual Fix & Verification**:
  - Computed `const errors = validateAppeal(values)` and `const isValid = Object.keys(errors).length === 0` synchronously during the render pass inside `SimpleForm.jsx` and exposed them via `FormContext.Provider`.
  - Reset form state cleanly across route changes by keying the component (`<SimpleForm key={dossier.playerID} ... />`) in `DossierView.jsx` with zero `useEffect` hooks.
  - Verified client-side validation rules match Express `POST /api/appeals` validation 1:1.

---

### Entry #4: Enforcing Mongoose 8 `async/await` & Secret Hygiene (No Legacy Callbacks / Flags)
- **Category**: Removed Mongoose 5 Callbacks & Hardcoded DB Secrets
- **File / Component**: `server/server.js`
- **Typical AI Anti-Pattern Avoided**:
  ```js
  // Anti-pattern: hardcoded URI, deprecated flags, and removed Mongoose 5 callback
  mongoose.connect('mongodb://admin:pass@cluster...', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
  Dossier.findOne({ playerID }, (err, doc) => { ... });
  ```
- **Why It Fails (Engineering Analysis)**:
  - Mongoose 8 removed callback arguments (throwing runtime errors) and deprecated connection flags; committing hardcoded URIs leaks credentials.
- **Manual Fix & Verification**:
  - Added startup guard `if (!process.env.MONGODB_URI) throw new Error(...)`, connected via `await mongoose.connect(process.env.MONGODB_URI)`, and used `async/await` with `.lean()` for read endpoints and `crypto.randomUUID()` for appeal IDs.
  - Confirmed `server/.env` is excluded by `.gitignore` and absent from `git log`.

---

### Entry #5: Race Conditions on Rapid Dossier Route Switching (`/dossier/himass` ↔ `/dossier/tanvuu`)
- **Category**: Leaky Async Effects / Out-of-Order Network Responses
- **File / Component**: `client/src/hooks/useDossier.js`
- **Typical AI Anti-Pattern Avoided**:
  - Using a leaky `let didCancel = false` boolean without cancelling the underlying HTTP request, allowing slow responses to waste bandwidth or race under Slow 3G.
- **Manual Fix & Verification**:
  - Instantiated `new AbortController()` inside `useEffect`, passed `{ signal: controller.signal }` to `fetch()`, guarded all state updates with `if (!controller.signal.aborted)` across `try / catch / finally`, and returned `() => controller.abort()`.
  - Verified clean cancellation behavior and zero unhandled `AbortError` logs.
