# Adding a project to the neighborhood

One entry in `src/content/projects.ts`. The map (spec §3.8) builds itself from that list, in its order, four to a street: the project takes the lot that was waiting, a new lot opens for the next one, and a new street when this one is full. The walk outside doesn't change.

```ts
{
  id: "my-project",
  name: "My Project",
  start: "2026-12",
  building: "studio", // optional: a house in its own color if left out
  summary: { en: "One or two sentences: what it is, and your part in it.", pt: "Uma ou duas frases: o que é, e a sua parte." },
  tags: ["TypeScript"],
  links: [
    { kind: "site", href: "https://my-project.com" }, // named by its address
    { kind: "code", href: "https://github.com/andluca/my-project" },
  ],
},
```

- **Its name goes on the allowlist first**, in `src/content/allowlist.ts` and the portfolio-domain skill. Only André adds one.
- **Links:** `site`, `code`, `server`, `client`, `npm`; at least one, all public. The first is the button Enter follows. Another kind is a line in `PROJECT_LINKS` (schema) and its name in `ui.ts`.
- **Buildings:** `house`, `shop`, `warehouse`, `observatory`, `studio`, `venue`, `petHouse`, `cinema`, `lab`. Two projects can share one. A new one is a drawing in `src/scene/neighborhood/buildings.ts` and its name in `PROJECT_BUILDINGS`; they all fill the same 48×42 footprint with the door in the middle.
- **No tests** for a project or a building: the map, the walking and the page are tested once.
