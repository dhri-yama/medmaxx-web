---
version: 1
slug: "app-analysis-page-tsx"
primary_target: "app/analysis/page.tsx"
related_targets: ["app/components/AnalysisView.tsx"]
---

# Past year analysis tab

Scope: the /analysis route (app/analysis, app/components/AnalysisView.tsx). Visitor mode: Operate.

Audience and job: NEET PG / INI-CET students decide what to study by seeing which subjects and topics each exam leans on, paper by paper; they narrow by paper and frequency, read one subject or topic in detail, see how few topics cover how much, and pin a study list.

Constraints: the data is the shipped exam-analysis.json (NEET PG 2020-2025, INI-CET May 2021 to May 2026); every existing capability stays (exam switch, search, subject filter, asked-in filter, paper toggles, sortable heat table, subject to topic drill-down, all-topics view, pinned list in localStorage, inspector, coverage planner that filters the table); analytics events stay.

## Direction contract

THESIS: One row owns the right-hand reading column at a time, named in the same tall condensed capitals as an Anatomy structure, while the heat table is the stage. It refuses the dashboard of rounded cards, stat tiles and pastel chips the old page was.

OWN-WORLD: inherited unchanged from the Anatomy tab (app-anatomy-page-tsx): void black #000 and ink #0A0A0A grounds, slate #121316 only where text sits, white type, 1.75px outline glyphs, MedMaxx lavender #B9A8F5 only for selection and active state, Antonio condensed capitals for names, Public Sans UI, letter-spaced capital button labels, solid white primary beside outlined secondaries, 2px radii. The heat ramp and paper bars are MedMaxx lavender, dark for small shares and bright for big ones (the user rejected a white ramp); the selected row is marked by its tinted name cell and lavender name; gains and losses use a muted green and the Anatomy error red. No cards, glass, blur, glow, pills or gradients.

STORY: The student lands on the exam they sit, reads one sentence on what carries it, scans the heat table, clicks a subject to open its topics, reads the row in the right column, pins it, and drags coverage to see how many topics reach 50% or 80%.

FIRST VIEWPORT: Desktop >=1280: thin site nav; left 272px rail (NEET PG | INI-CET, search, view list Subjects / All topics / My list with counts, asked-in, papers with checks, subject filter); centre stage with the exam name in condensed caps, the one-sentence summary below it, and the heat table filling the height with a sticky header and sticky name column; right 380px column with the selected row (name, meta, a sentence of facts, paper bars, Pin) above Coverage. 1024-1279: rail plus a scrolling main where the row and coverage sit two-up above the table. Phone: one column, filters folded into a disclosure, table scrolls sideways with the name column pinned.

FORM: Three-column instrument matching the Anatomy shell. Signature interaction: the row name swaps in the right column with the Anatomy caption rise whenever the inspected row changes.

FINISH: unreviewed and undocumented is unfinished; this build ends with the detector, a browser check at desktop and phone, and the page's own verdict
