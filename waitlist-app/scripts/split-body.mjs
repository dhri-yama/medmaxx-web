// Write each packed body part as its own small file, next to the whole-layer files:
//   public/models/body/parts/<layer>/<key with ":" as "~">.bin  =  the part's vertex then index
// buffers, exactly as they sit in <layer>.bin. A simulator that needs a few parts of a layer
// fetches only those (app/components/body/loadMeshes.ts); the Anatomy tab still loads whole
// layers. Run after scripts/pack-body.mjs. Safe to run again: the folder is rewritten.
//   node scripts/split-body.mjs

import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "../public/models/body");
const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
const out = join(dir, "parts");
rmSync(out, { recursive: true, force: true });
let files = 0;
for (const [layer, info] of Object.entries(manifest.layers)) {
  if (info.codec !== "meshopt") throw new Error(`${layer} is not packed: run scripts/pack-body.mjs first`);
  const bin = readFileSync(join(dir, `${layer}.bin`));
  mkdirSync(join(out, layer), { recursive: true });
  for (const p of info.parts) {
    if (p.ib < p.vb) throw new Error(`${layer} ${p.key}: index buffer before vertex buffer`);
    writeFileSync(join(out, layer, `${p.key.replaceAll(":", "~")}.bin`), bin.subarray(p.vb, p.ib + p.ibBytes));
    files++;
  }
}
console.log(`${files} part files written`);
