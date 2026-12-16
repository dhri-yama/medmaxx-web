# medmaxx-web

MedMaxx waitlist, served with GitHub Pages at https://www.medmaxx.in.

- `waitlist-app/`: the Next.js app (static export). A countdown, a form that writes to the Supabase `waitlist` table, and two hands drawn as dots from a 3D model. `/privacy` is the privacy page.
- `.github/workflows/pages.yml`: builds `waitlist-app` and deploys it to GitHub Pages on every push to `main`.
- `index.html`: the earlier single-file waitlist page. It is no longer what the site serves.
- `CNAME`: custom domain, copied into the build.

Develop locally:

```bash
cd waitlist-app
npm install
npm run dev
```

The launch date is `LAUNCH_AT` in `waitlist-app/lib/config.ts`.

## Games content

Daily puzzles live in a SQLite database, `waitlist-app/db/medmaxx.db`, built from `db/schema.sql` and the JSON files in `db/seed/<game>/`. The tables are `games`, `puzzles` (one row per puzzle, JSON `payload`), `daily_schedule` (which puzzle each game shows on each IST date) and `case_diagnoses`.

```bash
cd waitlist-app
npm run db:seed      # rebuild the DB; schedules 60 days from 2026-12-16 by default
npm run db:export    # write public/games-data/<game>/<date>.json for the site
```

`npm run dev` and `npm run build` run both steps first. Seed files are read in name order, so to change a day, edit or reorder its entry and re-seed. The schema notes what changes when this moves to Supabase.
