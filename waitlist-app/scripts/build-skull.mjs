// Builds public/models/skull.bin and skull.json, the dotted skull for the Anatomy tab.
//
// Source: BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0.
//   https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
// Download partof_BP3D_4.0_obj_99.zip and partof_element_parts.txt into one folder, then:
//   node scripts/build-skull.mjs /path/to/that/folder
//
// For each bone listed in lib/anatomy/skull.ts it samples dots evenly over the mesh surface
// and stores each dot's position (int16) and surface normal (int8). Needs the `unzip` command.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2];
if (!src) {
  console.error("Usage: node scripts/build-skull.mjs <folder with the BodyParts3D files>");
  process.exit(1);
}

const TOTAL = 56000; // dots across the whole skull
const MIN_PER_PART = 700; // small bones (lacrimal, nasal) still need enough dots to read

// Part order comes from lib/anatomy/skull.ts so the viewer and the file always agree.
const skullTs = readFileSync(join(root, "lib/anatomy/skull.ts"), "utf8");
const fmaIds = [...skullTs.matchAll(/parts: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/"(FMA\d+)"/g)].map((x) => x[1]));

const elements = new Map();
for (const line of readFileSync(join(src, "partof_element_parts.txt"), "utf8").split("\n").slice(1)) {
  const [concept, , file] = line.trim().split("\t");
  if (!concept) continue;
  if (!elements.has(concept)) elements.set(concept, []);
  elements.get(concept).push(file);
}

const zip = join(src, "partof_BP3D_4.0_obj_99.zip");
const listing = execFileSync("unzip", ["-Z1", zip], { maxBuffer: 1 << 26 }).toString().split("\n");

function readObj(fileId) {
  const entry = listing.find((p) => p.endsWith(`/${fileId}.obj`) || p === `${fileId}.obj`);
  if (!entry) throw new Error(`${fileId}.obj not found in the archive`);
  const text = execFileSync("unzip", ["-p", zip, entry], { maxBuffer: 1 << 28 }).toString();
  const v = [];
  const f = [];
  for (const line of text.split("\n")) {
    if (line.startsWith("v ")) {
      const [, x, y, z] = line.trim().split(/\s+/).map(Number);
      v.push([x, y, z]);
    } else if (line.startsWith("f ")) {
      const idx = line.trim().split(/\s+/).slice(1).map((t) => parseInt(t, 10) - 1);
      for (let i = 1; i + 1 < idx.length; i++) f.push([idx[0], idx[i], idx[i + 1]]);
    }
  }
  return { v, f };
}

// Small seeded random so rebuilding gives the same file.
let seed = 1234567;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);

const parts = fmaIds.map((fma) => {
  const files = elements.get(fma);
  if (!files) throw new Error(`${fma} has no meshes in partof_element_parts.txt`);
  const tris = [];
  let area = 0;
  for (const file of files) {
    const { v, f } = readObj(file);
    for (const [a, b, c] of f) {
      const n = cross(sub(v[b], v[a]), sub(v[c], v[a]));
      const A = len(n) / 2;
      if (A <= 0) continue;
      tris.push({ a: v[a], b: v[b], c: v[c], n: n.map((x) => x / (2 * A)), A });
      area += A;
    }
  }
  console.log(`${fma}: ${files.join(",")} ${tris.length} triangles`);
  return { fma, tris, area };
});

const totalArea = parts.reduce((s, p) => s + p.area, 0);
const dots = [];
const manifest = [];
for (const p of parts) {
  const count = Math.max(MIN_PER_PART, Math.round((TOTAL * p.area) / totalArea));
  // cumulative areas, then pick triangles in proportion to their area
  const cum = new Float64Array(p.tris.length);
  let s = 0;
  p.tris.forEach((t, i) => (cum[i] = s += t.A));
  const start = dots.length;
  for (let k = 0; k < count; k++) {
    const r = rand() * s;
    let lo = 0;
    let hi = cum.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < r) lo = mid + 1;
      else hi = mid;
    }
    const t = p.tris[lo];
    let u = rand();
    let w = rand();
    if (u + w > 1) [u, w] = [1 - u, 1 - w];
    const pos = [0, 1, 2].map((i) => t.a[i] + u * (t.b[i] - t.a[i]) + w * (t.c[i] - t.a[i]));
    dots.push({ pos, n: t.n });
  }
  manifest.push({ fma: p.fma, start, count });
}

// BodyParts3D is in millimetres with Z up. Convert to Y up, face towards +Z,
// patient's right on -X (as when the skull faces you), centred and scaled to fit [-1, 1].
const centroid = (fma) => {
  const m = manifest.find((x) => x.fma === fma);
  const c = [0, 0, 0];
  for (let i = m.start; i < m.start + m.count; i++) for (let j = 0; j < 3; j++) c[j] += dots[i].pos[j] / m.count;
  return c;
};
const nasal = centroid("FMA53647");
const occipital = centroid("FMA52735");
const rightParietal = centroid("FMA52788");
const leftParietal = centroid("FMA52789");
const zSign = nasal[1] > occipital[1] ? 1 : -1; // source Y towards the face becomes +Z
const xSign = rightParietal[0] < leftParietal[0] ? 1 : -1;
const toY = ([x, y, z]) => [x * xSign, z, y * zSign];
for (const d of dots) {
  d.pos = toY(d.pos);
  d.n = toY(d.n);
}

const lo = [Infinity, Infinity, Infinity];
const hi = [-Infinity, -Infinity, -Infinity];
for (const { pos } of dots) {
  for (let j = 0; j < 3; j++) {
    lo[j] = Math.min(lo[j], pos[j]);
    hi[j] = Math.max(hi[j], pos[j]);
  }
}
const center = lo.map((l, j) => (l + hi[j]) / 2);
const half = Math.max(...hi.map((h, j) => h - lo[j])) / 2;

const n = dots.length;
const buf = Buffer.alloc(n * 9);
for (let i = 0; i < n; i++) {
  const { pos, n: nrm } = dots[i];
  for (let j = 0; j < 3; j++) {
    buf.writeInt16LE(Math.round(((pos[j] - center[j]) / half) * 32767), i * 6 + j * 2);
    buf.writeInt8(Math.round(Math.max(-1, Math.min(1, nrm[j])) * 127), n * 6 + i * 3 + j);
  }
}

writeFileSync(join(root, "public/models/skull.bin"), buf);
writeFileSync(
  join(root, "public/models/skull.json"),
  JSON.stringify(
    {
      source: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International",
      count: n,
      // physical size of the skull, so the viewer could show real scale
      halfExtentMm: Math.round(half * 10) / 10,
      parts: manifest,
    },
    null,
    1,
  ) + "\n",
);
console.log(`wrote ${n} dots (${(buf.length / 1024).toFixed(0)} KB)`);
