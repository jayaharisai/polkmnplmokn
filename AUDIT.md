# Portfolio audit

Checked on 2026-12-16: every source file read, ESLint, `tsc`, a spell check, a production build, a main-thread/frame-time measurement while scrolling, and screenshots at 390, 768, 1280, 1920 and 3840 px wide.

Status column: **fixed** = done in this pass, **open** = needs a decision or your content.

## 1. What was measured (before)

| Check | Result |
|---|---|
| ESLint / `tsc` | clean |
| Spelling (comments, copy, identifiers) | no real typos. Only technical words flagged (WebGL, Lenis, fintech …) |
| JS shipped | 198 KB gzip over all chunks, 4 routes (`/`, `/_not-found`, `/api/contact`) |
| Source | 3,300 lines, 14 components, 13 CSS files, 0 images (the whole look is code) |
| Frame time while scrolling, 1440×900, software GPU (lower is better) | process 110 ms, **learning 242 ms**, work 102 ms, contact 98 ms. Main thread only 1–5 % busy, so the cost is in painting and compositing, not JavaScript |
| Fixed `px` values in CSS | 220 (nothing scales on big screens) |
| `vh` units in CSS | 27 (jump on phones when the address bar moves) |

## 2. Findings

### Screens and sizes (the biggest problem)
| # | Finding | Status |
|---|---|---|
| S1 | Everything is sized in fixed px. At 3840×2160 the headline is 160 px (4 % of the width, against 10 % at 1280), and the nav, cards, forms and footer look tiny. At 1920 the page already feels smaller than at 1440 | fixed |
| S2 | Canvas effects use fixed px too (star 36 px, grain size, cursor, burst radius, scroll thumb) so they stay tiny on 4K | fixed |
| S3 | Ultra-wide (3440×1440) would be scaled by width alone and overflow vertically | fixed (scale uses the smaller of width and height) |
| S4 | `100vh` on phones and tablets jumps when the browser bar hides, so pinned sections stutter | fixed (`svh`) |
| S5 | Planet and burst use 15,400 grains on every device, including phones | fixed (fewer grains on small or slow screens) |
| S6 | Learning section on phones: the planet is a blurry smudge behind long text | fixed (smaller planet, calmer on narrow screens) |
| S7 | Hero scroll cue overlaps the sub-line on narrow phones | fixed |

### Smoothness and performance hotspots
| # | Finding | Status |
|---|---|---|
| P1 | `backdrop-filter: blur` on 12 cards sitting over two animating canvases: the planet section is the slowest in the page (242 ms/frame vs about 100 elsewhere) | fixed |
| P2 | `mix-blend-mode: difference` on the fixed navbar forces the whole page behind it to be re-blended on every scroll frame | fixed (the nav colour now switches by section) |
| P3 | Four separate scroll listeners (flight, process, work, scroll thumb), each reading layout (`getBoundingClientRect`, `offsetTop`) every frame | fixed (one shared scroll loop, positions measured once) |
| P4 | Flight code does `document.querySelector` on every frame | fixed |
| P5 | Specks reads `getBoundingClientRect` every frame | fixed |
| P6 | Per-element `will-change` on cards and columns keeps many layers alive | fixed (only where it moves every frame) |
| P7 | Canvas loops already pause off-screen, honour reduced motion and cap DPR at 2 | kept |

### Duplication and structure
| # | Finding | Status |
|---|---|---|
| D1 | `Instrument_Serif` is defined twice (`fonts.ts` and `Loader.tsx`); the `serif` export with italic is never used | fixed |
| D2 | Same helper copied around: `smooth()` (2×), "point inside the star" (2×), canvas sizing with DPR (4×), `matchMedia(reduced motion)` (8×), on-screen observer (3×), orange tones (3×) | fixed (shared `lib/`) |
| D3 | Colours repeated as hex all over (`#141414` ×9, `#ff6a28` ×8, `#e2552a` ×7, `#f6f4ef` ×4 …) | fixed (CSS variables) |
| D4 | Easing curves copied (`cubic-bezier(.22,1,.36,1)` ×8, `(.2,.7,.2,1)` ×4) | fixed (variables) |
| D5 | Page gutter `clamp(20px,4.1vw,56px)` copied in 4 files | fixed (`--gutter`) |
| D6 | Reduced-motion rules repeated in 7 stylesheets | fixed (one global rule) |
| D7 | Copy and data (steps, topics, projects, nav links) written inside components | fixed (moved to `content/`) |
| D8 | Contact form: two forms with the same submit/status code written twice | fixed (one hook + one field component) |

### Unwanted / leftover code and CSS
| # | Finding | Status |
|---|---|---|
| U1 | `process.css`: two `@media (max-width: 760px)` blocks and `z-index` set in two places | fixed |
| U2 | Sections `id="work"` pointed at the process section, `#about` pointed nowhere: two dead nav links | fixed |
| U3 | Dev-only `NEXT_DIST_DIR` hook added by this audit | kept on purpose (lets a test build run beside the dev server) |
| U4 | No unused exports or unused CSS classes found | none |

### Accessibility and quality
| # | Finding | Status |
|---|---|---|
| A1 | No visible keyboard focus style anywhere | fixed |
| A2 | Step numbers `#8d8a85` on cream: contrast about 3:1 (needs 4.5) | fixed |
| A3 | Hero eyebrow and scroll label are low contrast on dark | fixed |
| A4 | Page has only `title: "Portfolio"`: no description, no social card data, no theme colour | fixed |
| A5 | Contact route: no origin check, no body-size limit, no security headers | fixed |
| A6 | Smooth-scroll `#top` link, `scrollRestoration`, reduced-motion all handled | ok |

### Needs you
| # | Item |
|---|---|
| N1 | Real content: hero eyebrow and sub-line, topic cards, project names and images (tiles are gradients), process copy |
| N2 | Email keys (`RESEND_API_KEY`, `CONTACT_TO`) and a newsletter provider for automatic mail on new posts |
| N3 | A favicon and a social share image (1200×630) |
| N4 | A real device check: iPhone Safari, Android Chrome, a Retina Mac, a 4K monitor. The measurements here come from headless Chrome with a software GPU, which is good for comparing before/after but not for absolute frame rates |
| N5 | A Content-Security-Policy. Not added: Next's inline scripts need a nonce setup, which is worth doing once the site is deployed |
