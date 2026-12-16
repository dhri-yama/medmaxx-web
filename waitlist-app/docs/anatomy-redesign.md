# Anatomy tab

The `/anatomy` route is a full-screen feed of one 3D body, male or female. One structure
owns the screen at a time. Students step to the next one with the wheel, a swipe on the
caption, or the arrow keys, and the camera flies to it. The design direction is in
`.impeccable/surfaces/app-anatomy-page-tsx.md`.

## Data

- `scripts/build-body.mjs` builds everything from two CC BY 4.0 sources:
  - BodyParts3D 4.0 (DBCLS): the `isa` set, plus the `partof` lists for whole organs.
  - The Human Reference Atlas female organs and pelvis (HuBMAP / NIH).
- It writes one `.bin` per layer to `public/models/body/`: bone, muscle, artery, vein,
  nerve, organ and female. A layer loads only when its system is switched on.
- It also writes `lib/anatomy/catalog.json`: each structure with its system, region, sex
  and meshes.
- Notes come from:
  - `lib/anatomy/body.ts` and `skull.ts` (hand-picked bones and organs)
  - `lib/anatomy/notes.ts` (muscles, vessels and female organs)
- All notes are drafts pending clinical review.
- Gaps in the free data:
  - no peripheral nerves
  - no thyroid gland
  - some named muscles are missing (latissimus dorsi, rectus abdominis, masseter, temporalis)

Rebuild:

```bash
node scripts/build-body.mjs <isa folder> <HRA folder> <partof folder>
```

## Code (`app/components/anatomy/`)

| File | Role |
|---|---|
| `state.tsx` | The store: sex, systems, region, selection, the feed (`feedOf`), quiz state, announcements. |
| `AnatomyView.tsx` | The shell: browse rail, feed frame (caption, glyph rail, position marks, previous/next peeks), notes column, sheets, deep links (`?part=&side=&sex=&region=`), wheel stepping. |
| `AnatomyScene.tsx` | The 3D body: lazy layers, x-ray, camera flights, picking. |
| `Labels.tsx` | Name labels drawn over the canvas. |
| `Browse.tsx` | Male/Female switch, search (names and landmarks), regions, systems, the list of structures in view. |
| `Notes.tsx` | Full notes for the current structure. |
| `Quiz.tsx` | The quiz, drawn from whatever is in view: "Find it" and "Name it". |
| `Shortcuts.tsx` | Keyboard shortcuts and the help sheet (`?`). |
| `Glyph.tsx` | The outline icon set. |
