# AI Failure Mode Audit — Lab 4 Homework 3

> **Evaluation Weight:** 15% of Total Lab Grade  
> **Purpose:** Document any AI-generated bugs, deprecated API hallucinations, or anti-patterns encountered during Homework 3 development, along with manual engineering verification and fixes.

## Audit Log

| # | Area | AI Failure / Hallucination | Root Cause | Manual Engineering Fix & Verification |
|---|------|----------------------------|------------|---------------------------------------|
| 1 | *(Pending)* | *(Log any hallucinated APIs, React Router v5 syntax, Mongoose 5 callbacks, `useEffect` score loops, or missing `aria-label` during development)* | — | — |

## Pre-Submission Verification Checklist
- [ ] Zero React Router v5 legacy patterns (`<Switch>`, `exact`, `activeClassName`)
- [ ] Zero `useEffect` loops for derived state (Asymmetric Score computed synchronously in render)
- [ ] Zero hardcoded MongoDB URIs or secrets in tracked files
- [ ] Zero deprecated Mongoose flags (`useNewUrlParser`, `useUnifiedTopology`) or callbacks
- [ ] All icon-only action buttons have explicit `aria-label` attributes
- [ ] `AbortController` cancels in-flight requests cleanly under Slow 3G throttling
