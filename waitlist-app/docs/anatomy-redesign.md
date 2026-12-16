# Anatomy tab redesign

Goal: a 3D anatomy explorer that is easier to use, better looking and more accessible than
Anatomy Learning – 3D Anatomy (Google Play, 4.7★, 10M+ installs), while staying focused on what
NEET PG / INI-CET students need.

## What the reference app does well, and where it falls short

| They do well | Where they fall short (reviews, FAQ) | What we do |
|---|---|---|
| Rotate and zoom any model | "a massive learning curve to interact with the model" | One obvious toolbar, short gesture hint, keyboard controls, a shortcut sheet |
| Remove structures to reveal what is underneath | Hiding is per item, hard to undo | Hide, Isolate, Show all, X-ray (fade the rest), always one click to undo |
| Systems on/off | Long menus | System chips with colour swatches, counts, and a per-structure eye toggle in a searchable list |
| Labelled points (pins) | Cluttered when many are on | Labels: Off / Selected / All, with leader lines; labels never block the model controls |
| 3D location quizzes | Separate mode, paywalled | Free "Find it" (tap the structure in 3D) and "Name it" (multiple choice, works without the 3D view) |
| Rich models | Needs 4–6 GB RAM, black screens on low-end phones; paid unlocks | Light web models (1–2 MB), loading progress, works on phones; free |
| — | No sign of screen-reader or keyboard support | Everything in the 3D view is also reachable from the list; live announcements; focus management; reduced motion |
| — | No deep links until recently | Every view has a shareable URL (`?model=body&part=heart`) |

Our extra edge: exam-focused notes on every structure (landmarks, foramina, clinical points), a
"where is it in the body" figure, and a direct path from studying a structure to being quizzed on it.

## Layout

Desktop (≥ 1024px): a full-height workspace under the site nav.

```
┌ Navigator (300px) ┬──────────── Viewer ────────────┬ Sheet (380px) ┐
│ Model switch      │ title + hint             tools │ Info card     │
│ Search            │                                │  or Quiz      │
│ System chips      │          3D model              │               │
│ Structure list    │                                │               │
│  (eye toggles)    │ views · zoom · reset   labels  │               │
└───────────────────┴────────────────────────────────┴───────────────┘
```

Tablet and phone (< 1024px): the viewer fills the screen. A top bar holds the model switch and a
search button. A bottom sheet with three heights (peek, half, full) holds three tabs:
Explore (navigator), Info, Quiz. Selecting a structure opens the sheet at half height on Info.

## Interaction

- Tap/click a structure: select it. The camera flies to it, it glows, the rest fades (X-ray on).
- Hover (mouse): a label follows the pointer. Touch: the selected structure's label is pinned.
- Toolbar: Hide, Isolate, Show all, X-ray, Labels (Off/Selected/All), Pull apart (skull), views
  (Front/Side/Back/Base), zoom in/out, Reset.
- Keyboard: `/` search, `Esc` clear selection or close, `H` hide, `I` isolate, `A` show all,
  `X` X-ray, `L` cycle labels, `F` frame selection, `1–4` views, arrows orbit, `+`/`−` zoom,
  `?` shortcut sheet. Shortcuts are ignored while typing in a field.
- Quiz "Find it": a structure name is given; tap it in 3D. Right answers glow green, wrong ones
  shake red and reveal the answer. Score and streak.
- Quiz "Name it": a structure is highlighted; choose its name from four options. Fully keyboard
  and screen-reader friendly.

## Accessibility

- Skip link past the 3D viewer to the structure list.
- The canvas has a label and instructions; the list is the accessible equivalent of the model.
- A single polite live region announces short messages ("Heart selected, chest", "Lung hidden",
  "Correct, 3 in a row"). Long panels are not live regions.
- Selecting from the list moves focus to the info card heading; Esc returns focus to where it was.
- Every control is a real button with a name, `aria-pressed` for toggles, ≥ 44px touch targets,
  visible focus rings, 4.5:1 text contrast.
- Respects `prefers-reduced-motion` (no auto-rotate, instant camera moves).
- Colour is never the only signal: selection also shows a label and the name in the sheet.

## Architecture (who owns what)

Shared contract (written first): `app/components/anatomy/state.tsx` (store, actions, hooks) and
`lib/anatomy/systems.ts` (body systems). Then four parallel tracks, each owning its own files:

1. Scene — `AnatomyScene.tsx`, `Labels.tsx`, `scene.css`: rendering, hide/isolate/x-ray, labels,
   keyboard orbit, reduced motion, loading progress, quiz picks and feedback flashes.
2. Shell — `AnatomyView.tsx`, `InfoCard.tsx`, `Toolbar.tsx`, `Shortcuts.tsx`, `anatomy.css`,
   `app/anatomy/page.tsx`: layout, sheets, toolbar, info card, shortcuts, deep links, live region.
3. Navigator — `Navigator.tsx`, `navigator.css`: model switch, search combobox, system chips,
   structure list with eye toggles.
4. Quiz — `Quiz.tsx`, `quiz.css`, `lib/anatomy/quiz.ts`: both quiz modes.
