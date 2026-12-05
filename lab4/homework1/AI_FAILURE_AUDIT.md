# AI Failure Audit — Lab 4 Homework 1

Document any AI-generated code failures, hallucinated APIs, accessibility omissions, or environment/testing gaps encountered during development, along with manual verification and engineering resolution steps.

## Audit Log

| # | Category | Failure / Risk Identified | Verification Method | Engineering Resolution |
|---|----------|---------------------------|---------------------|------------------------|
| 1 | Git Hygiene | Running `git init` inside `homework1/` when parent `d:\homework\lab4` is already a Git repository would create a nested `.git` repo/submodule conflict. | Checked `git -C d:\homework\lab4 rev-parse --is-inside-work-tree` before initializing. | Committed `homework1/` directly to the parent repository with scoped atomic commits (`init:`, `feat:`, `test:`). |
| 2 | URL Search Params Sync | Naive `setSearchParams({})` on `<dialog>` close (as in minimal snippets) wipes active `?category=...` filter when closing a photo modal. | Manual URL inspection & integration test (`?category=evidence&photoId=ev-101`). | Cloned `new URLSearchParams(searchParams)` and called `nextParams.delete('photoId')` so category filters persist on modal close. |
| 3 | Accessibility (WCAG 2.2 AA) | Icon-only close button (`✕`) inside `<dialog>` and clickable card images without semantic `<button>` wrappers fail screen-reader and keyboard navigation audits. | Static audit against WCAG 2.2 AA & Testing Library `getByRole('button', { name })`. | Added explicit `aria-label="Close photo lightbox"`, wrapped cards in `<button type="button" className="photo-trigger">`, and added `aria-pressed` on filter buttons. |
| 4 | Test Environment (`jsdom`) | `jsdom` does not implement `HTMLDialogElement.prototype.showModal()` or `.close()` natively, causing test failures when verifying `<dialog>` state transitions. | Executed `npm test` with Vitest + jsdom. | Added minimal `showModal` / `close` stubs in `GalleryPage.test.jsx` that toggle `dialog.open` and dispatch the native `close` event. |
| 5 | Performance (CLS = 0) | External CDN images can stall or lack intrinsic dimensions, causing Cumulative Layout Shift and degraded Lighthouse scores. | `vite build` bundle check + DOM attribute inspection. | Embedded lightweight deterministic SVG evidence frames with explicit `width="800"`, `height="500"`, `aspect-ratio: 16 / 10`, and `loading="lazy"`. |
