# Changelog

All notable changes to this site are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html): 0.x while building, 1.0.0 at public launch.

## [Unreleased]

### Added
- Pixel-art rendering for the upcoming banner and horizon: every art pixel lands on whole screen pixels at any window size, display density and browser zoom, so the art stays sharp. It pauses in background tabs.
- The home page opens on a pixel-art banner: André's name and role over a dusk scene with the Campinas skyline. It has buttons to walk the horizon or open the quick view, and a header with Quick view, Contact and the language toggle. Contact leads to the email (copy button), LinkedIn and the resume, and works without JavaScript. Browsers that prefer Portuguese are offered the Portuguese version once.
- Below the banner, the horizon: every stop of André's career is a building along the ground line, in date order. Schools, offices, the observatory and project stalls each have their own shape. The bigger roles are tall landmarks, and buildings light up once reached. Clouds, mountains and the skyline drift at their own depths. The avatar waits at the first stop for now: walking arrives next.
- On wider screens the horizon walks:
  - scrolling down drops the camera from the banner to the ground line, and the avatar gets up and walks from stop to stop;
  - a scroll released between stops settles on the nearest one;
  - ←/→ (or A/D) walk one stop, timeline dots jump to a stop, and clicking a building walks there;
  - the page ends at the last stop, where the ways to reach André are.
- Each stop on the walk opens a short card: the place, dates, role, a one-line summary and its numbers. "More" (or Enter, ↑, E) expands it with the full story and the tech used, and Esc or ↓ closes it. A counter shows the current stop, and a hint shows how to walk until the first step. The last stop is an invitation to get in touch, with the email, LinkedIn and the resume. Every stop's text is also on the page as plain HTML, for screen readers and search.
- On phones, with reduced motion, and without JavaScript, the horizon is a vertical path: one screen-tall section per stop, with the world drawn above its text. With reduced motion the pixel art holds still. Keyboard focus is now always visible.

### Changed
- André's name on the banner is now a pixel-art logo after his own block-letter drawing: green letters with red-orange depth. The name is still text for screen readers and search.
- The world is daytime and bright: blue sky, a big yellow sun, green hills with orange groves, and red soil under the grass. The banner opens on André's hometown, small on the horizon.
- The horizon travels with the career: São José do Rio Preto (the Represa, the Swift chimney, ipês) behind ETEC and the new TCC stop, Campinas and its landmarks (Taquaral's caravel, the cathedral, Estação Cultura and the Maria Fumaça, the stadiums, the Castelo tower) behind every job, and at the end a highway with São Paulo far away. A road of fields lies between the cities.
- The cities are alive: kids play on the hometown pitch, people walk around Rio Preto's lake while its fountain dances, the Maria Fumaça puffs along in Campinas, a plane crosses the sky and cars run on the highway. It all loops like a GIF, holds still for visitors who prefer reduced motion, and pauses when off screen.
- The site loads faster and scrolls smoother: only the canvases on or near the screen paint, the walk keeps pace with the scroll, the name's logo has its final size from the first paint at any screen scaling, and the browser no longer downloads the stops' content as code.
- The soil holds fossils: a tyrannosaur's gigantic head rises under Rio Preto and a sauropod's neck under Campinas, their bodies out of sight below, with a trilobite, a giant griffinfly, Mesosaurus, a croc skull and eggs along the way, and petrified floppies and a monitor on the road to São Paulo. The stop counter sits on a dark plate so it reads over them.
- The sky is busy: flocks of birds, green maritacas, urubus circling and jets with contrails cross it, looping like the cities.
- ETEC has its own building on the walk, drawn after a photo of the school, and a page inside it at `/stops/etec`: the computer lab with André's trophy and medals, his story there, and the highlights (first place in the entrance exam, a bronze at OBMEP, two silvers at Canguru). "Go inside" on the walk opens the door, André steps in, and the screen turns to pixel blocks that clear off the room as he walks in.
- Going into a building a second time shows its page again instead of a screen stuck in pixel blocks.
- Walking out of a building with ← held lands at that building on the walk, instead of the held key walking on back to the start.
- Symtropy, a software factory with no office, is drawn as the foundation it was: ten projects as ten colored stones in the soil, under a building still going up. Inside, the workshop with the architect's blueprint, and André's story from trainee to systems architect.
- Leaving the walk while André is still coming out of a building no longer leaves its card and dots hidden.
- André introduces himself as a software and AI engineer, on the banner, the quick view and the page titles.
- Each stop's card on the walk is smaller and sits at the top of the screen, so it no longer covers the building.
- The quick view is made to be read in seconds: what André built, with the figures and his part in each, where he worked and what came of it, and the resume, LinkedIn and GitHub up front. André walks along its foot.
- The resume is up for download, in English and Portuguese.
- A shared link shows a picture of the place it leads to: the banner with André's name, or a stop's building with his role there, in English and Portuguese.
- Search engines get a map of every page in both languages, and a wrong address shows a page of its own with the way back.
- The home page ends at the bus stop, with no footer after it, and no page shows a scrollbar. Contact goes straight to the bus stop.
- The site is much lighter on the computer and the phone: the moving horizon takes less than half the work it did, at rest and while scrolling, and pages load less font data.
- The walk ends at a bus stop with a bench for two: André sits down with his coffee, and another waits on the seat beside him.
- On phones, André walks a strip along the bottom as the page scrolls, and buttons are bigger and always in reach.
- The way back to the horizon is a button in the corner of every building's page, always in reach.
- André's projects have their own neighborhood, a street at the end of the walk. Inside, a map seen from above to walk around in any direction: each project is a building, and its card has what it is, its stack and its links.
- Doctor Assistant has its building: a teal clinic in the shape of its mark, its cross lit once André arrives. Inside: a consultation becoming a record, the quality gate every report goes through, and the graph of 2.2 million medical concepts.
- EvidenceOne has its building, its E1 mark in glass with the 1 as a green tower. Inside: the product, a panel with one pixel for each of its 1,000 users, what André built, and the link to evidence1.com.
- ALL TAX has its building, a navy office block with its name across the top, and inside, the services and micro-frontends André worked on.
- Advolve is drawn after the building its office was in: a white frame of staggered balconies, each floor in its own color, beside a block of mirrored glass. Inside, the startup's floor, with the sprint board and the machine for ads made with AI that André built templates for.
- Unicamp towers over the walk now, more than half again as big, with students along its galleries, a campus tree and open ground around it.
- The undergraduate research stop is off the walk for now.
- Unicamp has its building: the campus plate and the Ciclo Básico, its two round buildings around the passage, lit once reached. Inside, a lecture hall with its tiered seats and green boards, and André's years there in his own words.
- The TCC stop is Investyo, André's final project at ETEC: an app for financial education, presented in November 2022. It's a little piggy bank on the walk, and inside, the room where it was presented, with the app on the projector.
- A stop with a page inside its building no longer expands its card: "Go inside" takes the place of "more", and Enter, ↑ or E go in. Cards that still expand stay on screen on short windows, scrolling inside.
- Leaving a building plays the same transition back and lands at the same stop, with André stepping out of the door; the browser's Back does too. Inside, the text is a sheet over the room that can be pulled up to read and down to see the room, and the arrow keys walk André around the room and out the way he came in.
- The quick view wears the banner's colors too: dark, with André's pixel name, the numbers as bright tiles, and the timeline in white and lime.
- On a slow connection, if the art takes more than a second, André walks in place where the world will appear, and the world replaces him when it arrives.
- André's avatar looks like him now, small and simple: brown skin, dark hair to the shoulders, a green tee and hyper-baggy khaki cargo pants. On the banner he sits on a hill on the right with his laptop on his lap, tapping away while its screen glows. Scrolling, he gets up, leaves the laptop on the hill and walks out of his hometown at an easy pace, and the whole walk keeps that pace, the road between cities included.

## [0.1.0] - 2026-12-21

### Added
- Project workflow: spec-driven development with `/spec`, `/break`, `/plan`, `/execute`, `/run`, `/build` and `/release` skills, plus domain, pixel-craft and review skills for Claude Code.
- Spec for v1 (Pixel Horizon), approved after a four-round interview. It covers a chronological walk through every stop, a maximal banner sharing one world with the walk, a contact invitation at the end of the horizon, pair-mode engine phases, and the build order: structure first, then a hands-on design pass, then launch.
- The site's skeleton: English and Portuguese home and quick-view pages (placeholders for now), each in the right language and linking to the other, with self-hosted fonts.
- Career content for every stop, from ETEC to the open horizon, in English and Portuguese, in date order (draft copy).
- Quick view at `/quick` and `/pt/quick`: the 30-second version with the key numbers, resume and contact, and the full timeline. Works without JavaScript, and the email has a copy button.

[Unreleased]: https://github.com/andluca/portfolio-project/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/andluca/portfolio-project/releases/tag/v0.1.0
