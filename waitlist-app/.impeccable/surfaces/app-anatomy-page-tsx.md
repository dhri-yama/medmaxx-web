---
version: 1
slug: "app-anatomy-page-tsx"
primary_target: "app/anatomy/page.tsx"
related_targets: ["app/components/anatomy"]
---

# Anatomy tab

Scope: the /anatomy route (app/anatomy, app/components/anatomy). Visitor mode: Operate.

Audience and job: NEET PG / INI-CET students look up a structure, see where it sits, read what the exam asks, move to its neighbours, test themselves. Laptop study sessions and phone revision both matter.

Constraints: one body (male or female), all systems as layers; BodyParts3D + Human Reference Atlas (CC BY 4.0, credited); notes are drafts pending clinical review; free data has gaps (no peripheral nerves) and the page says so; keyboard and screen-reader parity with the 3D view.

## Direction contract

THESIS: One structure owns the screen at a time, and studying is a flick to the next structure in the same region and system. It refuses the three-panel atlas (list | viewer | details) every anatomy app ships, where the model is a thumbnail between two walls of chrome.

OWN-WORLD: Void black #000 and ink #0A0A0A grounds; slate #121316 / #1E2026 only where text must sit; white type; 1.75px white outline glyphs; MedMaxx lavender #B9A8F5 only for selection and active state; the textbook system colours (bone, muscle, artery red, vein blue, nerve yellow, organ) only as layer swatches and mesh colour. Structure names in tall condensed capitals (Antonio); UI in Public Sans; letter-spaced capital button labels; a solid white primary button beside outlined secondaries; one soft black bottom scrim is the only gradient. No glass, blur, glow, pills-everywhere or cards in cards.

STORY: The student lands on a structure (search, region, deep link or a tap on the model), reads its name and one line over the model, flicks up or down to the next structure, opens full notes or a quiz from the rail, and can always see where they are (region, system, n of N).

FIRST VIEWPORT: Desktop: thin site nav; left 260px browse rail (Male | Female, search, regions with counts, system toggles with swatches); centre the full-height feed frame with the 3D model full bleed, caption low left (region · system · 7 of 34, name 72px condensed caps, one-line note), the glyph rail low right (Isolate, Layers, Notes, Quiz, Share), position ticks on the right edge, next structure peeking at the bottom edge; right 380px notes column. Phone: the feed fills the screen; Browse and Notes open as sheets from the rail.

FORM: Full-screen vertical feed (fused catalog challenger, locked by the user over the assigned classroom wall chart). Signature interaction: a hard vertical snap between structures by wheel, swipe or arrow keys, the camera flying to the next structure as the caption swaps. seed: ebb74b553404639e

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
