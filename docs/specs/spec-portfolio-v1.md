# Spec: Portfolio v1 — Pixel Horizon

Status: approved · Last updated: 2026-12-22 (amended: building pages, clock sky, wordmark, career horizon, TCC stop)

## Summary

A bilingual (EN/PT) personal portfolio for André Lucas with its own visual identity. Visitors land on a pixel-art banner. Scrolling down pins a horizon scene where an avatar walks a line through André's career in strict chronological order. Every school, job, research line and personal project is a stop, and each is a building that lights up and opens a short dialog. Professional stops stand out as landmarks. The walk ends at an open horizon that invites the visitor to get in touch. A Quick view at `/quick` gives the whole story in 30 seconds and is always one click away. The site uses Next.js App Router, TypeScript and Tailwind, with a custom Canvas 2D engine for the scene. All text is HTML over the canvas. CSS sticky pins the walk while GSAP ScrollTrigger tracks scroll and snaps, Vitest and Playwright handle tests, and it deploys to Vercel.

---

## 1. Goal and context

**Goal.** A recruiter or engineer should get André's name, role, EvidenceOne and one proof number in the first screen, and be able to see his trajectory in a way that's memorable. The site is immersive and interactive, but it isn't a game: there's nothing to win and nothing to learn first.

**Context.** The repo was empty apart from a README. The concept and layout were explored in a design canvas: banner minimal and maximal variants, the horizon walk, and the quick view.

**What this spec fixes, and what it doesn't.** This spec fixes structure and mechanics: routes, layers, the content model, how the walk behaves, fallbacks and quality gates. Copy, colors, art and motion feel are refined hands-on with André, point by point, once the mechanics work. Text in this spec is draft copy so the structure can be built and tested. A copy or styling change never needs a spec change.

**Build order: structure first, design after.** André's priority is the whole site running end to end before any time goes into how it looks or reads.
1. **Phases 1–8 build the working structure.** All routes, content model, engine, banner, horizon, walk, transitions and fallbacks are built with placeholders:
   - flat procedural shapes in temporary palette tokens;
   - a placeholder avatar sprite;
   - draft copy.

   No phase waits on final art, colors or wording, and no phase spends time polishing them. A phase's gate checks behavior, not looks.
2. **Phase 9 is the design pass**, done hands-on with André, point by point: colors, art, sprites, motion feel, texts in EN and PT, personal traces. It isn't run by /build, and its gate is André's sign-off.
3. **Phase 10 launches**, after the design pass.

**Lessons from comparable sites:**
- A side-scrolling world can look good and still fail to tell the story; one developer scrapped hers for that reason. Every stop must read in about 3 seconds.
- Controls that feel obvious to the author confuse non-gamers, so controls are shown on screen.
- Canvas-only portfolios are criticized as slow and inaccessible, so every object also exists as real HTML.

**Out of v1:** case-study pages (see open questions), a blog, a CMS, analytics beyond Vercel's built-in, and sound.

---

## 2. Foundation

### 2.1 Stack
- Next.js, latest stable at scaffold time, App Router, statically generated pages.
- TypeScript strict, Tailwind CSS, ESLint.
- npm.
- Fonts via `next/font`: Silkscreen for display and pixel UI, JetBrains Mono for body. Both are self-hosted at build time.
- GSAP + ScrollTrigger, used only to track scroll progress, snap, and scroll to a stop. The pin itself is CSS sticky.
- Zod for content schemas.
- Vitest + Testing Library for unit and component tests; Playwright with chromium, firefox and webkit for e2e and visual snapshots.
- Vercel: `main` deploys to production, PRs get preview URLs. The site lives at `andrelucas.dev` (André, 2026-12-24); `www` redirects there.
- GitHub Actions: lint, typecheck, test, build and e2e on every PR.

### 2.2 Routes and i18n
| Route | Content |
|---|---|
| `/` | Banner → horizon walk (EN) |
| `/pt` | Same, PT |
| `/quick` | Quick view (EN) |
| `/pt/quick` | Quick view (PT) |
| `/stops/[id]` | A building's own page (EN), §3.6 (amended 2026-12-22) |
| `/pt/stops/[id]` | Same, PT |

- Route files are thin and render shared components with a `locale` prop.
- `/engine-test` is an internal page for the engine's browser tests: noindex, never linked, and kept out of the sitemap.
- No middleware and no i18n library: two locales and static pages don't need one.
- Each page sets `<html lang>`, `hreflang` alternates, its title and description, and an Open Graph image.
- **Shared links (2026-12-24):** the picture is the world itself, drawn by the scene at build time (`scene/share-picture`, 3 px per art pixel at 1200×630): the banner with his name and what he does, or a stop's building with its name and his role there, in the page's language.
- **Search:** `/sitemap.xml` lists every page in both languages, each with its translation (`domain/site-pages`); `/robots.txt` lets everything be read.
- **An address with nothing at it** says so in the site's look and leads to the horizon. Outside every route it speaks both languages (`global-not-found`, experimental in Next 16.4: there's a root layout per language). An unknown `/stops/…` starts streaming before Next knows, so it answers 200 with `noindex`.
- A language toggle links to the same page in the other locale.
- **PT hint:** on an EN page, if the browser prefers Portuguese (`navigator.languages`), show a small dismissible "Ver em português?" hint once. Dismissing it, or switching locale, is remembered in localStorage. If storage is unavailable, the hint shows again on the next visit; nothing breaks. There's no automatic redirect.

### 2.3 Architecture layers

Dependencies point in one direction only: **content → domain → scene → engine → components**.

| Layer | Folder | Rule |
|---|---|---|
| Content | `src/content/` | Typed data, EN + PT, validated by Zod schemas at build and in tests. |
| Domain | `src/domain/` | Pure functions with no DOM: integer scaling math, scroll progress → position and stop, snapping, the avatar state machine (`idle` / `walking` / `arrived`). |
| Scene | `src/scene/` | Pure functions turning world state into a list of draw operations (`DrawOp[]`: rects, sprite frames) in art-pixel coordinates. Testable without a canvas. |
| Engine | `src/engine/` | The only code touching canvas and `requestAnimationFrame`: surface sizing, the frame loop, the painter that executes `DrawOp[]`, input. Clock and surface are injected so tests can drive them. |
| Components | `src/components/` | React UI: Banner, Walk (the stage that mounts the engine), Dialog, Hud, StopNav, QuickView. |

- React and the engine talk through one small external store, read via `useSyncExternalStore`.
- React re-renders only when the current stop changes, never per frame.

### 2.4 Rendering

The full rules are in the `pixel-craft` skill. The decisions:
- Internal height of 270 art pixels and integer scale, computed in device pixels from the canvas container's size (the viewport without scrollbars).
- Tall viewports extend the art upward, so there's more sky and the ground stays on the bottom edge, up to 337 rows. Past that cap, the space above the canvas shows the sky color. Below 270 device rows, the canvas overflows at the top. Scenes draw for any height from 270 to 337 rows, anchored to the bottom.
- Width extends to fill the viewport instead of letterboxing.
- The canvas holds the art at its own size, one canvas pixel per art pixel, and CSS enlarges it by the whole-number scale without smoothing (amended 2026-12-24). A frame is composed in memory and only the rows that changed are sent to the canvas: sending a screen-sized picture ten times a second was most of the page's cost.
- Stepped motion, palette tokens shared by CSS and canvas in `src/styles/tokens.ts`.
- Canvas is `aria-hidden`; all meaning lives in the HTML.
- Slow load (amended 2026-12-23): if the art hasn't painted a second after navigation began, André walks in place where the world will appear, at the size the engine will draw him, standing on the line the grass will be on. It's CSS and a timer in the first inline script, so it runs before the app's scripts arrive, and it steps aside for good once a canvas paints. With reduced motion he stands still. Without JS there's no loader.

### 2.5 Engine authorship

The engine phases (4 and 6) were first planned in pair mode, with André writing the implementation. On 2026-12-21 André dropped pair mode. Claude now builds every phase test-first, the engine included, and André reviews each issue's pull request before it merges. Phase 9 (design pass) stays hands-on.

### 2.6 Testing
- **Domain and scene:** unit tests on inputs and outputs, with no mocks.
- **Components:** Testing Library, asserting what the user sees and can operate.
- **Flows:** Playwright, covering keyboard walk, scroll walk, locale switch, reduced motion and mobile viewport.
- **Visual snapshots:** Playwright, for one stop of the walk (the last) at 1× and 2× device scale, in three browsers. That art stays sharp under browser zoom is checked by its colors, not by a picture. Buildings and their copy aren't snapshotted or tested one by one (amended 2026-12-24): what they share is tested once, and how they look is checked by eye with André.
- Content tests:
  - schema validation;
  - EN/PT key parity;
  - every organization name in content is on the portfolio-domain allowlist.

---

## 3. Features

### 3.1 Banner
- First screen, full viewport.
- Shows André's name as a pixel wordmark (see below), the role line ("software engineer · co-founder of EvidenceOne"), a pixel scene and two buttons: **▶ Walk my horizon** (scrolls to the horizon) and **≡ Quick view** (`/quick`). A scroll hint sits at the bottom.
- A language toggle, the Quick view link and a Contact link stay visible in a header. Contact is a plain in-page link to the last stop, so it works without JS (amended 2026-12-24: it led to a footer).
- **No scrollbar, on any page** (André, 2026-12-24). The page scrolls as usual; the walk's dots and the phone's strip say how far along it is.
- **Wordmark (amended 2026-12-22).** The name is pixel art after André's 3D block-letter drawing: ANDRÉ over LUCAS, lime letters with red-orange depth toward the bottom left and an ink outline. It is an SVG of rects inside the `h1`, decorative (`aria-hidden`), with the name as real text beside it; never drawn on the canvas. Each of its pixels covers whole device pixels.
- **Variant: maximal (amended 2026-12-22).** A bright, blocky scene: blue sky, yellow sun, green ground. The opening town is inspired by André's hometown (Severínia): low houses with terracotta roofs, the church, a soccer field, rows of orange groves on the hills, a small lake. The site doesn't name the town. The avatar sits with a laptop on a grassy hill on the right. Text is dark on the day sky; the header items sit on light plates so they read over the sky and the dark sections alike. The sky follows the visitor's clock (§3.7). Art and colors are tuned hands-on.
- **Same world as the horizon.** The banner is the opening camera position over the horizon world, not a separate picture. Its ground line *is* the walk's ground line, drawn by the same engine with the same pixel rules.
- **Transition, step by step:**
  1. Scrolling from the banner moves the camera down toward the ground line while the avatar still sits on the hill, the sky layers lagging behind as parallax.
  2. The avatar stands up on the hill, rising first.
  3. He walks down the hill and on to the first stop at the walk's pace, out of the hometown and across the countryside, the camera following (amended 2026-12-22: before, he dashed to the first stop in a fraction of a screen).
  4. The horizon section pins and the walk begins.

  Scrolling back up reverses it. With reduced motion, the banner and horizon are two static sections with no camera move.

### 3.2 Horizon walk
- **World:** a horizontal ground line. Each stop has a building or landmark along it, in career order. The amber line fills up to the current stop; buildings behind the avatar have lit windows, those ahead are dark.
- **Parallax:** sky and clouds move slower than the ground.
- **The horizon follows the career (amended 2026-12-22).** Every stop has a `place`: `rio-preto`, `campinas` or `road`. The backdrop behind a stop is its place's city, so the walk travels:
  - the banner shows the hometown;
  - ETEC and the TCC stand in São José do Rio Preto: the Represa Municipal with the musical fountain, capybaras and herons, the Swift complex and its chimney, the modern cathedral and its new tower, ipês in bloom;
  - every experience from Unicamp on stands in Campinas: Barão Geraldo, Taquaral's lake with the caravel and the planetarium, the Palácio dos Jequitibás, the Metropolitan Cathedral, Estação Cultura with the Maria Fumaça, the Bosque dos Jequitibás, the two stadiums, the Castelo water tower, a plane toward Viracopos;
  - Next opens onto fields and a highway, with São Paulo small and hazy on the horizon as the next destination.

- **Life on the horizon (amended 2026-12-22).** The cities move in pre-scripted loops, like a GIF, with no logic behind them: kids playing on the hometown pitch; the Represa's fountain rising and falling, people walking its track, capybaras grazing, cars on the overpass; the Maria Fumaça running in front of the station with puffs of smoke, the caravel bobbing, a plane crossing Campinas; cars both ways on the highway; clouds drifting. The sky has its own traffic: flocks of small birds, green maritacas, urubus circling, jets with contrails. Under the ground line, fossils from the rocks the route crosses: few, mostly giants and mediums (a tyrannosaur's head and a sauropod's neck rising from below the screen, a trilobite, a griffinfly), with petrified tech toward São Paulo. The stop counter sits on a dark plate and the timeline dots have a dark ring, so both read over bone. It moves in steps (10 a second) and every loop repeats within a minute. With reduced motion the art holds still. A canvas pauses in a background tab and when scrolled out of view. Visual snapshots pin the clock.

  Where the place changes, the stops are a road apart (extra ground between them), with fields and orange groves in between. Rio Preto is drawn at full size, Campinas at 70% so it sits further back; scaling happens around each city's own anchor, so a city never slides against its neighbors. Cities are placed from the stops' places, never by hand.
- **Avatar:** stays near the left third of the screen while the world moves under it. It faces the direction of travel and plays a walk cycle while moving. Its state lives in the domain state machine and is exposed as `data-state` on the horizon element, for tests and styling.
- **Desktop (≥1024px), scroll-driven:**
  - The section pins and vertical scroll progress maps to position along the horizon, at one walking pace (amended 2026-12-22): each step's scroll is in proportion to the ground it covers, so the road between cities takes longer than a step within one. Moving by keys, dots or clicks takes the same time the scroll would.
  - Releasing scroll snaps to the nearest stop.
  - Entering and leaving the pin must not jump.
- **Other controls:**
  - ←/→ and A/D move one stop.
  - Clicking a timeline dot jumps to that stop.
  - Clicking a building walks the avatar to it, at walking speed, through the stops in between.
  - All of these drive the same store as scroll, so they stay in sync. On desktop, moving by keys, dots or clicks also updates the scroll position, so scroll and walk never disagree.
- **Dialog (HTML)** (amended 2026-12-24: it no longer expands; a stop's long read is inside its building, §3.6):
  - the current stop's name, dates, role, a 1–2 sentence body, and up to three stats. It must read in about 3 seconds: headline and number first.
  - "Go inside", Enter, ↑ or E enter the building.
- **HUD:**
  - stop counter ("STOP 05 / 11"), derived from the stop list;
  - a control hint ("scroll or ← → to walk") until the visitor first walks from one stop to another;
  - a Quick view link;
  - language toggle;
  - contact links.
- **HTML parity:** an ordered list of all stops with the same text exists in the DOM as real sections or links. It's visually hidden on desktop and is the layout itself on mobile and without JS. Nothing in it takes focus: at Next it says the invitation in words, and the contact footer that follows carries the actions.

### 3.3 Stops

The content source is `src/content/stops.ts`. This spec fixes the structure: which stops exist, how they're ordered, their kind and place, and which have stats. The wording is draft copy.

**Content model:**
- **Ordering:** fully chronological by start date. Education, jobs, personal projects and research all sit on the same line. The order is derived from each stop's `start` field and is never maintained by hand. A test asserts the sort.
- **Kind:** `education` | `work` | `project` | `next`. The quick view groups the career by it (amended 2026-12-24: it used to pick a generic building; every stop has its own now).
- **Weight (amended 2026-12-24):** a stop's own building gives it its weight, so stops no longer carry an emphasis. Personal projects share one stop (§3.8).
- **Text fields:** `summary` (the dialog), `stats` (up to three) and `inside` (the page: highlights, story, site). All are EN + PT.
- **Place:** `rio-preto` | `campinas` | `road`: where the stop happened, which sets the city behind it (§3.2). Next is on the road.
- Adding a stop is a new entry with a kind and a place, plus its building's design (`docs/adding-a-building.md`); the scene places it. A test fails for a stop without a building.

| Stop | Kind | When | Role (draft) | Stats |
|---|---|---|---|---|
| ETEC | education | Feb 2020 – Dec 2022 | technician in systems development | — |
| Investyo, the TCC (amended 2026-12-23) | project | Nov 2022 | final project (TCC) at ETEC: an app for financial education | — |
| Unicamp | education | Mar 2023 – 2028 | BSc computer science | — |
| Symtropy (amended 2026-12-24) | work | Jul 2023 – Aug 2024 | from trainee to systems architect | — |
| Advolve (amended 2026-12-24) | work | Aug 2024 – Jun 2025 | software engineering · from intern to trainee | — |
| ALL TAX (amended 2026-12-24) | work | Jun 2025 – Oct 2025 | software engineer · full stack | — |
| EvidenceOne (amended 2026-12-24) | work | Oct 2025 – now | co-founder · engineering lead | 1,000 users · 93% backend commits · v4 SDK on npm |
| Doctor Assistant (amended 2026-12-24) | work | Jan 2026 – now | software engineer · product & reliability | 76% backend commits since Jun 2026 · 22→0 stuck reports/wk · 1.1M events, 0 failed |
| Projects (amended 2026-12-24) | project | 2024 – now | a neighborhood, one building for each (§3.8) | — |
| Next (amended 2026-12-24) | next | from here on | the next stop | — |

The rows are shown in the current best-known order; the real order comes from the dates. Draft bodies come from the design canvas (`Journey.dc.html`) and move into `stops.ts` in phase 2. PT is drafted then too; all wording is refined hands-on.

**The Next stop is an invitation, not a status.** Past the last building, a bus stop by the road (amended 2026-12-24): a shelter with a bench for two, because "o caminho continua, a graduação também, mas podemos compartilhar uma parada" (André). He sits down with his coffee, his feet swinging, a sip now and then, and another coffee waits on the seat beside him. There's nothing to go into; the line runs on to the horizon. Its dialog says that and has the ways to reach him: the resume, LinkedIn, GitHub, and the email as text with a copy button. No graduation date.

Arriving at Next is where the walk ends, and the page with it: there's no footer after it (amended 2026-12-24, André: it was redundant). On the vertical path the stop carries the same links under its text.

### 3.4 Quick view (rethought 2026-12-24)
- A single HTML page that works fully without JS, made to be scanned. A recruiter's first look lasts about 7 seconds and lands on titles, companies, dates and figures ([The Ladders, 2018](https://www.bu.edu/com/files/2018/10/TheLadders-EyeTracking-StudyC2.pdf)), and people scan by headings ([NN/g](https://www.nngroup.com/articles/text-scanning-patterns-eyetracking/)), so its headings and figures tell the story on their own.
- **First screen** (at 1256×583 too, André's window): the name, what he does in two short sentences, the facts in a line, the resume leading LinkedIn, GitHub and the email, and the figures of what he built.
- **What he built** (`content/quick`): three cards, each a big figure, what it counts and his part in it, with the way to its proof (the stop's page, the live site).
- **Where he worked, where he studied:** each stop with a `result` (content/stops), latest first: the company, his role and the dates, then what came of it in one line. Projects aren't here: they have their neighborhood.
- Then what he works with, and the contact again. André walks along the foot of the page; with reduced motion he stands.
- **Resume PDF:** EN and PT files in `public/resume/`, linked per locale and downloaded under his name. They're his own document, so they may name what the site doesn't (André, 2026-12-24).

### 3.5 Fallbacks
- **prefers-reduced-motion:**
  - no pinning and no walking;
  - the horizon renders as a static scene;
  - stops are the HTML list;
  - dots and arrows jump with no animation.
- **Below 1024px:**
  - no pinning;
  - the banner scrolls away normally, with no camera transition;
  - the horizon becomes a vertical path, one stop per screen-height section with its building drawn above the text; the building goes inside too, like the button;
  - along the bottom of the screen, André walks a strip with a mark per stop as the page scrolls, driven by the scroll in CSS (a browser without scroll timelines shows no strip) (2026-12-24);
  - swipe isn't required.
- **No JS:** banner text, the stop list and the quick view are all server-rendered HTML.
- **Contact:** reachable from every screen, through the header: on the home page it leads to the Next stop, on a building's page to that page's footer (`#contact`). Both have the email with a copy button, LinkedIn, GitHub and the resume. The email is `contact.andreloubet@gmail.com`. It is shown as plain text with a copy button, because mailto links do nothing for people without a mail client set up.

### 3.6 Building pages (amended 2026-12-22)
- Every stop with a building has its own page, `/stops/[id]` and `/pt/stops/[id]`. The Next stop is the open horizon, not a building, so it has none.
- **Getting in:** the stop's dialog has a "go inside" link, a real `<a href>`, so it works without JS and opens in a new tab like any link. On the walk, following it plays a short transition (the avatar walks through the door) before the page loads; with reduced motion there's no transition.
- **Inside:** the building's interior as pixel art at the top, then HTML:
  - a long write-up (problem → what André did → result), EN and PT;
  - stack, role, dates and team size;
  - links: repos, live demos, papers or posts. Only public ones, and each organization or project still goes through the disclosure allowlist;
  - screenshots, with alt text.
- **Getting out:** a link back to the walk at the same stop (`/#stop-id`), and the browser's Back does the same. Prev/next links move between buildings in walk order.
- Interiors reuse a few room types (classroom, office, lab, workshop) dressed per stop.
- Pages are static, indexed, and in the sitemap, with their own title, description and Open Graph image.
- Copy and links start as placeholders and are written with André, stop by stop.
- **Decided with André, 2026-12-23 (ETEC first):**
  - Stops are developed one at a time, all of a stop at once: its own building on the walk, its card copy, then its page. A stop with a building of its own is drawn from it (`STOP_ART`, by stop id), its glass entrance on the stop so the avatar arrives at the door; the others keep their family's building.
  - Getting in is the **pixel-block** transition, one frame every 80 ms: the door slides open, the avatar steps into the dark doorway as a shadow and is gone, the door closes, and the screen goes to ink in dithered blocks. The page loads in the app (no reload), starts all ink, and the blocks clear off the room before he walks in from its left edge. On the path (phones), with reduced motion and without JS, the link opens the page at once. Only a page reached through the transition plays its arrival.
  - Interiors share one room (ceiling and lights, a two-tone wall, the floor), the furniture of their room type, and the building's own things on top. Drawn on the server as SVG in whole art pixels: no canvas, no JS.
  - The page uses the banner's palette, not the quick view's: ink, white text, red-orange and lime. The stop's number and city, its name as text in the wordmark's colors, the role and dates, up to four highlight tiles (`inside.highlights`; the first leads on red-orange), the story in paragraphs (`inside.story`, one size and color throughout), then back to the walk and on to the next stop that has a page.
  - **Coming back (2026-12-23):** the same transition the other way, at the same stop: the page fills with blocks, the walk opens straight at the stop (never at the banner), the blocks clear off the building, its door opens, the avatar steps out of the dark and it closes. The browser's Back plays the same; going in rewrites the history entry to `/#stop`.
  - **Signs (2026-12-23):** a building may carry its real sign in the art (Unicamp's plate, André's choice). It's the one lettering allowed on the canvas: only the stop's own name, which its card and page already say in HTML.
  - **The card at a stop with a page (2026-12-23):** its long read is the page; "Go inside", Enter, ↑ and E go in. The HTML list keeps matching it: the short read and, on the path, the way in. A card never runs past the screen: capped above the counter, it scrolls inside. Every card is compact and sits at the top of the screen, beside the header, so it stays above the building (2026-12-23).
  - **Inside, by hand (2026-12-23):** the text is a sheet over the room: the room holds still while the sheet slides over it as the page scrolls, and its lime handle pulls it by hand (dragged, up or down) or opens and closes it (tapped). Arriving, the sheet is pulled up from below and its handle bobs: there's a page to read. ←/→ (and A/D) walk the avatar around the room; walking out the side he came in leaves the building. (A "pop" cue was tried and dropped.)
  - **The way back (2026-12-24):** a button in the top left corner of every building's page, there however far the page is scrolled.
  - **The stop's own site (2026-12-24):** a stop with a public site links to it (`inside.site`) right under its role and dates, named by its address ("Open evidence1.com").
  - The quick view follows the same palette (done 2026-12-23): ink, the name as the banner's wordmark, the numbers as highlight tiles, the timeline in white and lime, André on his line.

### 3.7 Sky follows the visitor's clock (amended 2026-12-22)
- The world's sky has four states by the visitor's local hour: night (19:00–05:00), dawn (05:00–07:00), day (07:00–17:00), dusk (17:00–19:00). Night shows the moon, stars and lit windows; day shows the yellow sun.
- Fixed hours, not real sunrise and sunset: that would need the visitor's location.
- A tiny inline script sets the state before first paint, so there's no flash. The server renders day; without JS the page stays day.
- The state is read once per page load; it doesn't change while the page is open.
- The wordmark and all text stay readable in every state.
- Tests and visual snapshots pin the clock.

### 3.8 The projects' neighborhood (2026-12-24)
Decided with André: personal projects aren't stops. They share one, drawn as a neighborhood, and inside it is a place of its own to walk around in, made so that adding a project is only adding an entry.
- **On the walk:** one stop, a street seen from its corner, houses on both sides running away from us, set well apart from the last building. It has no door: he walks up the street, smaller with each step. It doesn't count or name the projects, so it never changes. (A hill of houses behind a gateway came first; André wanted a street with the houses around it, not above.)
- **Inside:** a map seen from above. Every project has its building on its own lot, four to a street, its name over it as HTML. There's always a lot being built on, for the next one; the rest of the last street is a park.
- **Playing:** the arrows and WASD walk him in every direction, diagonals included, stopped by buildings, trees and ponds. A click or a tap walks him there around what's in the way; on a building or its name, to its door. The camera follows. Out the left end of the first street, by the gateway, he's back on the walk (§3.6).
- **The card:** beside the map (under it on phones), the project whose door he's at: name, year, what it is, its stack and its links. Enter or E follows the first link.
- **Nothing depends on playing:** under the map, on the same sheet as every building's page, all the projects with the same text and links. That's the page without JS, and what search engines read.
- **Content:** `src/content/projects.ts`, one entry per project (docs/adding-a-project.md). Only public links; every name goes through the allowlist.
- The map is drawn once on the server as SVG, like the rooms: no canvas. A step only moves two CSS properties.

---

## 4. Validation gates

**General, every phase:** `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e` and `npm run build` all pass, and CI is green.

| Phase | Gate |
|---|---|
| 1 Bootstrap | All four routes render with the correct `lang`. Fonts load self-hosted. CI runs on a PR. Vercel production URL is live. |
| 2 Content | Schemas validate. EN/PT parity test passes. Allowlist test passes. Chronological-order test passes. Every stop has a kind and an emphasis. |
| 3 Quick view | Every §3.4 element is present and working at 1440 and 390 widths (draft copy, placeholder styling). Works with JS disabled. Lighthouse mobile: Accessibility ≥ 95, Performance ≥ 95. Released as v0.1.0. |
| 4 Pixel engine | Scale math unit-tested, including DPR 1, 1.25, 2 and 3. A test scene stays crisp at 90/100/110% zoom in three browsers (visual snapshots). The loop stops when unmounted or the tab is hidden. |
| 5 Banner | The maximal banner structure renders in the shared world with placeholder art: name, role, both buttons, scroll hint, header. Buttons work. Visual snapshots in three browsers. |
| 6 Horizon scene | Every stop in content is drawn from its kind and emphasis; adding a stop needs no scene code. Landmark, regular and minor are visibly distinct. with lit and dark states. Parallax works. Avatar walk cycle and state machine are tested. Scene `DrawOp[]` is unit-tested per stop. |
| 7 Walk interaction | The banner → horizon camera transition runs both ways without a jump. Clicking a building walks there. The dialog takes him inside by keyboard and click, with focus managed. Scroll, keys, dots and clicks stay in sync. Snapping works. Pin entry and exit don't jump (e2e). The dialog and HTML list show identical text. The control hint disappears after the first walk between stops. |
| 8 Fallbacks | Reduced-motion, 390px and no-JS e2e flows pass. Every stop is reachable by keyboard with visible focus. |
| 9 Design pass | André signs off on colors, art, sprites, motion and EN/PT copy. Visual snapshots are re-baselined on purpose, each with a note in the log. |
| 10 Launch | OG images per locale. Sitemap and robots. Lighthouse mobile on `/`: Accessibility ≥ 95, Performance ≥ 90. First-load JS on `/` ≤ 170 KB gzip (was 150; André, 2026-12-24: about 120 of it is React and Next, and moving the drawing code to a file of its own made the art later, not sooner). Released as v1.0.0. |

---

## 5. Implementation phases

| # | Phase | Description | Status | Depends on |
|---|---|---|---|---|
| 1 | Bootstrap | Next.js + TS + Tailwind + ESLint, Vitest, Playwright (3 browsers), fonts, tokens file, the four thin routes, GitHub Actions CI, Vercel. Add a Claude Code `Stop` hook that runs typecheck and tests. | pending | — |
| 2 | Content model | Zod schemas, `stops.ts`, `profile.ts`, UI strings in EN + PT, parity and allowlist tests. | pending | 1 |
| 3 | Quick view | Full `/quick` and `/pt/quick` pages, resume links, contact, with draft copy. First release, v0.1.0, on the unadvertised Vercel URL. | pending | 2 |
| 4 | Pixel engine | Domain scaling math, surface + loop + painter, `DrawOp` type, injected clock, a test scene. | pending | 1 |
| 5 | Banner | Maximal banner (placeholder art) as the opening camera position of the shared world, header with toggle, Quick view link and contact. | pending | 2, 4 |
| 6 | Horizon scene | World layout, building families per kind and emphasis, parallax layers, avatar sprite and state machine, lit/dark states. | pending | 2, 4 |
| 7 | Walk interaction | The React↔engine store, banner → horizon camera transition, sticky pin with ScrollTrigger progress and snap (≥1024px), keyboard, dots, click-to-walk, short and expanded dialog, HUD, hidden HTML list. | pending | 5, 6 |
| 8 | Fallbacks | Reduced motion, vertical mobile path, no-JS checks, focus and keyboard pass. | pending | 7 |
| 9 | Design pass **(hands-on)** | Colors, art, sprites, motion feel, EN/PT copy, personal traces, refined point by point with André. Includes the wordmark, the bright palette, the clock sky (§3.7), the hometown banner town and one design per building. Not run by /build. | pending | 3, 5, 8 |
| 10 | Launch | OG images, metadata, sitemap, performance pass, cross-browser pass, v1.0.0. | pending | 9, 11 |
| 11 | Building pages (amended 2026-12-22) | `/stops/[id]` in EN and PT, the dialog's go-inside link and door transition, interior room types, long write-up, stack, links and screenshots in the content model, with placeholders. | pending | 9 |

---

## 6. Decisions

| Decision | Choice | Rejected alternative | Reason |
|---|---|---|---|
| Scene renderer | Custom Canvas 2D engine (~300 lines) (confirmed) | PixiJS, Phaser | About a dozen buildings and a few sprites don't need WebGL. Small bundle. Full control of integer scaling. |
| Where text lives | HTML over the canvas | Text drawn on the canvas | Accessibility, translation, SEO and crisp fonts at any zoom. Canvas-only sites are the main criticism of the genre. |
| Scene structure | Pure scene functions → `DrawOp[]`, executed by a thin painter | Drawing straight to the context from scene code | Scene logic is testable without mocking canvas. The painter is the only part that touches the browser. |
| Internal resolution | 270 art pixels high (confirmed by André) | 360 high | Exactly 4× on 1080p and 8× on 4K. Chunkier pixels suit the look and mean less art per building. |
| Viewport that isn't a whole multiple | Extend visible width | Letterbox bars | A horizon looks natural wider. Bars waste the screen. |
| Scroll pinning | CSS `position: sticky` for the pin, GSAP ScrollTrigger for scroll progress and snapping (changed 2026-12-21) | ScrollTrigger's own `pin`; hand-rolled scroll math; Framer Motion `useScroll` | Sticky never switches the stage to `position: fixed`, so pin entry and exit can't jump. Snapping is the hard part left, and ScrollTrigger solves it. It's free. It drives an imperative engine without React re-renders. |
| Smooth-scroll library | None | Lenis | Hijacked scroll causes motion discomfort and fights native behavior. Stepped movement is the aesthetic anyway. |
| Pinned walk scope | ≥1024px only | Pin on all sizes | Horizontal pinned sections fight thumbs on phones. Vertical layout reads better. |
| First deploy | Quick view before the scene | Ship everything at once | The recruiter safety net exists early. The resume link works from week one. |
| i18n | Thin duplicated route files, content keyed by locale | next-intl, middleware | Two locales, static pages: a library adds weight and indirection for no gain. |
| Locale discovery | Toggle + one-time "Ver em português?" hint | Auto-redirect by Accept-Language; toggle only | No middleware, and shared links always open in the language they were shared in. Brazilian visitors still get a nudge. |
| Content format | Typed TS + Zod | CMS, MDX | Small, versioned content. Type safety plus parity and allowlist tests. |
| React↔engine bridge | Tiny external store + `useSyncExternalStore` | Zustand, React state per frame | One store doesn't justify a dependency. Per-frame React state would re-render the tree 60 times a second. |
| Browsers tested | Chromium, Firefox, WebKit every phase | Chromium only until launch | Firefox breakage was a top complaint about comparable portfolios. Pixel rendering differs per engine. |
| Disclosure control | Allowlist plus a content test | Blocklist | A blocklist in the repo would itself disclose the names. |
| Versioning | Keep a Changelog + SemVer, 0.x until launch, v1.0.0 = public launch | No changelog | Keeps a readable history of what shipped. The issue workflow writes entries as it goes. |
| Hosting | Vercel, at `andrelucas.dev` (2026-12-24; DNS at GoDaddy) | Staying on `*.vercel.app` | Zero-config for Next.js, and an address worth putting on a resume. The site reads its own address from Vercel, so the domain took no code change. |
| Git workflow | One branch + PR per coherent block of issues (e.g. banner + horizon scene), with CI and a Vercel preview (changed 2026-12-21) | Commit straight to main; one PR per issue (the first plan) | Main is production. A preview link lets André review visual work on a real URL before it goes live. Grouping issues that only make sense together keeps the number of reviews down without making any one of them sprawl. |
| Stop ordering | Strict chronology by start date; personal projects share one stop, their neighborhood (§3.8, amended 2026-12-24) | A separate Workshop stop grouping personal projects; projects only in the quick view | The walk is a timeline, so its order should be time. Emphasis carries importance instead of position. Order comes from data, so it can't drift. |
| Building variety | A building of its own per stop, over a shared mechanism (changed 2026-12-24) | Buildings chosen by kind + emphasis (the first plan, and what stood there until each stop had its own) | Each place has something to say that a generic office doesn't. A new stop costs only a design and its copy. |
| Engine authorship | Claude builds the engine phases (4, 6) test-first, and André reviews each PR (changed 2026-12-21) | Pair mode, with André writing the implementation (the first plan) | André can no longer drive pairing sessions. Reviewing every PR keeps him in control of what goes into the engine. |
| Build order | Whole structure first with placeholders (phases 1–8), then a hands-on design pass (9), then launch (10) | Designing each part as it's built | André wants the mechanics running end to end before spending effort on looks and wording. Design decisions are better made on a working site than on isolated parts. |
| Banner variant | Maximal | Minimal | A strong first impression, and its landscape continues straight into the horizon walk. |
| Banner → horizon | One world: the camera drops from the banner onto the walk's ground line | Two separate sections with normal scroll | Makes the site feel like one place instead of a page with a widget. The banner becomes the first frame of the walk. |
| Building interaction | Click walks there; Enter/↑ goes inside, to the building's own page (amended 2026-12-24) | Walk only; no interaction | Gives depth on demand without leaving the walk. |
| Building pages (2026-12-22) | Each building is its own page (`/stops/[id]`), entered through its door | An interior opened over the walk; both | Shareable links, works without JS, indexed by search engines. Back returns to the same stop, so the walk isn't lost. |
| Sky (2026-12-22) | Follows the visitor's local clock: night, dawn, day, dusk at fixed hours | A fixed dusk sky; a fixed day sky | André's call: if it's day for the visitor it's day on the site, and the same at night. Fixed hours avoid asking for location. |
| Horizon (2026-12-22) | The backdrop follows the career's places: hometown, Rio Preto, Campinas, the road to São Paulo; stops a road apart where the place changes | One generic skyline along the whole walk | André's call: the walk should travel where he did, with São Paulo ahead as the possible next step. |
| Name on the banner (2026-12-22) | Pixel wordmark as an SVG in the `h1`, name kept as text | Name set in the pixel font; wordmark drawn on the canvas | André wanted his drawing, not a font. SVG keeps it out of the canvas, crisp, and visible without JS; the text keeps it accessible and indexable. |
| End of the walk | The Next stop is a contact call to action on an open horizon | A status line ("open to roles") | Turns the end of the walk into an invitation instead of a dead end. The visitor's next step is contacting André. |
| Spec scope | Structure and mechanics; copy and styling refined hands-on | Specify final copy and colors upfront | André tunes wording and look by building it, point by point. Locking them in the spec would make every tweak a spec change. |

---

## 7. Open questions

| # | Question | Blocks |
|---|---|---|
| OQ5 | Personal traces and likes to place in the world (props, posters, objects) | Art polish, hands-on |
| ~~OQ8~~ | Custom domain: `andrelucas.dev` (André, 2026-12-24) | — |
| OQ9 | Ambient sound (synthesized footsteps and wind, muted by default) in v1 or later? | Nothing in v1 unless added |
| OQ10 | LinkedIn and GitHub URLs; resume PDFs in EN and PT | Phase 3 (placeholders until then) |
| OQ11 | ~~The TCC: its topic and its dates~~ Resolved 2026-12-23: Investyo, an app for financial education, presented in Nov 2022 (from the Centro Paula Souza repository, as André asked; the name on the allowlist; his two classmates and the advisor unnamed). Its stack is still unknown. | The TCC stop's copy |

OQ4 (case study pages) was answered on 2026-12-22: every building gets its own page in v1 (§3.6).

**Refined hands-on, not blocking:**
- ~~avatar likeness~~ settled 2026-12-22: a small, simple figure with no face (the first walker's size): brown skin, dark hair falling to the shoulder, a dark green tee, hyper-baggy khaki cargo pants; sitting on the banner hill with his laptop on his lap, seen from the side, tapping the keys while its screen's glow pulses; he leaves it on the grass when he stands up;
- all stop wording;
- resume claims to settle before they appear in copy (the RabbitMQ workers wording, the "read-only hospital monitoring" item).
