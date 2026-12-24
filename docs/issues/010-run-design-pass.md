### 2026-12-24 — The page ends at the bus stop

André: "the footer after the last stop is redundant, remove it and remove the scroll bar from the right".

- The home page has no footer: its scroll ends exactly on the last stop. What it did moved to the stop: the header's Contact lands there (an anchor in the walk's track, so Tab goes on to the card's links), and on the phone's path the stop carries the resume, LinkedIn, GitHub and the email itself.
- No scrollbar on any page (CSS); wheel, keys and touch scroll as before.
- The pages inside buildings keep their footer: it's the only place there with the ways to reach him.

**Refactor:** `snapScroll` lost its case for scrolling past the walk, which can't happen any more. `SiteHeader` is told where Contact leads.

### 2026-12-24 — A lighter engine, and a review of the tests

André asked for "a code review on the tests and performance". Measured on the production build, in his window (1256×583 at 1.5×) and on a phone (390×844 at 3×, processor slowed 4×): how much of the main thread the page takes.

| | at rest, before | after | scrolling, before | after |
|---|---|---|---|---|
| Desktop | 17–25% | 5–8% | 50–64% | 20–28% |
| Phone, 4× slower | 70% | 17% | 86% | 32% |

- **The cause** wasn't the drawing, as first guessed, but sending a screen-sized picture to the screen ten times a second. The canvas is now the art's own size (480×270 instead of 1920×1080) and CSS enlarges it by the same whole number. `engine/frame.ts` composes a frame in memory; the painter sends only the rows that changed.
- **Fonts:** only the weights in use: 47 → 35 KB on every page.
- **Tried and dropped:** loading the drawing code as a file of its own. It would pass the 150 KB gate on paper (167 → 145 KB up front), but on a slow phone the art came at the same time and on desktop 0.4 s later. Sharing one world between the phone's canvases: building one takes 0.03 ms.
- **Tests:** 564 → 434 unit tests, and 75 browser tests in each browser. Gone: the generic building families, which no stop used any more, and their catalog page; tests of what the art looks like (fossils, wordmark, skylines, the banner's props); snapshots of everything but the last stop; browser tests repeating a unit test or each other. Added: every stop has a building, and a room if it has a page; the walk survives a window crossing 1024 px both ways; the scripts asked for up front can't grow past today's (170 KB).
- `stop-next` snapshots re-recorded on purpose: the stop is a bus stop now, with André on its bench.

**Refactor:** with a building for every stop, `emphasis`, the `research` kind and placeholder dates had no reader left, so they left the content model (spec §3.3). A scene `Building` is an id, a place and an x. `paint` stays for the pixel blocks over a page, which are see-through and few.

**Left for 011:** the 150 KB gate. The page asks for 167 KB up front, of which React and Next are most; André decides whether the gate moves.

### 2026-12-24 — The quick view that tells something, the last stop, the phone

- **Quick view**, André: "not so useful", "this timeline isn't talking much", the projects shouldn't be there, the character should walk. Rebuilt around results after looking up how recruiters and web readers scan (spec §3.4). The numbers without context became three cards with his part in each; the timeline became where he worked with what came of it.
- **Last stop:** his line, a bus stop to share, no graduation date (he graduates in 2028). He sits on its bench ("it would be cute as fuck"), a second coffee waiting beside him.
- **Facts from André:** at Doctor Assistant since January 2026; graduating in 2028; the payments there are his project. The page says so now.
- **Phone:** the menu fits one row; the art goes inside; bigger buttons, always in reach; André walks a strip along the bottom as the page scrolls.
- **Resume:** the updated PDFs are up for download, made from André's own files, line for line like his export.
- Gone with it: the quick stats' references, placeholder links, `details` on stops.

### 2026-12-24 — The neighborhood, second pass

André's review of the first version:

- **The stop** looked like a hill and stood too close. It's a street now, in perspective, houses on both sides and party flags across, 190 columns further from Doctor Assistant. He walks up it and away (a third way into a building, beside doors and open passages).
- **The way back** ("terrible, small, and not intuitive; it should stay in the corner always available") is a full button in the top left corner of every building's page. The one at the end of the text went.
- **Projects:** Hackathon Wall out; Eyon Tickets and JAM Conectt in, with his part in each: Eyon's whole payment system (checked in its repo: checkout, organizers' accounts, confirmation, refunds, disputes), JAM's bug fixes and its move to Laravel Forge (his words; the repo has the migration).

### 2026-12-24 — The projects' neighborhood

André didn't want a small building per project on the horizon, nor only two of them; he wanted a place he can keep adding to "without rethinking the horizon". So: one stop drawn as a neighborhood, and inside, a map from above to walk in two dimensions, laid out from a list. LenePresentes and IlexInventory left the walk (now 10 stops).

- **Projects:** those public on his GitHub that are his or that he built a clear part of: LenePresentes, TalkToStellar, the EvidenceOne chat SDK, IlexInventory, Voice Prompt, Hackathon Wall, Rotten Avocados. Checked there: every link answers, each stack, and his part in the team ones. The private and client ones wait for him.
- **Built:** the layout, the walking and the way to a spot are pure (`domain/neighborhood`); the map is drawn once on the server; the camera is CSS, so a step sets two properties. The sheet of the buildings' pages became its own piece (`InsideSheet`), shared by both.
- **"More" is gone** from the walk's card, with `details` and `tags` on the stops: with a page in every building nothing expanded anymore, and having the text in two places had already cost André an edit that never showed.

### 2026-12-24 — Doctor Assistant's copy, from the commits

André: the copy shrank his part to reliability; he's the core of development and product. Rewritten from the git history of its repos, counted on 2026-12-24:

- 76% of the commits on the backend's main branch since 2026-06-01, no merges: 132 of 174, and 82 of 108 without releases, CI and docs. Since May it's 169 of 269 (63%).
- The free plan and subscriptions (34 of 46 features and fixes), the backoffice's access control and audit log (all of them), the quality gates (all of them), EvidenceOne inside the platform.
- Not claimed: "everything new". Teammates shipped features too in the same months, and the ingestion split was shared. Work not live yet stays out.

### 2026-12-24 — Doctor Assistant, the clinic

André: same as EvidenceOne, infer it from the resume, the public site and the local repos; the medical concept graph belongs here.

- **Outside:** its mark built: a cross of speech bubbles, with a white cross and windows that light up once he arrives. The mark's robot face, asleep and then awake, came first; André found it creepy. The consultation's sound wave comes in on the left, the clinical record comes out on the right.
- **Inside:** a consultation being recorded and what the scribe makes of it; the graph on the wall, each level in its own color, one path open; the reports going through the quality gate. Room type: the workshop's belt.
- **Copy:** he's part of the team, never "my product". Checked on 2026-12-24 in the repos: stuck reports ~22 a week to ~0, duplicates halved, 1.1M events with no failure; the graph's ~2.2M concepts, its levels and in-memory cache; the quality gates, all his commits. The ingestion/processing split was shared, and the text says so. Left out: vendors, clients, the group's other names, incidents, and work that hasn't shipped.
- The dialog's browser tests need a stop whose card still expands. LenePresentes and IlexInventory are the last two: when both have a page, "more" has no stop left and comes out with its tests.

### 2026-12-24 — EvidenceOne, the mark as a building

André: infer everything from the local projects, the public site and the resume; inside, show the link and the results, "1000 users square now".

- **Outside:** the E1 mark built: a framed block of mint glass, the E its three dark floors, the 1 a green tower that breaks out of the frame and stands on the ground (a lift runs in it once reached). Beside it, the evidence: books as big as houses. Two doctors read answers on their phones. 76 rows, still under Unicamp.
- **Inside:** the archive it started from, the chat it became with its sources marked, a panel with exactly 1,000 pixels, one per user, that draw the mark, and the queue's rack with 32 lights, one per worker.
- **Copy**, from the resume, the public site and the repos. Checked on 2026-12-24: 93% (171 of 183 backend commits), 32 parallel requests in the queue, the SDK at 4.0.4 on npm. From the resume, as André's number: 100k+ documents. The resume's medical concept graph came out: it isn't EvidenceOne's (André). No client, partner, colleague or literature source is named.
- **Shared:** a page can link to its stop's own site (`inside.site`). The dialog's browser tests used EvidenceOne to expand; they now take the first stop without a page.

### 2026-12-24 — ALL TAX, a short stay

André sent the logo and pointed at the resume: what it says is all there is to say, and the stop could even come off. Kept, and kept small: a plain corporate block in the logo's navy (`navy`, `navyDeep`, `navyLight` join the palette), the name across its top, windows lit once reached. Inside, an office with his work on the wall: services around an event bus, one of them with AI, and a page put together from micro-frontends. The card is one line and the story one paragraph, both from the resume.

### 2026-12-24 — Advolve, and Unicamp's open passage

- **Advolve**, after a photo of the building its office was in (a startup hub that isn't on the allowlist, so it stays unnamed): a white frame with balconies that trade sides floor by floor, their undersides green, blue, yellow and red; a tall block of mirrored glass; both over an open floor with a garden and the company's sign, the arrow in its wordmark included. Inside, a new room type, the office: a mural with that arrow, the sprint board, the creatives' machine on the big screen, the team's desks. André's text, lightly fixed and translated; "Creative Studio", which he names in it, joins the allowlist.
- **Unicamp** lost its door: André saw a panel sliding open where there's only a passage. A building can have an open passage instead of a door; he walks in and out of it, and nothing opens.

### 2026-12-24 — Unicamp, the monument of the walk

André: Unicamp should be "bigger, more majestic and with more space between the subsequent buildings"; the professional stops can stay close together. Its round buildings went from 56 to 92 columns wide each and from 48 to 73 rows high, on steps, with white columns in front of the brick, panel joints, students along the galleries, taller palms and one of the campus's old trees. The plate, bigger too, stands in front of the left building, so phones see it. It has 170 more columns of open ground after it, an exception for Unicamp alone (`placeStops`). The research stop came off at André's request (and its highlight on Unicamp's page): the walk has 11 stops.

### 2026-12-24 — Symtropy, the foundation; and no tests per building

- **Symtropy.** It never had an office; André's idea was the foundation of his generalist profile. Of three sketches he picked A: more than ten projects as ten stones in the soil, no two alike, under a building still going up with its crane. The stones are bare concrete until he arrives, then light in color. Inside, a new room type, the workshop: the architect's blueprint, the drafting table, the projects on the belt and the shelf. His text, lightly fixed and translated. No client is named.
- **Shared:** a building can have foundations (`below`). Each building is drawn once per state and reused, as fewer rects when that's shorter (Unicamp: 2,339 to 873 per frame, same pixels). The Mesosaurus moved under Unicamp, out of the stones.
- **Bug fixed:** leaving the walk while he was still coming out of a door kept the card, HUD and dots hidden for good.
- **Tests, cut (André):** every new building was adding its own tests, browser runs and snapshots of its looks and copy. What's worth testing is what the buildings share, once. Gone: the test files per building, the browser tests looping over every stop (one building stands for all, and not the first stop, where bugs hid), and the snapshots of every stop but the last. Browser tests 411 to 264, stop snapshots 72 to 6. `docs/adding-a-building.md` and CLAUDE.md say so.

### 2026-12-24 — software and AI engineer

André: "I'm a software/ai engineer". The banner's role, the quick view's summary and the home page's title say so in both languages. Banner snapshots re-baselined on purpose: the role line.

### 2026-12-23 — Unicamp whole, and a card that stays out of the way

André, with a screenshot and the Ciclo Básico's plan: the card is "too big, it's covering the design of unicamp, it should be thinner and start more up in the screen", and "you cutted the basic cycle, the basic cycle is two circles".

- **The Ciclo Básico, whole:** two round buildings side by side with the passage between them, instead of the inner courtyard only. Curved bands, posts evenly spaced around the wall (so they bunch up at the sides), shaded edges, and the roofs seen a little from above, showing the plan: six rooms around a hexagon. The plate stands free on the left.
- **The card:** compact (smaller text, the dates beside the name), at the top of the screen beside the header, for every stop. The wider card for long texts, a few hours old, went. From lg up the header keeps to its side, so the PT hint wraps instead of reaching the card.
- **Why the last check missed it:** it assumed 125% zoom; his screen is at 150% (1240×583), and a building height of 60 rows was a guess. The e2e check now runs at three real windows with their zoom, his included, against how high each building is drawn.
- **Shared:** click reach is measured per side, since a building can stand wider on one; a building is skipped off screen by its own reach, not a fixed margin; a test keeps open ground between every two neighbours.
- Snapshots re-baselined on purpose: every stop's card.

### 2026-12-23 — Unicamp: the plate, the Ciclo Básico and a lecture hall

The first stop made on the shared mechanism: a design and its copy. André sent three photos: "the right is to have the plate and use the basic cycle 1 as reference to the building", and a lecture hall for the inside.

- **Outside:** the UNICAMP plate on its flowerbed, on the road's side; the Ciclo Básico 1's two wings of tan brick, white slabs and weathered concrete opening in a V around the passage, which is the door (the campus trees seen through it); four imperial palms with their flowering bushes. Reached, the galleries and the lamps under the slabs light up, like the night photo.
- **Inside:** a new room type, the auditorium (a bank of tiered crimson seats), with the three double boards (a binary tree, a curve, lines of a proof, as shapes), the curved bench, the handrail and the projector.
- **Copy:** André's text (PT), lightly fixed ("bicho (calouro)", the comma splices, "me evoluiu" → "me fez evoluir", "todo minha" → "toda a minha") and translated to EN. The four highlights come from it.
- **Shared fixes it brought out:** his text is twice ETEC's, and at his window size the card grew down over the building: a long summary gets a wider card now. On phones the sheet's handle covered his feet: every room keeps him clear of it. Both are tested for every stop, as is every room drawing within its walls.
- **The sign** breaks "no text on the canvas" on purpose: spec §3.6 allows a building's real sign, with the stop's name only.
- Snapshots re-baselined on purpose: Unicamp's card, and Symtropy's, where Unicamp shows next door.

**Refactor:** the imperial palm moved from ETEC to the kit, with two users now. Going in, the way back, Back, the second time in and the page's tests needed no new code: they run over every stop with a page.

**Next:** Symtropy.

### 2026-12-23 — one building mechanism for every stop

André: "if you didn't abstract the building mechanic into an universal class that can be enjoyed all the 12 stops, it's wrong; the ideal is that we are able to focus only on the building and on the copy". Most of it was shared already (route, page, transition both ways, Back, the sheet, the room's walking, the tests, which loop over every stop). What wasn't: each building drew and opened its own door (the part the transition depends on), set its click reach by hand, and was registered twice. Now a stop is one `defineBuilding({ facade, door, front?, interior })`: the door is described (size, frame, slide or swing, leaf, window, knob) and drawn by the shared code, on the stop; the reach is measured from the drawing; `STOP_BUILDINGS` is the one registry. ETEC and the pig moved onto it pixel-identical (no snapshot changed). `docs/adding-a-building.md` says what a stop needs, design and copy, and what it gets; CLAUDE.md points to it.

### 2026-12-23 — a building's page, the second time in

André: "the inside transition animation is stuck" (the TCC page all ink). The router keeps a page it left and shows it again later. Leaving had covered the page in blocks, then the page was hidden with its cover still up and its way back still "leaving"; going in again showed that same page under the ink, with no way out. Now, shown again, everything on a building's page is as new: the way back clears its cover and can leave again (`WayBack`), the arrival's canvas hides whenever it isn't playing (`BlockReveal`), and André stands at his place unless he's walking in (`RoomAndre`). A component test hides and shows the page with React's `Activity`, as the router does; an e2e test goes into every stop with a page a second time and finds no canvas over it (checked failing without the fix first; a first version looked under the name with `elementFromPoint`, which sees through the canvases' `pointer-events: none` and could never fail).

### 2026-12-23 — out of any building, at that building

André walked out of the TCC with ← and landed at the start of the walk: "this shows that your solution for it in the etec stop wasn't good, it should be the pattern for every stop". The way back did land at the TCC, but ← was still held, and the keyboard repeats a held key: the walk took every repeat for a step back and walked him to the first stop. At ETEC, the first stop, that looked right. Now a key held down from before the walk was there doesn't walk it until it's pressed again (`scroll-walk`, keys pressed since it attached).

The e2e tests that only went in and out of ETEC (the one stop where the bug can't show) now run at every stop with a page: going in, the way back, the browser's Back, and walking out with ← held while its repeats reach the walk.

### 2026-12-23 — highlight tiles that fit

André's screenshot: "Simulators" and "Calculators" ran out of their tiles into the next. The tiles now size from the longest word of their values (a word can't wrap): all in a row when every word is short (ETEC), two by two when one is long (Investyo), so a row never ends with a tile alone; a value shrinks below 1.5rem only where even that's too wide (phones). An e2e test checks every highlight fits its tile on every page, both locales, at desktop and phone widths.

### 2026-12-23 — the TCC: Investyo

André didn't know how to draw it and asked to search the web for his TCC. The Centro Paula Souza repository lists it: "Investyo: aplicativo voltado para educação financeira", a monograph for the systems development course at ETEC, 8 Nov 2022, with two classmates and an advisor (left unnamed on the site; the school's unit isn't named either, only ETEC is on the allowlist). The app teaches beginners how finance and investing work, with investment simulators, fee calculators and explainer videos. The repository page itself is blocked from here, so the copy comes from its record.

- **Outside**, André's pick of three (an app on a stand, a piggy bank, an exchange kiosk): the little pig, its door on the stop, a coin over its slot; reached, the coin lifts and shines and the door's window lights.
- **Card:** named Investyo (added to the allowlist, the name André gave for the search), "final project (TCC) · ETEC", Nov 2022; the card leads inside.
- **Inside:** the room where it was presented: a new room type, the classroom (school desk-chairs facing the front), dressed with the projector screen showing the app and the panel's table, with a little piggy bank on it.
- **Page:** four highlights (App, a team of 3, simulators, calculators) and the story in two paragraphs. ETEC's page now leads on to it ("Next: Investyo").
- Tests: what every stop's own building must do (on the ground, within its reach, its door on the stop, lit once reached) is one test over all of them now, ETEC's keeping only its blue glass; the rooms likewise. e2e covers every stop's page in both locales. Snapshots re-baselined on purpose: ETEC's and the TCC's cards and the path's first stop show the pig.

**Open:** the stack Investyo was built with (left empty rather than guessed).

### 2026-12-23 — no expanded card where there's a page

André: the expanded card "doesn't make sense with the possibility of getting into the building, if it'll be here, gotta be not broken" (on a short, zoomed window it ran past the screen over the walk). A stop with a page now doesn't expand: "Go inside" takes the place of "more", and Enter, ↑ and E go in. The list on the path and beside the walk matches it, the long read living on the page. Cards that still expand (stops without a page yet) are capped above the counter and scroll inside. Snapshots re-baselined on purpose: ETEC's card at 1× and 2× and the path's first stop. Two e2e tests followed the change: the parity check doesn't expand a stop with a page, and the first Tab from the walk at ETEC reaches the way in.

### 2026-12-23 — coming back, and the room by hand

André: the way back was "just one button, no animation, and it starts all over again"; it should be the same transition back, at the same stop. And the page inside should show it's there, popping or pulled; then "I should be able to pull it up or down, and control the doll with the arrows; a left arrow pressed is the animation of getting out". The pop "looked like nothing" and went; the pull stayed and became real.

- **Coming back:** the page fills with blocks (`leavingAt`), the walk opens at the stop already standing there (`arriveAt`, before the first paint), and the stage plays `comingOutAt`: the blocks clear, the door opens, he steps out of the shadow, it closes. Going in rewrites the history entry to `/#stop`, so the browser's Back lands there too and plays the same.
- **Why it "started all over":** the router keeps the walk mounted while he's inside (Next 16, cacheComponents). Hidden, the walk detached and cleared its track's height, so the page shrank and the scroll fell to the banner; and it came back still going in. The track keeps its height now, and a walk shown again after going in plays him coming out.
- **The sheet:** the room is sticky and the text slides over it as the page scrolls; the lime handle drags it either way, or a tap opens it (handle just under the header, still grabbable) or closes it, to the end it's farther from.
- **The room by hand:** `RoomAndre` walks him in on arrival and with ←/→ (A/D) while held, a step of the walk's pace per frame (`roomWalk`); out past the door, `WayBack` takes him back, the same way the page's button does.
- Tests: the timelines, `roomWalk`, the store (`arriveAt`, `comeOut`), `playBlocks` both ways, the doorway flag as a moment, `WayBack`, `RoomAndre`, the handle, the walk opening at a stop and coming out (also when the router shows it again), e2e: the way back through the transition, the browser's Back, walking out with ←, the handle.

**Refactor:** going in and coming out are one `Doorway` in the scene and the store, with a direction. One `playBlocks` runs both reveals. The doorway flag is a moment (a timestamp good for a few seconds) instead of read-and-remove, so React's strict mode, which runs effects twice, still finds it. Two test fixes worth keeping: a walk from the previous test could still attach after `afterEach` (reset before each test instead), and the canvas stubs replace `matchMedia` (stub after them).

### 2026-12-23 — ETEC: its building, its card and its page

André develops the stops one at a time, all of each: building, card, page. ETEC first.

- **Outside**, after André's photo: red brick under a cream band, the steel-framed ribbon window, the curved concrete pergola, imperial palms and globe lamps, the glass entrance on the stop. Bigger than a family building (88 columns); its glass stays blue (André: "the first option with the blue glass") and reached, the lamps light. Stops with their own building live in `scene/stops/` and the `STOP_ART` registry; clicks reach as far as each building does.
- **Card**: André's copy (PT), lightly fixed (comma splices split, "do Canguru", "durante o curso"), translated to EN; dates Feb 2020 – Dec 2022; OBMEP and Canguru added to the allowlist by André.
- **Inside**: one shared room (`drawInterior`: ceiling and lights, two-tone wall, floor), the lab's desks and computers, and ETEC's own chalkboard, ribbon window and the trophy (first place in the entrance exam) with the OBMEP bronze and two Canguru silvers. André: "the interior is great".
- **Page** `/stops/etec`, `/pt/stops/etec`: the banner's palette after André turned down the quick view's beige; every paragraph one size and color (André: the lead paragraph's bigger type "is making me crazy"). Static, with its own title and description; works without JS.
- **Getting in**: André picked pixel blocks over an iris and a zoom, 20% faster than the preview (80 ms frames). The walk plays the door, the shadow and the blocks (`goingInAt`), the page loads in the app and clears them (`playComingIn`), then André walks in (CSS). The page's way back, `/#etec`, lands at ETEC.
- Tests: the building (on the ground line, within its reach, door on the stop, blue glass and lit lamps), the room (fills it, furniture where placed, dressing on top), blocks (only ever added, spread), the timeline, the world drawing it, the store going inside once, the page's view and metadata, the card's way in (and a new-tab click left alone), the page, e2e in three browsers (the page in EN/PT and without JS, going in from the walk, the way back, the path). Snapshots re-baselined on purpose: ETEC's and the TCC's cards and the path's first stop now show ETEC's building and copy.

**Refactor:** pure functions carry the decisions (`pixelBlocks`, `goingInAt`, `comingInAt`, `walkIn`, `drawInterior`, `insideView`); the engine piece takes its canvas and window (`playComingIn`). `svgPaths` writes one path per color, so overlapping art lost its layering (the chalk vanished under the board): `visibleRuns` flattens first. Going inside lived in a ref read during render (React's lint caught it); it moved into the walk store, which the stage already reads per frame. `stopFromHash` and `insidePath` sit in a module of their own, so the home page's bundle still carries no stop content. `StopPage` is markup only; `Walk` grew by the going-in handler (163 lines), next to extract if it grows again.

**Quick view, same idea** (André: "the quickview must follow the same idea for sure"): ink background, the name as the banner's wordmark, the stats as the page's highlight tiles, the timeline in white and lime, and the placeholder strip (ink on ink there) replaced by André's own sprite on a lime line. Action links hover to lime: every place they sit is ink now.

**Next:** the TCC.

### 2026-12-23 — a walker for slow loads

The first measurements were on localhost, with nothing to download. Measured again on the production build over throttled connections (cold cache, median of 3): desktop on broadband shows the art at 0.20 s; a phone on good 4G at 0.51 s; a phone on slow 4G (1.6 Mbps, 150 ms, CPU 4×) shows the text at 0.60 s and the art only at 1.58 s, after the 155 KB of JS (React 70, Next 49) and a 40 KB JetBrains Mono file that competes with it for bandwidth.

André: past a second, show a loading animation, light and easy to render. Three options were previewed on the real server HTML with its scripts removed (the walker, the walker over sliding ground, three dots); André picked the walker.

- Past a second without art, André walks in place where the world will appear: his real walk cycle (`walkStrip`), at the engine's art pixel (CSS computes it from the canvas container's height with the engine's formula), his feet on the row the grass will be on (`ground` per canvas: 24 rows on the banner, 54 on the walk). CSS steps a strip of frames under a window, so it runs on the compositor and before the app's scripts. With reduced motion he stands still.
- The state is `<html data-load>`: the first inline script sets "slow" a second after navigation began (counting from `performance.now()`, not from when it parsed), and a canvas's first paint sets "art" for good. One page-level state keeps the timing right through the static → stage switch on desktop, which replaces the canvas.
- Checked at 1×, 3× (phone) and 1.25×: 3, 9 and 4 device pixels per art pixel, on whole device pixels, standing on the grass line of the art that replaces him.
- Tests: `walkStrip` (each frame as the walker shows it at that step; the strip holds the whole cycle), the script (waits out the rest of the second; leaves a page whose art came first), `PixelCanvas` (marks the page once painted; the walker is hidden from assistive tech), e2e (held scripts show him and releasing them shows the world; a fast load never shows him).

**Refactor:** `walkStrip` is pure, in `scene/`. `page-load.ts` owns the three states, so the script and the canvas share one definition. `CanvasLoader` and `Wordmark` both map paths to `<path>` in three lines; too small to share. The walker is in every canvas's HTML (13 on the static path): +1.2 KB gzipped, cheaper than a shared `<symbol>` wired through the page.

**Left:** the font competing with the JS on slow connections (only the weights in use, or loaded after the scripts) is for 011.



### 2026-12-22 — performance pass and a leaner test suite

André: the site must be smooth, not heavy; the suite needs no more than 800 tests and they should be behavioral; and a refresh shows a blank blue sky before the art. A code review (code-review-partner) measured the causes; the fixes, measured on a production build at 1440×900:

- **Load:** desktop painted 13 throwaway canvases (the static path the server renders, before the switch to the walk). Canvases now start their engine only on or near the screen (`whileNear`) and give their bitmap back when far: 1 canvas on load instead of 14, first canvas paint 118 ms instead of 203 (268 instead of 680 at 4× CPU); the phone path paints 2 canvases instead of 13. Each canvas also painted three times on mount; now once (it starts at the scene clock's time, and an unchanged layout doesn't repaint).
- **Bundle:** the stop counter's import pulled the stops' content and Zod into the browser. It has its own module now, and an e2e test checks the home page's scripts carry no stop text and no Zod. (A `server-only` guard was tried; the e2e specs import the content in Node, so it can't sit on that chain.)
- **Frames:** the camera snaps to whole art pixels before any layer moves (pixel-craft, and a fraction of scroll no longer repaints); the painter skips what's off the canvas and sets a color only when it changes; the sky paints each band once; each city's still art is built once per width and ground line and only its on-screen part is handed over; the banner hill draws nothing once off screen; the walk takes the scroll from the scroll event, so the canvas no longer trails it by a frame. Scrolling through Campinas at 1920×1080: engine time per frame 2.0 ms median, 4.4 ms p95 (was 2.9 / 9.5); at 4× CPU 10 of 190 frames over 20 ms (was 40 of 180); about 4.2k fills a frame (was about 11k).
- **No shift:** the wordmark's pixel rounding moved to CSS, from a `--dpr` set by the first script in `<body>`, so at 125% or 150% screen scaling it has its final size from the first paint (an e2e test checks it before and after the app loads). It's one SVG path per color now instead of 778 rects.
- **Tests:** 840 → 451 unit tests with the same behavioral coverage: generated tables that check one property became one looping test (252 viewports → 1), duplicates of the kind×emphasis matrix, type-guaranteed palette checks and fixture-order checks went.

**Refactor findings:**
- `whileNear` lives in the engine beside the on-screen visibility it complements: visibility pauses a mounted engine, nearness decides whether one exists at all.
- The camera snap belongs in the world's `draw` and its cache, not in each layer: one place, and every layer agrees.
- The city cache is keyed on what the cities depend on (width, ground line), so the intro's camera drop rebuilds it while it moves and never after.
- Dead `scene/noise.ts` and the unused `snappedPixelSize` and DPR hook went.

**Left for 011 (launch):** first-load JS is about 191 KB gzipped, mostly React and the Next runtime (the phase-10 gate says 150); the offscreen-canvas cache for still layers (engine time is low now, so it may not be needed); and the gap left between the first content paint and the canvas (about 65 ms on desktop, more on slow phones), whose placeholder is an art call for André.
