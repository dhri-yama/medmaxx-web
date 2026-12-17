// Compress the body's layer files with meshoptimizer's mesh codec (about a third of the raw
// size), in place. Run after scripts/build-body.mjs; layers already packed are left alone.
//   node scripts/pack-body.mjs
// Each packed part keeps its key and centre and gains: vertices (after reordering), vb/vbBytes
// (int16 x, y, z plus one pad, 8 bytes a vertex), ib/ibBytes (uint32 indices). The manifest
// marks the layer with codec "meshopt"; app/components/anatomy/models.ts decodes it.

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../public/models/body");
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));

for (const [layer, info] of Object.entries(manifest.layers)) {
  if (info.codec === "meshopt") continue;
  const raw = readFileSync(join(dir, `${layer}.bin`));
  const chunks = [];
  let offset = 0;
  const push = (buf) => {
    const pad = (4 - (buf.length % 4)) % 4;
    chunks.push(Buffer.from(buf), Buffer.alloc(pad));
    const at = offset;
    offset += buf.length + pad;
    return at;
  };
  info.parts = info.parts.map((p) => {
    const n = p.vertices;
    const q = new Int16Array(raw.buffer.slice(raw.byteOffset + p.positions, raw.byteOffset + p.positions + n * 6));
    const idx = p.wide
      ? new Uint32Array(raw.buffer.slice(raw.byteOffset + p.indices, raw.byteOffset + p.indices + p.indexCount * 4))
      : Uint32Array.from(new Uint16Array(raw.buffer.slice(raw.byteOffset + p.indices, raw.byteOffset + p.indices + p.indexCount * 2)));
    const before = Uint32Array.from(idx, (i) => i); // for the round-trip check
    const [remap, unique] = MeshoptEncoder.reorderMesh(idx, true, true); // remaps idx in place
    const v = new Int16Array(unique * 4);
    for (let i = 0; i < n; i++) if (remap[i] !== 0xffffffff) for (let j = 0; j < 3; j++) v[remap[i] * 4 + j] = q[i * 3 + j];
    const vb = MeshoptEncoder.encodeVertexBuffer(new Uint8Array(v.buffer), unique, 8);
    const ib = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(idx.buffer), idx.length, 4);
    // Round trip: the same set of triangles must come back. The codec may reorder triangles
    // and rotate their corners (both keep each triangle's facing), so compare canonical forms.
    const dv = new Int16Array(unique * 4);
    MeshoptDecoder.decodeVertexBuffer(new Uint8Array(dv.buffer), unique, 8, vb);
    const di = new Uint32Array(idx.length);
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(di.buffer), idx.length, 4, ib);
    const canon = (get, list) => {
      const out = [];
      for (let t = 0; t < list.length; t += 3) {
        const c = [0, 1, 2].map((k) => get(list[t + k]));
        out.push([0, 1, 2].map((r) => [0, 1, 2].map((k) => c[(k + r) % 3]).join("|")).sort()[0]);
      }
      return out.sort().join("/");
    };
    const a = canon((i) => `${q[i * 3]},${q[i * 3 + 1]},${q[i * 3 + 2]}`, before);
    const b = canon((i) => `${dv[i * 4]},${dv[i * 4 + 1]},${dv[i * 4 + 2]}`, di);
    if (a !== b) throw new Error(`${layer} ${p.key}: round trip failed`);
    return { key: p.key, vertices: unique, indexCount: idx.length, vb: push(vb), vbBytes: vb.length, ib: push(ib), ibBytes: ib.length, centre: p.centre };
  });
  const bin = Buffer.concat(chunks);
  writeFileSync(join(dir, `${layer}.bin`), bin);
  console.log(`${layer}: ${raw.length} -> ${bin.length} bytes`);
  info.bytes = bin.length;
  info.codec = "meshopt";
}
writeFileSync(join(dir, "manifest.json"), JSON.stringify(manifest) + "\n");
