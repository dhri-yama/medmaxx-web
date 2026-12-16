# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Indian medical graduates preparing for NEET PG and INI-CET. They study in long sessions and revise in short bursts; the site must serve both laptop and phone (inferred from the brief; the interview round went unanswered).

## Product Purpose

MedMaxx is an exam-prep product that is not yet open: the site collects a waitlist ("Practise PYQs, flashcards and mock tests in one place") and offers free tools in the meantime: daily games, a past-year question analysis, and an Anatomy explorer. The free tools earn trust and repeat visits before launch.

The Anatomy tab lets a student turn a real 3D human body, switch between male and female, peel back systems (skeleton, muscles, vessels, nerves, organs), find any structure, read exam-focused notes on it, and test themselves.

## Positioning

Free, in the browser, and written for the exam: every structure carries the landmarks, relations and clinical points that NEET PG asks, and studying flows straight into a quiz. Commercial atlases (Complete Anatomy, Visible Body, Anatomy Learning 3D) are paid, app-first and not written for this exam.

## Operating Context

Students arrive from the MedMaxx nav or a shared link to one structure. They often study alongside a textbook or PYQ list, look up one structure, then wander to its neighbours.

## Capabilities and Constraints

- 3D data: BodyParts3D (DBCLS, CC BY 4.0, adult male) and the Human Reference Atlas (HuBMAP / NIH, CC BY 4.0) for the Visible Human Female organs and pelvis. Both require visible credit.
- Free open data has gaps (e.g. no carpal bones); notes must state gaps instead of hiding them.
- All structure notes are drafts pending review by a doctor, and the page says so.
- Built in the existing Next.js app with React Three Fiber; must stay light enough for mid-range Android phones.

## Brand Commitments

Name MedMaxx. The site today is dark with a lavender accent and Bricolage Grotesque display type; the user has not said whether the Anatomy tab must match it (open decision).

## Evidence on Hand

No testimonials, usage numbers or reviews exist; none may be invented.

## Product Principles

- Exam truth over spectacle: every screen should help someone answer a question.
- One body, not modes: the student explores one model and drills down, never switches between disconnected views.
- Zero learning curve: the reference app's main complaint is how hard the model is to drive.
- Accessible by default: everything on the model is reachable from the list, the keyboard and a screen reader.

## Accessibility & Inclusion

Keyboard and screen-reader parity with the 3D view; reduced motion respected; text contrast at least 4.5:1; touch targets at least 44px.
