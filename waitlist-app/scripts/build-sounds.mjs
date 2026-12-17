// Cuts real heart and lung recordings into short seamless loops for the simulators.
//
//   node scripts/build-sounds.mjs <circor-dir> <sprsound-classification-dir>
//
// Heart: CirCor DigiScope Phonocardiogram Dataset 1.0.3 (PhysioNet, ODC-By 1.0). One patient per
// lesion, recorded at all four posts. Each loop runs from one S1 to a later S1 (from the dataset's
// own segmentation), so it repeats without a seam. One gain per patient keeps the real loudness
// differences between posts.
// Lungs: SPRSound (SJTU, CC BY 4.0). One recording per sound, cut between labelled events.
//
// Each file carries PAD seconds of real audio before and after the loop, so the player can loop
// cleanly whatever priming the MP3 decoder leaves. Writes public/sounds/** and
// lib/sounds/clips.json. Needs ffmpeg.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [circor, spr] = process.argv.slice(2);
if (!circor || !spr) throw new Error("usage: build-sounds.mjs <circor-dir> <sprsound-classification-dir>");
const OUT = "public/sounds";
const PAD = 0.25;
const TARGET = 5; // seconds of loop to aim for

const HEART = {
  normal: "84883",
  as: "68456",
  mr: "68487",
  vsd: "85261",
  asd: "40840",
  ar: "50277",
};
const POSTS = { aortic: "AV", pulmonary: "PV", tricuspid: "TV", mitral: "MV" };

// Lung picks: [file stem, label type]
const LUNG = {
  normal: ["", "Normal"],
  fine: ["", "Fine Crackle"],
  coarse: ["", "Coarse Crackle"],
  wheeze: ["", "Wheeze"],
  rhonchi: ["", "Rhonchi"],
  stridor: ["", "Stridor"],
};
Object.assign(LUNG, JSON.parse(process.env.LUNG_PICKS || "{}"));

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-v", "error", ...args], { stdio: ["ignore", "pipe", "pipe"] });
const volDb = (file, ss, t) => {
  const out = execFileSync("sh", ["-c", `ffmpeg -hide_banner -ss ${ss} -t ${t} -i "${file}" -af highpass=f=25,volumedetect -f null - 2>&1`]).toString();
  return { mean: Number(/mean_volume: (-?[\d.]+)/.exec(out)[1]), max: Number(/max_volume: (-?[\d.]+)/.exec(out)[1]) };
};

/** Pick a loop from S1 onset to a later S1 onset, inside fully segmented audio. */
function heartLoop(tsv) {
  const seg = fs.readFileSync(tsv, "utf8").trim().split("\n").map((l) => l.split("\t").map(Number));
  const s1 = [];
  for (let i = 0; i < seg.length; i++) if (seg[i][2] === 1) s1.push(i);
  let best = null;
  for (let a = 0; a < s1.length; a++) {
    for (let b = a + 1; b < s1.length; b++) {
      const from = seg[s1[a]][0];
      const to = seg[s1[b]][0];
      if (to - from > TARGET + 1.5) break;
      if (from < PAD + 0.2) continue;
      const clean = seg.slice(s1[a], s1[b]).every((r) => r[2] !== 0);
      if (!clean) break;
      const score = Math.abs(to - from - TARGET);
      if (!best || score < best.score) best = { from, to, score, beats: b - a };
    }
  }
  return best;
}

/** Pick a loop between two labelled event starts. */
function lungLoop(json, type) {
  const ev = JSON.parse(fs.readFileSync(json, "utf8")).event_annotation.map((e) => ({ s: +e.start / 1000, e: +e.end / 1000, t: e.type }));
  const starts = ev.filter((e) => e.t === type).map((e) => e.s);
  let best = null;
  for (let a = 0; a < starts.length; a++) {
    for (let b = a + 2; b < starts.length; b++) {
      const from = starts[a] - 0.15;
      const to = starts[b] - 0.15;
      if (from < PAD) continue;
      if (to - from > TARGET + 3) break;
      const score = Math.abs(to - from - (TARGET + 1));
      if (!best || score < best.score) best = { from, to, score, events: b - a };
    }
  }
  return best;
}

function encode(src, from, to, gainDb, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const ss = from - PAD;
  const t = to - from + 2 * PAD;
  ff(["-y", "-ss", ss.toFixed(4), "-t", t.toFixed(4), "-i", src, "-af", `highpass=f=25,volume=${gainDb.toFixed(2)}dB,alimiter=limit=0.95`, "-ac", "1", "-ar", "11025", "-c:a", "libmp3lame", "-b:a", "32k", dest]);
  return { file: "/" + path.relative("public", dest), loop: +(to - from).toFixed(4), pad: PAD, bytes: fs.statSync(dest).size };
}

const clips = { heart: {}, lung: {} };
const dir = path.join(circor, "training_data");

for (const [lesion, pid] of Object.entries(HEART)) {
  const picks = {};
  for (const [post, code] of Object.entries(POSTS)) {
    const wav = path.join(dir, `${pid}_${code}.wav`);
    const loop = heartLoop(path.join(dir, `${pid}_${code}.tsv`));
    if (!loop) throw new Error(`no clean loop for ${lesion} at ${post}`);
    picks[post] = { wav, loop, vol: volDb(wav, loop.from, loop.to - loop.from) };
  }
  // One gain per patient: the loudest post's mean goes to -20 dB.
  const loud = Math.max(...Object.values(picks).map((p) => p.vol.mean));
  clips.heart[lesion] = { patient: pid, posts: {} };
  for (const [post, p] of Object.entries(picks)) {
    const out = encode(p.wav, p.loop.from, p.loop.to, -20 - loud, path.join(OUT, "heart", `${lesion}-${post}.mp3`));
    clips.heart[lesion].posts[post] = { ...out, beats: p.loop.beats };
  }
}

for (const [kind, [stem, type]] of Object.entries(LUNG)) {
  if (!stem) throw new Error(`no lung pick for ${kind}`);
  const loop = lungLoop(stem + ".json", type);
  if (!loop) throw new Error(`no loop for ${kind}`);
  const wav = stem.replace("_json", "_wav") + ".wav";
  const v = volDb(wav, loop.from, loop.to - loop.from);
  clips.lung[kind] = { source: path.basename(stem), ...encode(wav, loop.from, loop.to, -20 - v.mean, path.join(OUT, "lungs", `${kind}.mp3`)) };
}

fs.mkdirSync("lib/sounds", { recursive: true });
fs.writeFileSync("lib/sounds/clips.json", JSON.stringify(clips, null, 1) + "\n");
const all = [...Object.values(clips.heart).flatMap((h) => Object.values(h.posts)), ...Object.values(clips.lung)];
console.log(`${all.length} clips, ${(all.reduce((s, c) => s + c.bytes, 0) / 1024).toFixed(0)} KB`);
for (const c of all) console.log(c.file, c.loop + "s", (c.bytes / 1024).toFixed(1) + " KB");
