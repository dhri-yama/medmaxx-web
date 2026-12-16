---
name: MedMaxx Anatomy
description: A full-screen vertical feed through one 3D body, one structure at a time, written for NEET PG.
colors:
  lavender: "#b9a8f5"
  void: "#000000"
  ink: "#0a0a0a"
  slate: "#121316"
  slate-raised: "#1e2026"
  text: "#ffffff"
  text-soft: "rgba(255, 255, 255, 0.84)"
  text-muted: "rgba(255, 255, 255, 0.66)"
  line: "rgba(255, 255, 255, 0.24)"
  hairline: "rgba(255, 255, 255, 0.1)"
  answer-right: "#7fd8a3"
  answer-wrong: "#ff8a80"
  system-bone: "#e6dcc6"
  system-muscle: "#b4554a"
  system-artery: "#d7363c"
  system-vein: "#3f78de"
  system-nerve: "#f2c230"
  system-organ: "#c98b6b"
typography:
  display:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "clamp(44px, 5.4vw, 80px)"
    fontWeight: 700
    lineHeight: 0.94
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.01em"
  title:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "normal"
  item:
    fontFamily: "Antonio, Arial Narrow, sans-serif"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.01em"
  body-lead:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.08em"
  label-sm:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.08em"
rounded:
  swatch: "1px"
  sm: "2px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.void}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.void}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  rail-glyph:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "8px 0"
    width: "64px"
  rail-glyph-active:
    textColor: "{colors.lavender}"
  segmented-on:
    backgroundColor: "{colors.text}"
    textColor: "{colors.void}"
    typography: "{typography.label}"
  search-field:
    backgroundColor: "{colors.slate}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0 10px 0 12px"
    height: "40px"
  browse-row:
    backgroundColor: "transparent"
    textColor: "{colors.text-soft}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "36px"
  browse-row-active:
    backgroundColor: "rgba(185, 168, 245, 0.14)"
    textColor: "{colors.text}"
  label-plate:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    padding: "3px 7px"
  label-pinned:
    backgroundColor: "{colors.lavender}"
    textColor: "{colors.void}"
    rounded: "{rounded.sm}"
    padding: "3px 7px"
  quiz-option:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.item}"
    padding: "10px 4px"
    height: "52px"
---

# Design System: MedMaxx Anatomy

## Overview

**Creative North Star: "The Lit Specimen"**

A single anatomical structure under one light in a black room, its name in tall condensed capitals underneath, and the next specimen one flick away. The 3D body is full bleed, so the model is the page and the controls sit on top of it rather than walling it in. Chrome is white type and thin outline glyphs on black. Colour comes from the anatomy, not the interface: textbook system colours on the meshes and their swatches. The one interface colour is MedMaxx lavender, and it only means "this one, now".

Density is that of a study tool. The browse rail and notes column are compact lists and definition rows on ink, separated by hairlines rather than boxes. The feed itself stays sparse: a caption low left, a glyph rail low right, position ticks on the right edge, and the neighbouring structures named at the top and bottom edges.

Scope: this file records the Anatomy tab world (`/anatomy`, `app/anatomy`, `app/components/anatomy`), whose tokens live on `.ax-page` in `app/anatomy/anatomy.css`. The site's marketing shell (top nav, home, games) predates this world and is not described here.

**Key Characteristics:**
- Void black ground; tonal layering from void to ink to slate, never cards.
- Structure names set in Antonio capitals; all interface text in Public Sans.
- Letter-spaced capital labels on every button and section heading.
- Lavender only marks selection, active state, focus and the pinned label.
- Square-shouldered 2px corners everywhere.
- One soft gradient: the black scrim under the caption.

## Colors

A black-and-white instrument with one lavender signal, and anatomy supplying every other colour.

### Primary
- **Signal Lavender** (lavender): the only interface accent. Used for the focus ring, the pinned model label and its leader, the active position tick, pressed rail glyphs, system check marks, the count on the selected region, clinical list markers, text selection, the search field's focus border, the loading bar, and the camera highlight on the picked mesh. It appears at 14 to 16% alpha as the fill of the selected browse row or search hit.

### Tertiary
- **Answer Green** (answer-right) and **Answer Coral** (answer-wrong): quiz feedback only, on the option row's top and bottom rules, its text, the result box border and the mesh tint. Coral also marks layer load errors.
- **System swatches** (system-bone, system-muscle, system-artery, system-vein, system-nerve, system-organ): the textbook layer colours. They appear as 12px swatches beside the system toggles (8px in compact lists) and as mesh colour in the 3D scene. They never colour type, buttons or surfaces.

### Neutral
- **Void** (void): the feed ground and the page.
- **Ink** (ink): the browse rail, notes column, sheets, and the plate behind model labels.
- **Slate** (slate): only where text sits on a field: the search input, the shortcuts dialog, quiz hint and result boxes, hover on quiz rows.
- **Raised Slate** (slate-raised): the search results popover and quiz option hover.
- **White** (text): names, primary button fill, active segmented option.
- **Soft White** (text-soft): running copy, the caption's one-line note, browse rows at rest.
- **Muted White** (text-muted): metadata, section labels, counts, credit. Measured 8.9:1 on void and 7.6:1 on slate.
- **Line** (line): ghost button borders, segmented-control frame, sheet edges, kbd keys.
- **Hairline** (hairline): dividers between rails, notes sections, list rows.

### Named Rules
**The One Signal Rule.** Lavender means selected, active or focused, and nothing else. It is never a decorative fill, a heading colour or a background.

**The Anatomy Owns Colour Rule.** System colours live on meshes and swatches only. The interface around them is white, grey and black.

## Typography

**Display Font:** Antonio (with Arial Narrow, sans-serif), loaded at 600 and 700
**Body Font:** Public Sans (with system-ui, sans-serif), loaded at 400 to 700

**Character:** A tall condensed specimen label set against a plain, open public-sector sans. Antonio only ever names a thing (a structure, a quiz mode, a score); Public Sans does all the explaining and operating.

### Hierarchy
- **Display** (700, clamp(44px, 5.4vw, 80px), 0.94, uppercase, balanced): the structure name in the feed caption. Drops to 44px at 600px and below.
- **Headline** (700, 36px, 1, uppercase): the structure name heading the notes column. Quiz title sits beside it at 40px / 600.
- **Title** (600, 28px, 1.05, uppercase): quiz prompts and the shortcuts dialog heading. The quiz "name it" target goes up to 44px.
- **Item** (600, 20px, 1.1, uppercase): quiz answer options; 24px for quiz mode names, 18px for missed-review rows, 16px with 0.04em tracking for the next/previous peek names, 14px on the pinned model label.
- **Body Lead** (400, 16px, 1.5): the caption's one-line note, max 58ch; 15px for the notes lead and on phones.
- **Body** (400, 14px, 1.5): notes copy, browse rows (13px for structure items), search input.
- **Label** (600, 12px, 0.08em, uppercase): buttons, the caption metadata line (region, system, n of N, with tabular numerals), sheet titles, segmented options.
- **Label Small** (600, 11px, 0.08em, uppercase): section headings in the browse rail and notes, notes row terms (0.06em), rail glyph captions at 10px, peek direction words.

### Named Rules
**The Names Are Specimens Rule.** Antonio capitals are reserved for the name of a structure or a quiz object. Instructions, metadata and button labels are never set in Antonio.

**The Tabular Count Rule.** Every count and position (263, 4 of 33, scores) uses tabular numerals so the column does not shimmer as the feed steps.

## Layout

A three-column app shell under a fixed 57px site nav, filling the dynamic viewport with no page scroll.

- **1280px and up:** browse rail (272px) | feed (fluid) | notes column (380px). With nothing picked the notes column collapses to 0 and the feed takes its room, animated over 360ms.
- **1024 to 1279px:** browse rail | feed. Notes and quiz open as a 400px side sheet over the feed's right edge.
- **Below 1024px:** the feed fills the screen. Browse, notes and quiz open as bottom sheets (max 78% height) from the glyph rail, padded for the safe area.

Inside the feed: caption bottom-left at 32px inset and 72px up (20px / 60px on phones), capped at 640px wide; glyph rail bottom-right at 20px (4px on phones); position ticks centred on the right edge (hidden at 600px and below); previous and next peeks as 44px bars on the top and bottom edges. Rails pad 20px; the notes column pads 24px. The spacing rhythm is 4/8/12/16/20/24/32, with 24px between browse groups and 20px between notes sections.

Hit targets are 40px on fine pointers and 44px on coarse pointers (one custom property switches them); browse rows grow from 32 to 36px to 44px on touch.

## Elevation & Depth

Flat by tone. Depth comes from the step from void (feed) to ink (rails, sheets) to slate (fields), with hairlines between columns. Shadows exist only on things that float over the model, and only as dark falloff, never as coloured light.

### Shadow Vocabulary
- **Sheet** (`box-shadow: 0 -12px 32px rgba(0, 0, 0, 0.6)`; side sheets `-12px 0 32px`): bottom and side sheets over the feed.
- **Popover** (`box-shadow: 0 12px 28px rgba(0, 0, 0, 0.6)`): the search results list.
- **Over-model legibility** (`text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8)`; glyph `drop-shadow(0 1px 3px rgba(0, 0, 0, 0.7))`; label dot `0 1px 3px rgba(0, 0, 0, 0.6)`): white type, glyphs and label dots that sit directly on the lit body.
- **Caption scrim** (`linear-gradient(to top, rgba(0,0,0,0.94) 18%, rgba(0,0,0,0.6) 52%, transparent)` over the bottom 46% of the feed): the one gradient.

### Named Rules
**The One Scrim Rule.** The only soft gradient is the black scrim behind the caption. Progress and loading bars are hard-stop fills, not gradients.

**The Dark Light Rule.** Shadows are black and serve legibility or floating. No backdrop blur, no glass, no coloured glow.

## Shapes

Square-shouldered. Every button, field, row, popover, dialog, label plate and badge is 2px radius; system swatches are 1px. The only circles are the 6px label anchor dots and the glyphs' own drawn circles. Borders are 1px: line weight for interactive edges, hairline for dividers. Quiz options and missed-review rows are full-width rows on hairlines, not boxes. Position ticks are 2px-wide bars, 10px at rest and 24px when current.

Icons are one outline family: 24px grid, 1.75px stroke, round caps and joins, `currentColor`, shared from `Glyph.tsx` (quiz reuses the same spec at 14px and 24px).

## Components

### Buttons
Letter-spaced capitals in a squared frame; confident and plain.
- **Shape:** squared (2px), 40px tall (44px on touch, 44px always in the quiz), 16px side padding (18px in the quiz), caption buttons at least 120px wide.
- **Primary:** solid white with black label. Hover turns the fill lavender.
- **Ghost:** transparent with a 1px line border and white label; hover brightens the border to white. Over the model (caption) the ghost carries a 40% black fill.
- **Quiet (quiz):** borderless muted label (Skip, End round) that turns white on hover.
- **Focus:** 2px lavender outline at 2px offset, everywhere on the page.
- **Pairing:** one white primary beside outlined secondaries (Quiz me | Isolate in the caption; Hide | Isolate | Quiz me in notes).

### Glyph Rail
The signature control on the feed: a vertical stack of 64px outline glyphs with 10px capital captions (Browse on phones, Isolate, X-ray, Layers, Notes, Quiz, Share). White at rest with dark legibility shadows, a faint 6% white wash on hover, lavender when pressed, muted when switched on but with nothing to act on yet.

### Feed Caption and Peeks
Display name, then the label-style metadata line (region, system, side, "n of N" with the count in white), then the one-line note, then the button pair. The name swaps over 520ms from the direction of travel (rise from below on next, fall from above on previous) with a clip reveal. Peeks name the neighbouring structure in Antonio beside a muted capital "Previous" or "Next" and an arrow glyph; the bottom peek sits on void behind a hairline.

### Browse Rail
- **Male | Female:** a two-cell segmented control framed in line; the checked cell is solid white with black label.
- **Search:** slate field with hairline border, magnifier glyph, a "/" key hint, lavender border on focus; results in a raised-slate popover, the active hit tinted lavender at 16%.
- **Region and system rows:** full-width 36px rows, name left and tabular count right. Hover lifts to white on a 5% wash; the selected region takes the 14% lavender tint with a lavender count. System rows carry a swatch and a lavender check when on; off rows mute their text and drop the swatch to 35%.
- **Credit:** sticky at the rail foot on ink above a hairline: shortcuts link, data credits, gaps and the draft-notes disclosure.

### Notes Column
Headline name, metadata line, a muted "draft notes, pending clinical review" line, lead paragraph, then sections divided by hairlines under Label Small headings. Origin, insertion, nerve supply and action sit in a 96px-term definition grid. Clinical points use lavender list markers. Actions are a three-column ghost/ghost/primary grid with X-ray spanning the full width.

### Model Labels
Plain type on a 2px ink plate with a 16% white border, anchored by an 18px leader to a 6px white dot. The pinned structure's label becomes a lavender plate with black Antonio capitals and a lavender leader and dot.

### Quiz Panel
Title, progress line (n of N, score, streak with a stroked glyph) over a 2px white progress bar on hairline, then options as numbered full-width rows on hairlines (keys 1 to 4). Right and wrong answers recolour the row's text and rules green or coral; the others mute. The result is a slate box with a green or coral border. The end screen shows a 72px Antonio score, a three-up hairline summary, and a lavender outline badge for a new best.

### Sheets and Dialog
Sheets are ink, edged with a line border on the open side, with a 12px capital muted title bar over a hairline; they slide 24px in over 360ms. The keyboard shortcuts dialog is slate, 520px max, with outlined kbd keys over a 70% black backdrop.

## Do's and Don'ts

### Do:
- **Do** keep the feed ground void (#000) and put text-bearing surfaces on ink or slate, never on a mid grey.
- **Do** spend lavender only on selection, active state, focus and the pinned label (The One Signal Rule).
- **Do** set structure names in Antonio capitals and everything else in Public Sans.
- **Do** label buttons and section headings in 11 to 12px, 600 weight, 0.08em capitals.
- **Do** pair one solid white primary with outlined ghost secondaries.
- **Do** draw new icons in the shared outline family: 24px grid, 1.75px stroke, round caps, currentColor.
- **Do** separate list content with 1px hairlines and full-width rows instead of boxes.
- **Do** give white type over the model a dark legibility shadow or the caption scrim.
- **Do** keep hit targets at 40px for fine pointers and 44px for touch, and honour reduced motion by dropping the caption swap, sheet slide, loading stripe and tick transitions.

### Don't:
- **Don't** colour type, buttons or surfaces with the system swatches; they belong to meshes and swatches.
- **Don't** add a second soft gradient, backdrop blur, glass or coloured glow.
- **Don't** round past 2px or turn labels, chips or buttons into pills.
- **Don't** nest bordered boxes inside panels; the quiz result box is the only bordered container inside a column.
- **Don't** set metadata, instructions or button labels in Antonio.
