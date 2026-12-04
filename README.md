# CeramicOS — marketing website

A one-page, mobile-first marketing site for CeramicOS. Plain HTML + CSS + JS, no build step.
Palette is taken from the logo: teal glaze gradient, porcelain white, charcoal and marble grey.
Terracotta is used sparingly for alerts, urgent items and the floating demo button.

```
index.html          all markup (semantic, copy lives here)
css/base.css        tokens, dark/light theme, navbar, buttons, cursor, shared module layout, footer
css/sections.css    styles for each section
js/core.js          Lenis smooth scroll, theme toggle, navbar + active section, progress bar, cursor, magnetic buttons
js/sections.js      hero, problem, platform orbit, why, about
js/modules.js       orders, catalog, logistics, inventory, CRM, accounting, dashboard, team, mobile, how, FAQ, CTA/form
assets/             logo, icon, favicons
vendor/             gsap, ScrollTrigger, Lenis, Motion (Framer Motion's vanilla engine) — local copies, no CDN needed
```

## Run locally

```bash
python3 -m http.server 8080      # or: npx serve .
# open http://localhost:8080
```

## Build

There is no build step. The folder is the build. Optional: minify CSS/JS before deploy
(`npx esbuild js/*.js --minify --outdir=dist/js`, `npx esbuild css/*.css --minify --outdir=dist/css`).

## Deploy as static files (nginx)

Copy the folder to the server, e.g. `/var/www/ceramicos`, then:

```nginx
server {
  listen 80;
  server_name ceramicos.example;
  root /var/www/ceramicos;
  index index.html;

  gzip on;
  gzip_types text/css application/javascript image/svg+xml;

  location / { try_files $uri $uri/ =404; }
  location ~* \.(css|js|png|svg|woff2)$ { expires 30d; add_header Cache-Control "public, immutable"; }
}
```

Add HTTPS with certbot (`certbot --nginx -d ceramicos.example`).

## Things to know

- **Framer Motion:** the page uses `motion` (motion.dev), the vanilla-JS engine of Framer Motion, because Framer Motion itself is React-only. GSAP + ScrollTrigger handle pinned/scrubbed sections; Lenis handles smooth scroll.
- **Reduced motion:** if the visitor has `prefers-reduced-motion`, Lenis, pinning, scrubbing, the cursor and all entrance animations are off, and every mock shows its final state.
- **Performance:** animations use `transform` and `opacity` (plus SVG stroke offsets and short-lived `filter` on the catalog swatches). No images are needed apart from the logo/icon. Fonts (Sora, Inter) load from Google Fonts with `font-display: swap`; self-host them for an offline/GDPR-strict setup. Run Lighthouse on your own server to confirm the 90+ target on your hardware.
- **Contact form:** validates in the browser and shows a thank-you message. Point it at your backend/CRM by adding an `action` or a `fetch()` in `js/modules.js` (search for `contactForm`). Replace the placeholder phone/email in `index.html`.
- **Translation:** all visible copy is in `index.html`, plus one `COPY` object at the top of `js/modules.js` and the module list in `js/sections.js`.
- **Sample data** (designs, order numbers, kg, boxes) is invented.

## Animation map (every section is different)

| # | Section | Entrance | Scroll effect | Hover effect |
|---|---------|----------|---------------|--------------|
| 1 | Hero | Headline words mask-slide up one by one; 3D tiles assemble into a mosaic | Parallax: tiles drift apart at different speeds | Tiles tilt toward cursor (3D + glare); magnetic CTA buttons |
| 2 | The problem | Messy cards fly in scattered and rotated | Pinned, scrubbed timeline snaps cards into a grid (chaos → order) | Card straightens and lifts with shadow |
| 3 | Platform overview | Nodes pop out from the centre; SVG lines draw in | Orbit slowly rotates with scroll | Node glows, others dim, tooltip; click jumps to module |
| 4 | Why CeramicOS | Slot-machine number roll | Marquee moves at scroll speed, reverses on scroll up | Stat cards follow cursor magnetically and change colour |
| – | About us | Colour curtain wipes away from each card | Paragraph fills with ink word by word | Teal glaze rises from the bottom of the card |
| 5 | Orders & production | Pipeline steps slide in from the left in sequence | Horizontal pinned scroll; order token moves step by step; progress bar fills | Step cards flip in 3D to show who does the work |
| 6 | Catalog & designs | Swatch grid fades up with stagger | Swatches scale up and de-blur toward screen centre | Zoom to large preview with shine sweep + size/shade/stock |
| 7 | Logistics | Truck drives in along the road | Truck follows an SVG path; badge changes Planned → Delivered; route draws | Shipment cards slide open a mini timeline; truck honks and bounces |
| 8 | Inventory | Liquid-fill tanks fill up | Counters count up; low-stock tank drains, turns red, alert chip pops | Tank wobbles like liquid; shows reorder level + supplier |
| 9 | CRM & sales | Kanban columns drop in from the top | Lead card travels New → Contacted → Quote → Won, then "Convert to order" burst | Card lifts and shows next follow-up; column header highlights |
| 10 | Accounting & GST | Invoice prints line by line (typewriter) | Total adds up, PAID stamp lands, GST pie draws in | Invoice line shows the ledger entry it creates |
| 11 | Owner dashboard | Widgets rise with a spring | Charts draw themselves (line, bars, donut) | Crosshair + tooltip on chart points; neon border glow |
| 12 | Team & security | Avatars pop in a circle | Permission matrix switches on cell by cell (lock → unlock) | Avatar expands with role and modules |
| 13 | Mobile & drivers | Phone rises and rotates into place | Phone screen swaps through app screens (pinned on desktop) | Phone tilts with cursor; screen hot-spots light up |
| 14 | How it works | Numbered steps fade in | Vertical line draws down and activates each step | Step expands to show a short screenshot |
| 15 | FAQ | Accordion items stagger in from the right | Sticky title on the left | Animated underline; smooth height + rotating plus |
| 16 | Final CTA + contact | Background tiles flip over to reveal the CTA | Mosaic slowly zooms out as the page ends | Buttons ripple; footer links slide with underline |

## Navigation

Sticky glass navbar with: Platform, About, **Modules** (dropdown with all 9 modules, each jumping to its section),
How it works, FAQ, Contact us, theme toggle and a "Book a demo" button. The active section is highlighted and a
scroll progress bar runs across the top. On phones the links open as a slide-down menu. A floating "Book a demo"
button appears after the hero. A custom cursor (desktop only) grows over interactive elements.
