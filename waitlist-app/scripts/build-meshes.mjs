// Builds the solid 3D models for the Anatomy tab:
//   public/models/skull.bin + skull.json   (every skull bone, from lib/anatomy/skull.ts)
//   public/models/body.bin  + body.json    (bones and organs, from lib/anatomy/body.ts)
//
// Source: BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0.
//   https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
// Download partof_BP3D_4.0_obj_99.zip and partof_element_parts.txt into one folder, then:
//   node scripts/build-meshes.mjs /path/to/that/folder
//
// Each structure's meshes are welded, simplified with meshoptimizer to fit a triangle
// budget, and stored as int16 positions plus uint16/uint32 indices. Normals are
// recomputed in the browser. Needs the `unzip` command.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "meshoptimizer";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2];
if (!src) {
  console.error("Usage: node scripts/build-meshes.mjs <folder with the BodyParts3D files>");
  process.exit(1);
}

const MODELS = [
  {
    name: "skull",
    data: "lib/anatomy/skull.ts",
    triangles: 140000, // the detailed study model
    minPerPart: 1500,
    front: ["FMA53647", "FMA52735"], // nasal bone is in front of the occipital
    right: ["FMA52788", "FMA52789"], // right and left parietal
  },
  {
    name: "body",
    data: "lib/anatomy/body.ts",
    triangles: 240000,
    minPerPart: 600,
    front: ["FMA7485", "FMA9140"], // sternum is in front of the thoracic spine
    right: ["FMA24474", "FMA24475"], // right and left femur
    outline: true,
  },
];

await MeshoptSimplifier.ready;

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
      v.push(x, y, z);
    } else if (line.startsWith("f ")) {
      const idx = line.trim().split(/\s+/).slice(1).map((t) => parseInt(t, 10) - 1);
      for (let i = 1; i + 1 < idx.length; i++) f.push(idx[0], idx[i], idx[i + 1]);
    }
  }
  return { v, f };
}

/** Merge several OBJ meshes into one, joining vertices that share a position. */
function weld(files) {
  const key = new Map();
  const pos = [];
  const idx = [];
  for (const file of files) {
    const { v, f } = readObj(file);
    const map = new Int32Array(v.length / 3);
    for (let i = 0; i < map.length; i++) {
      const k = `${v[i * 3].toFixed(3)},${v[i * 3 + 1].toFixed(3)},${v[i * 3 + 2].toFixed(3)}`;
      let at = key.get(k);
      if (at === undefined) {
        at = pos.length / 3;
        key.set(k, at);
        pos.push(v[i * 3], v[i * 3 + 1], v[i * 3 + 2]);
      }
      map[i] = at;
    }
    for (let t = 0; t < f.length; t += 3) {
      const a = map[f[t]];
      const b = map[f[t + 1]];
      const c = map[f[t + 2]];
      if (a !== b && b !== c && a !== c) idx.push(a, b, c);
    }
  }
  return { pos: new Float32Array(pos), idx: new Uint32Array(idx) };
}

function simplify(mesh, targetTris) {
  if (mesh.idx.length / 3 <= targetTris) return mesh;
  const [out] = MeshoptSimplifier.simplify(mesh.idx, mesh.pos, 3, targetTris * 3, 0.05, []);
  // keep only the vertices still used
  const remap = new Int32Array(mesh.pos.length / 3).fill(-1);
  const pos = [];
  const idx = new Uint32Array(out.length);
  for (let i = 0; i < out.length; i++) {
    let r = remap[out[i]];
    if (r < 0) {
      r = remap[out[i]] = pos.length / 3;
      pos.push(mesh.pos[out[i] * 3], mesh.pos[out[i] * 3 + 1], mesh.pos[out[i] * 3 + 2]);
    }
    idx[i] = r;
  }
  return { pos: new Float32Array(pos), idx };
}

const centroid = (m) => {
  const c = [0, 0, 0];
  const n = m.pos.length / 3;
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) c[j] += m.pos[i * 3 + j] / n;
  return c;
};

for (const model of MODELS) {
  console.log(`\n== ${model.name}`);
  const ts = readFileSync(join(root, model.data), "utf8");
  const fmaIds = [...ts.matchAll(/parts: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/"(FMA\d+)"/g)].map((x) => x[1]));

  // A mesh shared by two parts goes to the more specific one (fewer meshes),
  // e.g. the eyeballs belong to "eyeball", not to "skull".
  const owner = new Map();
  [...fmaIds]
    .sort((a, b) => (elements.get(a)?.length ?? 0) - (elements.get(b)?.length ?? 0))
    .forEach((fma) => (elements.get(fma) ?? []).forEach((f) => owner.has(f) || owner.set(f, fma)));
  const raw = fmaIds.map((fma) => {
    const files = (elements.get(fma) ?? []).filter((f) => owner.get(f) === fma);
    if (!files.length) throw new Error(`${fma} has no meshes of its own`);
    const mesh = weld(files);
    console.log(`${fma}: ${files.length} meshes, ${mesh.idx.length / 3} triangles`);
    return { fma, mesh };
  });

  // Share the triangle budget in proportion to each part's original detail.
  const total = raw.reduce((s, p) => s + p.mesh.idx.length / 3, 0);
  const scale = Math.min(1, model.triangles / total);
  const parts = raw.map((p) => {
    const tris = p.mesh.idx.length / 3;
    return { fma: p.fma, mesh: simplify(p.mesh, Math.max(model.minPerPart, Math.round(tris * scale))) };
  });

  // BodyParts3D is in millimetres with Z up. Turn it to Y up, facing +Z,
  // with the patient's right on -X, centred and scaled to fit [-1, 1].
  const get = (fma) => parts.find((p) => p.fma === fma).mesh;
  const front = centroid(get(model.front[0]));
  const back = centroid(get(model.front[1]));
  const right = centroid(get(model.right[0]));
  const left = centroid(get(model.right[1]));
  const zSign = front[1] > back[1] ? 1 : -1;
  const xSign = right[0] < left[0] ? 1 : -1;
  // (x, y, z) -> (x*xSign, z, y*zSign) flips handedness when xSign*zSign < 0,
  // so flip triangle winding to keep outward faces.
  const flip = xSign * zSign < 0;
  for (const { mesh } of parts) {
    for (let i = 0; i < mesh.pos.length; i += 3) {
      const [x, y, z] = [mesh.pos[i], mesh.pos[i + 1], mesh.pos[i + 2]];
      mesh.pos[i] = x * xSign;
      mesh.pos[i + 1] = z;
      mesh.pos[i + 2] = y * zSign;
    }
    if (flip) for (let i = 0; i < mesh.idx.length; i += 3) [mesh.idx[i + 1], mesh.idx[i + 2]] = [mesh.idx[i + 2], mesh.idx[i + 1]];
  }

  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const { mesh } of parts) {
    for (let i = 0; i < mesh.pos.length; i += 3) {
      for (let j = 0; j < 3; j++) {
        lo[j] = Math.min(lo[j], mesh.pos[i + j]);
        hi[j] = Math.max(hi[j], mesh.pos[i + j]);
      }
    }
  }
  const center = lo.map((l, j) => (l + hi[j]) / 2);
  const half = Math.max(...hi.map((h, j) => h - lo[j])) / 2;

  const chunks = [];
  let offset = 0;
  const push = (buf) => {
    const pad = (4 - (buf.length % 4)) % 4;
    chunks.push(buf, Buffer.alloc(pad));
    const at = offset;
    offset += buf.length + pad;
    return at;
  };
  const manifest = parts.map(({ fma, mesh }) => {
    const n = mesh.pos.length / 3;
    const pos = Buffer.alloc(n * 6);
    for (let i = 0; i < n * 3; i++) pos.writeInt16LE(Math.round(((mesh.pos[i] - center[i % 3]) / half) * 32767), i * 2);
    const wide = n > 65535;
    const idx = wide ? Buffer.from(mesh.idx.buffer) : Buffer.from(Uint16Array.from(mesh.idx).buffer);
    // Centre of the part, and a few points of its outline seen from the front,
    // for the small "where is it in the body" figure. Both in model units [-1, 1].
    const norm = (i) => [0, 1, 2].map((j) => (mesh.pos[i * 3 + j] - center[j]) / half);
    const c = [0, 0, 0];
    for (let i = 0; i < n; i++) norm(i).forEach((x, j) => (c[j] += x / n));
    const outline = [];
    const step = Math.max(1, Math.floor(n / 80));
    for (let i = 0; i < n; i += step) {
      const [x, y] = norm(i);
      outline.push(Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000);
    }
    return {
      fma,
      vertices: n,
      positions: push(pos),
      indices: push(idx),
      indexCount: mesh.idx.length,
      wide,
      centre: c.map((x) => Math.round(x * 1000) / 1000),
      ...(model.outline ? { outline } : {}),
    };
  });

  const bin = Buffer.concat(chunks);
  writeFileSync(join(root, `public/models/${model.name}.bin`), bin);
  writeFileSync(
    join(root, `public/models/${model.name}.json`),
    JSON.stringify(
      {
        source: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International",
        // half the model's longest side, so the viewer could show real size
        halfExtentMm: Math.round(half * 10) / 10,
        bytes: bin.length,
        parts: manifest,
      },
      null,
      1,
    ) + "\n",
  );
  const tris = manifest.reduce((s, p) => s + p.indexCount / 3, 0);
  console.log(`wrote ${model.name}: ${parts.length} parts, ${tris} triangles, ${(bin.length / 1024).toFixed(0)} KB`);
}
