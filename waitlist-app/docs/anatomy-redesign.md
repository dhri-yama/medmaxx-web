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
- Organ parts: `ORGAN_PARTS` (BodyParts3D) and `FEMALE_PARTS` (HRA) in the build script
  list each organ's parts in study order. Each organ's parts go to their own
  `parts-<organ>.bin`, loaded only when the student opens that organ. Catalog entries of
  parts carry `parent`; organs list `parts`. Organs with parts: heart, lung, liver, brain,
  small and large intestine, uterus, uterine tube, breast.
- Opening an organ (`state.open`): its parts replace it, the rest of the body fades and
  ignores taps, up/down step through the parts, the quiz asks about them, and the link
  carries `?part=` (a part) or `?open=` (the organ). Esc goes part → organ → closed.
- Notes come from:
  - `lib/anatomy/body.ts` and `skull.ts` (hand-picked bones and organs)
  - `lib/anatomy/notes.ts` (muscles, vessels and female organs)
  - `lib/anatomy/part-notes.ts` (the parts of organs)
- All notes are drafts pending clinical review.
- Gaps in the free data:
  - no peripheral nerves
  - no thyroid gland
  - some named muscles are missing (latissimus dorsi, rectus abdominis, masseter, temporalis)
  - the lung is drawn as its bronchial tree and pulmonary vessels, not a solid surface
  - no parts for the kidney, spleen, stomach, pancreas or larynx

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
