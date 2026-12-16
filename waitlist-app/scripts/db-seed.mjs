// Builds db/medmaxx.db from db/schema.sql and the files in db/seed/, then
// sets a daily schedule for every game.
//
//   npm run db:seed                 start today (IST), 60 days
//   npm run db:seed -- 2027-01-05 90
//
// Seed folders (one per game) hold JSON arrays. Files are read in name order
// and puzzles are scheduled in that order, so the first entry of 00.json is
// day one. Two exceptions: hot-drug/pool.json and hot-bug/pool.json are the
// whole guess list (the daily target is drawn from it without repeats), and
// crossword/clues.json is the clue for each word used in crossword/grids*.json.

import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SEED = join(ROOT, "db/seed");
const DB_PATH = join(ROOT, "db/medmaxx.db");

const DAY_MS = 86_400_000;
const IST_MS = 5.5 * 3_600_000;
const todayIST = () => new Date(Date.now() + IST_MS).toISOString().slice(0, 10);
const addDays = (iso, n) => new Date(Date.parse(iso + "T00:00:00Z") + n * DAY_MS).toISOString().slice(0, 10);

const START = process.argv[2] ?? process.env.SCHEDULE_START ?? "2026-12-16";
const DAYS = Number(process.argv[3] ?? process.env.SCHEDULE_DAYS ?? 60);
if (!/^\d{4}-\d{2}-\d{2}$/.test(START) || !(DAYS > 0)) {
  console.error("Usage: db-seed.mjs [YYYY-MM-DD] [days]");
  process.exit(1);
}

const GAMES = [
  { id: "connections", name: "MedConnections", perDay: 1 },
  { id: "case", name: "Daily Case", perDay: 1 },
  { id: "thisorthat", name: "This or That", perDay: 5 },
  { id: "ballpark", name: "Ballpark", perDay: 3 },
  { id: "hot-drug", name: "Hot Drug", perDay: 1 },
  { id: "hot-bug", name: "Hot Bug", perDay: 1 },
  { id: "crossword", name: "Mini Crossword", perDay: 1 },
];

const readJSON = (p) => JSON.parse(readFileSync(p, "utf8"));
const seedFiles = (game, prefix = "") =>
  readdirSync(join(SEED, game))
    .filter((f) => f.endsWith(".json") && f.startsWith(prefix) && !["pool.json", "clues.json", "diagnoses.json"].includes(f))
    .sort()
    .flatMap((f) => readJSON(join(SEED, game, f)));

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

/** Same deterministic shuffle the site uses (lib/games/store.ts). */
function seededShuffle(items, seed) {
  let a = (seed * 2654435761) >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Load and check every game's content                                  */
/* ------------------------------------------------------------------ */

const errors = [];
const fail = (msg) => errors.push(msg);

function load() {
  const out = {};

  out.connections = seedFiles("connections").map((p, i) => {
    const items = p.groups.flatMap((g) => g.items);
    if (p.groups.length !== 4 || p.groups.some((g) => g.items.length !== 4)) fail(`connections #${i}: needs 4 groups of 4`);
    if (new Set(items.map((x) => x.toLowerCase())).size !== 16) fail(`connections #${i} (${p.subject}): repeated item`);
    if ([...p.groups.map((g) => g.level)].sort().join() !== "0,1,2,3") fail(`connections #${i} (${p.subject}): levels must be 0-3 once each`);
    return { slug: slugify(`${p.subject} ${p.groups.map((g) => g.name).join(" ")}`), subject: p.subject, payload: p };
  });

  const caseList = seedFiles("case");
  const diagnoses = new Set([...readJSON(join(SEED, "case/diagnoses.json")), ...caseList.map((c) => c.answer)]);
  out.case = caseList.map((c) => {
    if (c.clues.length !== 6) fail(`case ${c.id}: needs exactly 6 clues`);
    if (!c.followups.length) fail(`case ${c.id}: needs follow-ups`);
    c.followups.forEach((f, j) => {
      if (f.options.length !== 4 || !(f.answer >= 0 && f.answer < 4)) fail(`case ${c.id}: follow-up ${j} needs 4 options and an answer 0-3`);
    });
    (c.also ?? []).forEach((a) => diagnoses.has(a) || fail(`case ${c.id}: also "${a}" is not in diagnoses`));
    return { slug: c.id, subject: c.subject, payload: c };
  });

  out.thisorthat = seedFiles("thisorthat").map((p, i) => {
    if (p.options.length !== 2 || ![0, 1].includes(p.answer)) fail(`thisorthat #${i}: needs 2 options and answer 0 or 1`);
    if (!p.shared?.length || !p.differentiator || !p.why) fail(`thisorthat #${i} (${p.options.join(" / ")}): missing text`);
    return { slug: slugify(`${p.options.join(" vs ")} ${p.answer}`), subject: p.subject, payload: p };
  });

  out.ballpark = seedFiles("ballpark").map((q, i) => {
    if (!(q.answer > 0) || !q.unit || !q.note) fail(`ballpark #${i}: needs a positive answer, unit and note`);
    return { slug: slugify(q.q), subject: null, payload: q };
  });

  for (const game of ["hot-drug", "hot-bug"]) {
    const pool = readJSON(join(SEED, game, "pool.json"));
    out[game] = pool.map((e) => ({ slug: slugify(e.name), subject: e.l1, payload: e }));
  }

  const clues = readJSON(join(SEED, "crossword/clues.json"));
  out.crossword = seedFiles("crossword", "grids").map((g, i) => {
    const words = [...g.across, ...g.down];
    const [a, b, c] = g.across;
    const [d1, d2] = g.down;
    if (words.some((w) => !/^[A-Z]{5}$/.test(w))) fail(`crossword #${i}: words must be 5 capital letters`);
    if (d1[0] !== a[0] || d1[2] !== b[0] || d1[4] !== c[0]) fail(`crossword #${i}: ${d1} does not cross the across words`);
    if (d2[0] !== a[4] || d2[2] !== b[4] || d2[4] !== c[4]) fail(`crossword #${i}: ${d2} does not cross the across words`);
    if (new Set(words).size !== 5) fail(`crossword #${i}: repeated word`);
    words.forEach((w) => clues[w] || fail(`crossword #${i}: no clue for ${w}`));
    return {
      slug: slugify(words.join(" ")),
      subject: null,
      payload: { across: g.across, down: g.down, clues: Object.fromEntries(words.map((w) => [w, clues[w]])) },
    };
  });

  for (const [game, rows] of Object.entries(out)) {
    const seen = new Set();
    for (const r of rows) {
      if (seen.has(r.slug)) fail(`${game}: duplicate entry ${r.slug}`);
      seen.add(r.slug);
    }
  }
  return { content: out, diagnoses: [...diagnoses].sort((x, y) => x.localeCompare(y)) };
}

const { content, diagnoses } = load();
if (errors.length) {
  console.error(errors.map((e) => "  - " + e).join("\n"));
  console.error(`\n${errors.length} problem(s) in db/seed. Nothing was written.`);
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* Write the database                                                   */
/* ------------------------------------------------------------------ */

if (existsSync(DB_PATH)) rmSync(DB_PATH);
const db = new DatabaseSync(DB_PATH);
db.exec(readFileSync(join(ROOT, "db/schema.sql"), "utf8"));

const insGame = db.prepare("INSERT INTO games (id, name, items_per_day) VALUES (?, ?, ?)");
const insPuzzle = db.prepare("INSERT INTO puzzles (game_id, slug, subject, payload) VALUES (?, ?, ?, ?) RETURNING id");
const insDay = db.prepare("INSERT INTO daily_schedule (play_date, game_id, position, puzzle_id) VALUES (?, ?, ?, ?)");
const insDx = db.prepare("INSERT INTO case_diagnoses (name) VALUES (?)");

const warnings = [];
db.exec("BEGIN");
for (const g of GAMES) {
  insGame.run(g.id, g.name, g.perDay);
  const ids = content[g.id].map((r) => insPuzzle.get(g.id, r.slug, r.subject, JSON.stringify(r.payload)).id);

  // Hot games: pick targets from a fixed shuffle of the pool. Others: file order.
  const order = g.id.startsWith("hot-") ? seededShuffle(ids, g.id === "hot-drug" ? 7 : 31) : ids;
  const needed = DAYS * g.perDay;
  if (order.length < needed) warnings.push(`${g.id}: ${order.length} puzzles for ${needed} slots, so some repeat`);
  for (let d = 0; d < DAYS; d++) {
    for (let p = 0; p < g.perDay; p++) {
      insDay.run(addDays(START, d), g.id, p, order[(d * g.perDay + p) % order.length]);
    }
  }
}
diagnoses.forEach((d) => insDx.run(d));
db.exec("COMMIT");

const counts = db
  .prepare(
    `SELECT g.id, (SELECT count(*) FROM puzzles p WHERE p.game_id = g.id) AS puzzles,
            (SELECT count(DISTINCT play_date) FROM daily_schedule s WHERE s.game_id = g.id) AS days
       FROM games g`,
  )
  .all();
db.close();

console.log(`Wrote db/medmaxx.db: ${START} to ${addDays(START, DAYS - 1)} (${DAYS} days, today IST is ${todayIST()})`);
console.table(counts);
warnings.forEach((w) => console.warn("warning: " + w));
