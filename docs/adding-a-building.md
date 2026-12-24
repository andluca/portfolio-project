# Giving a stop its building

Every stop's building works the same (issue 010, André 2026-12-23). A stop is only its **design** and its **copy**; everything else is shared and tested once. The Next stop is the open horizon (spec §3.3), so 9 of the 10 stops get a building. Personal projects don't: they live in the neighborhood (docs/adding-a-project.md).

## 1. The design: `src/scene/stops/<id>.ts`

```ts
import { defineBuilding } from "./building";

export const unicamp = defineBuilding({
  // Everything around the door. `x` is the stop (the door's middle), `base` the ground line.
  facade(pen, x, base, isLit) {
    pen(x - 30, base - 40, 60, 40, "paper"); // pen(x, y, width, height, palette color)
  },
  // The door, in a few words: the shared code draws it on the stop and opens it for the transition.
  door: { width: 10, height: 12, frame: "roadDark", opens: "slide", leaf: "towerWindow", shine: "skyLow", mullion: "roadDark" },
  // Optional: what stands in front of the door (palms, lamps).
  front(pen, x, base, isLit) {},
  // Optional: its foundations in the soil, from the ground line down to row 31 (the timeline dots).
  below(pen, x, ground, isLit) {},
  // The room inside: its shell, the furniture of its type, André's place, and its own things.
  interior: {
    room: { width: 200, height: 84, wall: "paper", dado: "wallBlue", floor: "lightGray", floorSpeck: "concreteShade" },
    kind: "lab", // a room type: lab, classroom, auditorium, workshop (add one in scene/interior.ts once, for every building)
    furniture: [62, 86, 110],
    andreAt: 36, // clear of the middle, where the sheet's handle sits on phones
    dress(pen, { stand }) {},
  },
});
```

Then add it to `STOP_BUILDINGS` in `src/scene/stops/index.ts`.

- Draw in art pixels with palette colors only (pixel-craft). `isLit` is true once the walker has reached the stop: light whatever should glow.
- A door opens by sliding (two leaves part; glass gets a `shine`) or swinging (one leaf narrows; it can have a `window` that lights and a `knob`). `raise` lifts its sill off the ground.
- No door? `door: { passage: 20 }` with an open passage that wide drawn in the facade: nothing opens, he walks in and out of sight behind its right side (Unicamp).
- A street running away from us? `door: "street"`, drawn in the facade: he walks up it, smaller with each step (the projects' neighborhood).
- A bench to rest on? `hasBench: true`, its board five rows up, on the stop: resting there, he sits facing us (the last stop).
- Click reach is measured from the drawing; there's nothing to set. Leave open ground to the neighbours; at a city's first stop the road leaves extra room on the left. A phone shows about 86 columns left of the stop and 170 right.
- About 60 rows is as tall as a building goes under a long card on a short, zoomed window.
- With foundations, keep the fossils out of them (`scene/fossils.ts`).
- Tall palms: `imperialPalm` in `scene/places/kit.ts`. A real sign may carry the stop's name (spec §3.6), nothing else.
- Preview it in the real scene before coding it in (the design is decided with André).

## 2. The copy: `src/content/stops.ts`

The stop's `summary` (its card) and `inside`: up to four `highlights` (a value and what it's for) and the `story`, one entry per paragraph, every field in EN and PT. If the stop has a public site, `site` is its address: the page links to it. A new organization or project name goes on the allowlist only when André says so (portfolio-domain skill). The card's heading is the stop's `org`.

## 3. Already done for every stop

- On the walk: the building on its stop, lit once reached, clickable as far as it's drawn.
- The card: "Go inside" in place of "more"; Enter, ↑ and E go in.
- The page, `/stops/<id>` and `/pt/stops/<id>`: static, with its title and description; the room on top, André walking in it (←/→, out on the left); the text on a sheet over it; the highlights and story; back to the walk and on to the next stop with a page.
- The transition both ways (door, shadow, pixel blocks), the browser's Back, a page the router shows again, phones and reduced motion.

## 4. No tests for a building

A new building brings art and copy, and no tests (André, 2026-12-24). The shared mechanism is tested once, with one building standing for all (`scene/stops/building.test.ts`, `tests/e2e/inside.spec.ts`). How a building looks is checked by eye: look at it on the walk, inside, and on a phone, at André's window (1240×583 at 150%). Don't run the browser suite for it. A change to the mechanism itself gets a test there, once.
