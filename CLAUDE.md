# CeramicOS marketing site — working notes for Claude

One-page, static, no-build marketing site for CeramicOS (all-in-one platform for ceramic and tile
manufacturers). Plain HTML + CSS + JS. Serve with `python3 -m http.server 8080`.

## Status
- v1 (built): 16 sections + About, GSAP/ScrollTrigger/Lenis/Motion, teal palette from the logo.
- v2 (IN PROGRESS): full redesign — new design system, factory intro, 14-item Problem section,
  a live themed background per section, Three.js hero, trust + interactive proof, SEO.
  Plan approved. Work in 5 phases; STOP after each phase and wait for the owner's OK.
  - Phase 1 DONE and approved (tokens, base.css, navbar, factory intro, cursor, smooth scroll, 3D hero).
  - CONCEPT (approved): the site is a walk down a real porcelain/GVT tile line. Each section is a station:
    1 Problem = raw materials + ball mill (3D drum) · 2 Overview = spray drying · 3 Why = pressing · 4 About = drying ·
    5 Orders = press line + glazing · 6 Catalog = digital printing · 7 Dashboard = kiln firing · 8 Team = sizing/rectifying ·
    9 Accounting = quality inspection · 10 CRM = grading/sorting · 11 Mobile = packaging/labels · 12 Inventory = warehouse ·
    13 Logistics = delivery. Module sections are in this order in index.html, nav, drawer and footer (owner approved the reorder).
    Station names/numbers live in data-station attributes. Never print temperatures/times as facts; label numbers "illustrative".
    3D = CSS 3D + SVG + canvas 2D; Three.js stays hero-only.
  - Phase 2 DONE (awaiting owner OK): journey tracker + station chips, Problem (14 effects, 3D drum), Overview, Why, About,
    Orders (belt, glaze curtain, kiln heat), themefx.js backgrounds for these 5 sections.
  - Phase 3 next: Catalog (printing), Dashboard (kiln), Team (sizing), Accounting (inspection), CRM (sorting) + their backgrounds.
  - Phase 4: Mobile (packaging), Inventory (warehouse), Logistics (delivery), How, FAQ, CTA, trust, before/after, footer; drop Motion.
  - Approved decisions: drop the Motion library at the end of Phase 4 (still used by old sections.js/modules.js code),
    self-hosted fonts, Three.js 0.170.0, "Why" stats get an "Illustrative example" label, placeholders clearly marked.

## File structure
```
index.html          all markup and all visible copy (semantic, translatable)
css/base.css        tokens, theme, navbar, buttons, cursor, shared module layout, footer
css/sections.css    per-section styles (pre-animation states gated under html.js:not(.rm))
css/intro.css       factory preloader styles (overlay only exists while <html> has .intro-on)
css/problem.css     Problem section: 3D drum, the 14 chaos illustrations' animations, resolve wipe
css/journey.css     station chips, journey tracker pill, .fx background layer + CSS-only (lite) backgrounds
js/boot.js          loads vendor/ fallbacks if a CDN lib failed, then injects the app scripts in order
js/core.js          Lenis + ScrollTrigger sync, theme (view transition), pause toggle, nav, progress, magnetic cursor + labels,
                    card spotlight borders, CTA analytics events, helpers (window.CO)
js/intro.js         factory preloader (SVG + GSAP timeline, real load %, skip, once per session, reduced-motion fade)
js/hero.js          hero: headline reveal, Three.js scene (capable desktops) or CSS 3D tiles (everyone else)
js/problem.js       Problem section: 14 chaos SVGs, lumps entrance, pinned drum timeline (desktop) / per-card scrub (phones)
js/sections.js      overview (spray drying), why (pressing), about (drying)
js/modules.js       orders (v2) ... cta/form (v1 code, rewritten in Phases 3-4), COPY strings
js/themefx.js       live backgrounds: engine + one drawing per data-fx id (problem, overview, why, about, orders so far)
js/rail.js          station chips + journey tracker (reads data-station attributes)
assets/             icon.png, logo.png, favicon-32.png, favicon-180.png (owner's logo — do not alter); fonts/ = Sora + Inter variable woff2
vendor/             gsap, ScrollTrigger, lenis, motion, three.module.min.js — local fallbacks. CDN URLs + SRI hashes are in index.html
```

## Hard rules (from the owner)
1. KEEP: all copy and module content, the 16-section order, navbar (About us, Platform, Why, Modules
   dropdown with all 9 modules, How it works, FAQ, Contact us), logo/icon/favicons, dark + light mode,
   `prefers-reduced-motion`, floating "Book a demo", the contact form.
2. No two sections share the same entrance, scroll effect, hover effect or background.
3. Every effect must make sense for its section's topic.
4. Backgrounds sit behind content at low opacity (text keeps AA contrast); start only when the section
   is near the viewport (IntersectionObserver), pause and free when it leaves, cap 30 fps and DPR 2.
   Low-end (few cores / low memory) or mobile → CSS-only version. Reduced motion → still pattern.
5. Animate transform + opacity; clip-path and filter sparingly. No layout shift.
6. Reduced motion = static but fully readable. Provide a "pause animations" toggle.
7. Copy: plain English, no jargon, never lorem ipsum, never invented customer claims. Anything
   illustrative or placeholder must be labelled as such.
8. All JS runs after DOMContentLoaded; works on every device and OS including Linux.
9. Edit files in place. No "rest of code here" placeholders. Delete unused CSS/JS.
10. After each phase: `node --check` every JS file, serve locally, open in a headless browser, check console
    errors, horizontal overflow, broken anchors, frame rate; then give a 5-line desktop/phone checklist.
11. Libraries: pin exact versions at least 2 weeks old, CDN with `defer` + self-hosted fallback in vendor/.
12. Performance budget: LCP < 2.5 s, CLS < 0.1, INP < 200 ms, Lighthouse 90+. Test with 4x CPU throttle.
13. Accessibility: WCAG 2.2 AA, visible focus, keyboard-usable nav / accordion / dropdown, alt text.

## Technical conventions (learned the hard way)
- `<html>` gets `js` and `rm` classes from an inline head script. Theme key: `localStorage['ceramicos-theme']`.
- `CO.once(el, cb)` = entrance on first view; `CO.watch(el, enter, leave)` = loop only while visible.
- Never put Motion, GSAP and CSS-hover transforms on the same element — use wrapper elements
  (`.asm` / `.tilt` in the hero, `.sw-cell` around swatches). Use the CSS individual `scale` property where handy.
- Pinning only inside `gsap.matchMedia('(min-width:900px)')`; phones get unpinned, lighter versions.
- `overflow-x:clip` on html, body and `.problem` (prevents the mobile viewport growing).
- Flex children inside rolled-number columns need `align-items:flex-start; flex:none`.
- Do not reuse generic class names across sections (`.col` collided once — roll columns are `.rcol`).
- Stroke charts use `pathLength=100` + `stroke-dasharray`; truck uses `getPointAtLength`.
- All JS-built strings live in the `COPY` object (modules.js) or the MODS list (sections.js).

- State classes on <html> must never share a name with an element class (`has3d` vs `.hero-gl` once hid the whole page).
- IDs must be unique across the intro SVG and the page (`introTruck` vs the Logistics `#truck`) — tests check this.
- Query flags: `?nointro` skips the intro, `?fx=full` forces the 3D hero, `?fx=lite` forces the CSS-only version.
  `CO.lite` (core.js) = phones, <=4 cores, <=4 GB, save-data. Backgrounds in themefx.js must obey it.
- A section opts in to a live background with data-fx="id"; add the drawing in themefx.js (CO.fxAdd) AND a CSS-only
  version in journey.css (.fx-lite[data-fxid=...]). Canvas is viewport-sized (position:sticky) so fill cost stays small.
- Per-card scrub values use a CSS custom property (--p, 0..1) animated by GSAP; CSS reads it with calc() (see problem.css).
- Do not put `$(` JavaScript inside bash heredocs: the shell safety check mistakes it for command substitution. Use the Edit tool.
- Test hooks (keep): `CO.introTL` (intro timeline), `CO.hero3d.snapshot()/dispose()`.
- Headless Chrome on this machine: software WebGL makes screenshots go white while a GL context is live.
  Capture the 3D hero with `CO.hero3d.snapshot()` -> `dispose()` -> overlay the PNG, then screenshot.
  Hover/pointer media need `--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4`.
- The machine is a loaded 4-core desktop: throttled FPS numbers vary 10-57 fps run to run. Do not quote them as measurements.

## Animation map — v1 (current; will be replaced by the v2 map once approved)
| # | Section | Entrance | Scroll | Hover |
|---|---------|----------|--------|-------|
| 1 | Hero | Words mask-slide up; tiles assemble | Parallax drift | Tiles tilt + glare; magnetic CTAs |
| 2 | Problem | Messy cards fly in | Pinned scrub: chaos → grid | Card straightens |
| 3 | Overview | Nodes pop from centre; lines draw | Orbit rotates | Node glows, others dim |
| 4 | Why | Slot-machine number roll | Marquee at scroll speed | Magnetic stat cards |
| – | About | Curtain wipe | Ink fills word by word | Glaze rises |
| 5 | Orders | Steps slide in | Horizontal pinned pipeline + token | 3D flip |
| 6 | Catalog | Grid fades up | Swatches scale + de-blur | Zoom + shine |
| 7 | Logistics | Truck drives in | Truck follows SVG path | Cards open; honk |
| 8 | Inventory | Liquid fills | Counters, low tank drains | Wobble + tooltip |
| 9 | CRM | Columns drop in | Lead travels stages | Lift + follow-up |
| 10 | Accounting | Typewriter invoice | Total, PAID stamp, pie | Ledger tooltip |
| 11 | Dashboard | Spring rise | Charts draw | Crosshair + glow |
| 12 | Team | Avatars pop in circle | Matrix lock → unlock | Avatar expands |
| 13 | Mobile | Phone rises | Screens swap (pinned) | Tilt + hotspots |
| 14 | How | Steps fade in | Vertical line draws | Screenshot expands |
| 15 | FAQ | Items stagger from right | Sticky title | Underline + plus rotates |
| 16 | CTA | Mosaic tiles flip | Mosaic zooms out | Ripple; footer slide |

## v2 design tokens (OKLCH, from the logo)
teal-300 `oklch(.818 .138 183)` · 400 `oklch(.752 .132 183)` · 500 `oklch(.622 .110 182)` ·
600 `oklch(.537 .098 179)` · 700 `oklch(.467 .084 180)` · 900 `oklch(.335 .057 184)` ·
terracotta `oklch(.630 .145 40)` · charcoal `oklch(.175 .011 196)` · porcelain `oklch(.957 .013 82)` ·
marble `oklch(.665 .012 204)`. Terracotta only for alerts, urgency and the demo CTA.

## Test tooling on this machine
`/usr/bin/google-chrome` exists; Playwright is not installed (puppeteer-core can drive Chrome).
Scratch scripts go in the session scratchpad, never in the project folder.
