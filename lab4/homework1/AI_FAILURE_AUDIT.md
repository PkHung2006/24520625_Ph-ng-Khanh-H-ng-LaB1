# AI Failure Audit — Homework 1 (Photo & Evidence Gallery SPA)

This post-mortem documents concrete AI-generated anti-patterns, rendering bugs, Lighthouse performance/SEO bottlenecks, and testing gaps encountered while building the **Production Multi-Route Photo & Evidence Gallery SPA**, along with manual engineering verification and remediation.

---

### Entry #1: Unescaped `<` Character Inside Inline SVG XML (`fd-202` Broken Image)
- **Category**: SVG XML Parsing Failure / Runtime Rendering Bug
- **File / Component**: `src/data/photos.js`
- **What AI Generated (Broken)**:
  ```js
  gridText: 'PEAK 41.2 C · NOMINAL THRESHOLD < 60 C',
  // Interpolated raw into SVG markup:
  `<text x="72" y="302">${gridText}</text>`
  ```
- **Why It Failed (Engineering Analysis)**:
  - SVG data URIs (`data:image/svg+xml`) are parsed strictly as XML. Leaving a raw `<` character inside `<text>` caused an XML syntax error, breaking the image for card `fd-202` ("Substation Thermal Profile Scan") and falling back to alt text in the browser.
- **Manual Fix & Verification**:
  - Added an `escapeXml()` helper in `src/data/photos.js` to escape `&`, `<`, `>`, `"`, and `'` before interpolating strings into SVG markup.
  - Verified visually in `http://localhost:4173/` that all 6 evidence cards render cleanly, and verified with `npm test`, `npm run lint`, and `npm run build`.

---

### Entry #2: Naive `setSearchParams({})` Wiping Active Category Filter on `<dialog>` Close
- **Category**: URL Search Params Sync / State Loss Anti-Pattern
- **File / Component**: `src/pages/GalleryPage.jsx`
- **Typical AI Anti-Pattern Avoided**:
  ```jsx
  // Anti-pattern: clears ALL search params, wiping ?category=evidence
  <dialog ref={dialogRef} onClose={() => setSearchParams({})} />
  ```
- **Why It Fails (Engineering Analysis)**:
  - Calling `setSearchParams({})` resets the entire query string instead of only removing `photoId`. Users filtering by `/?category=evidence&photoId=ev-101` would unexpectedly lose their active category filter whenever they closed the lightbox via `Esc` or the close button.
- **Manual Fix & Verification**:
  - Cloned `const nextParams = new URLSearchParams(searchParams)` and called `nextParams.delete('photoId')` inside `handleCloseModal()`.
  - Verified via Vitest integration test (`GalleryPage.test.jsx`) and manual browser reload/Esc testing.

---

### Entry #3: Lighthouse Performance (62 → 99–100) & SEO (92 → 100) Bottlenecks
- **Category**: LCP Lazy-Loading Penalty, Uncompressed Preview Assets & Missing `robots.txt`
- **File / Component**: `src/pages/GalleryPage.jsx`, `vite.config.js`, `public/robots.txt`
- **What AI Generated (Suboptimal Initial Build)**:
  ```jsx
  // Applied loading="lazy" to every card, including the above-the-fold LCP image
  <img src={photo.src} alt={photo.alt} loading="lazy" />
  ```
- **Why It Failed (Engineering Analysis)**:
  - Applying `loading="lazy"` to above-the-fold images delays Largest Contentful Paint (LCP).
  - `vite preview` serves production assets uncompressed by default (~270 kB raw JS), increasing simulated mobile transfer time.
  - Without `public/robots.txt`, SPA fallback returned HTML for `/robots.txt`, costing 8 SEO points (92/100).
- **Manual Fix & Verification**:
  - Updated `GalleryPage.jsx` to use `loading={index < 2 ? 'eager' : 'lazy'}` and `fetchPriority={index === 0 ? 'high' : 'auto'}` with `decoding="async"`.
  - Added `public/robots.txt` (`User-agent: *\nAllow: /`) and a lightweight `node:zlib` gzip + immutable cache middleware in `vite.config.js` (`configurePreviewServer`), cutting transfer size from ~293 kB to ~95 kB.
  - Re-ran Chrome DevTools Lighthouse in Incognito with Network throttling disabled: **Performance 99, Accessibility 100, Best Practices 100, SEO 100**.

---

### Entry #4: WCAG 2.2 AA Accessibility Risks (Unlabelled Icon Buttons & Non-Semantic Triggers)
- **Category**: Accessibility / Unlabelled IconButtons Anti-Pattern
- **File / Component**: `src/components/PhotoLightboxDialog.jsx`, `src/pages/GalleryPage.jsx`
- **Typical AI Anti-Pattern Avoided**:
  ```jsx
  // Anti-pattern: icon-only button without accessible name & clickable <div>
  <div onClick={() => openPhoto(photo.id)}>...</div>
  <button onClick={close}>✕</button>
  ```
- **Why It Fails (Engineering Analysis)**:
  - Icon-only close buttons (`✕`) without `aria-label` and clickable `<div>`/`<img>` elements fail WCAG 2.2 AA keyboard navigation and screen-reader name checks.
- **Manual Fix & Verification**:
  - Added explicit `aria-label="Close photo lightbox"`, `aria-label="Previous photo"`, and `aria-label="Next photo"` on dialog controls.
  - Wrapped gallery cards in semantic `<button type="button" className="photo-trigger">` with descriptive `aria-label`, added `aria-pressed` on category filter buttons, and added a skip-to-content link in `PhotoGalleryLayout.jsx`.
  - Verified **100/100 Accessibility** in Lighthouse and `getByRole('button', { name })` assertions in Vitest.

---

### Entry #5: Missing Native `<dialog>` Methods in `jsdom` Test Environment
- **Category**: Automated Testing Environment Gap (`jsdom`)
- **File / Component**: `src/pages/GalleryPage.test.jsx`
- **What Failed**:
  - `jsdom` does not natively implement `HTMLDialogElement.prototype.showModal()` or `.close()`, causing Vitest integration tests to fail when verifying `<dialog>` open/close lifecycle synced to `useSearchParams()`.
- **Manual Fix & Verification**:
  - Added minimal `beforeAll` stubs for `showModal()` and `close()` in `GalleryPage.test.jsx` that toggle `this.open` and dispatch the native `close` event.
  - Verified `npm test` passes (`4/4` tests in `GalleryPage.test.jsx`).

---

### Entry #6: Preventing Nested `.git` Repository Conflict During Scaffolding
- **Category**: Git Hygiene & Repository Structure
- **File / Component**: `homework1/` inside parent repo `d:\homework\lab4`
- **Typical AI Anti-Pattern Avoided**:
  - Running `git init` blindly inside `d:\homework\lab4\homework1` when the parent directory `d:\homework\lab4` is already a Git repository, which would create a broken nested Git repo/submodule.
- **Manual Fix & Verification**:
  - Verified `git -C d:\homework\lab4 rev-parse --is-inside-work-tree` returned `true` before committing.
  - Committed all work cleanly to the parent repository using scoped atomic Conventional Commits (`init:`, `feat:`, `test:`, `perf:`, `chore:`, `fix:`).
