// Reads db/medmaxx.db and writes the static files the games fetch:
//
//   public/games-data/manifest.json          scheduled dates for each game
//   public/games-data/<game>/<date>.json     that day's puzzles, in order
//   public/games-data/pools.json             guess lists (drugs, bugs, diagnoses)
//
// The site is a static export, so this runs at build time (see "prebuild").
// When the content moves to Supabase, lib/games/content.ts reads from there
// instead and this script is no longer needed.

import { DatabaseSync } from "node:sqlite";
import { mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DB_PATH = join(ROOT, "db/medmaxx.db");
const OUT = join(ROOT, "public/games-data");

if (!existsSync(DB_PATH)) {
  console.error("db/medmaxx.db not found. Run `npm run db:seed` first.");
  process.exit(1);
}

const db = new DatabaseSync(DB_PATH, { readOnly: true });
rmSync(OUT, { recursive: true, force: true });

const write = (rel, data) => {
  const path = join(OUT, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data));
};

const rows = db
  .prepare(
    `SELECT s.game_id, s.play_date, s.position, p.payload
       FROM daily_schedule s JOIN puzzles p ON p.id = s.puzzle_id
      ORDER BY s.game_id, s.play_date, s.position`,
  )
  .all();

const days = new Map(); // "game|date" -> payloads
for (const r of rows) {
  const key = `${r.game_id}|${r.play_date}`;
  if (!days.has(key)) days.set(key, []);
  days.get(key).push(JSON.parse(r.payload));
}

const manifest = {};
for (const [key, items] of days) {
  const [game, date] = key.split("|");
  (manifest[game] ??= []).push(date);
  write(`${game}/${date}.json`, { game, date, items });
}
write("manifest.json", manifest);

const pool = (game) =>
  db
    .prepare("SELECT payload FROM puzzles WHERE game_id = ? AND status != 'retired' ORDER BY id")
    .all(game)
    .map((r) => JSON.parse(r.payload));
write("pools.json", {
  drugs: pool("hot-drug"),
  bugs: pool("hot-bug"),
  diagnoses: db.prepare("SELECT name FROM case_diagnoses ORDER BY name").all().map((r) => r.name),
});

db.close();
console.log(`Exported ${days.size} game-days to public/games-data/`);
