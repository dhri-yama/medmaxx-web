// Load named meshes of the built body (scripts/build-body.mjs) for the simulators: the
// labour pelvis, the pregnant body, the burns body. Same files and units as the Anatomy tab.

import { BufferAttribute, BufferGeometry } from "three";
import { loadManifest, SIZE } from "../anatomy/models";

export { SIZE };

const bins = new Map<string, Promise<ArrayBuffer>>();
function loadBin(layer: string): Promise<ArrayBuffer> {
  let job = bins.get(layer);
  if (!job) {
    job = fetch(`/models/body/${layer}.bin`).then((r) => {
      if (!r.ok) throw new Error(`${layer}.bin failed to load`);
      return r.arrayBuffer();
    });
    job.catch(() => bins.delete(layer));
    bins.set(layer, job);
  }
  return job;
}

/** Geometries for these mesh keys (e.g. "hip:right:f"), by key, in scene units. */
export async function loadMeshes(layer: string, keys: (key: string) => boolean): Promise<Map<string, BufferGeometry>> {
  const manifest = await loadManifest();
  const info = manifest.layers[layer];
  if (!info) return new Map();
  const bin = await loadBin(layer);
  const k = SIZE / 32767;
  const out = new Map<string, BufferGeometry>();
  for (const p of info.parts) {
    if (!keys(p.key)) continue;
    const q = new Int16Array(bin, p.positions, p.vertices * 3);
    const position = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) position[i] = q[i] * k;
    const index = p.wide ? new Uint32Array(bin, p.indices, p.indexCount) : new Uint16Array(bin, p.indices, p.indexCount);
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(position, 3));
    g.setIndex(new BufferAttribute(index, 1));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    out.set(p.key, g);
  }
  return out;
}

/** Scene units per millimetre of the real body. */
export async function unitsPerMm(): Promise<number> {
  const m = await loadManifest();
  return SIZE / m.halfExtentMm;
}

/** Every vertex of a geometry as [x, y, z] triples. */
export function points(g: BufferGeometry): [number, number, number][] {
  const a = g.getAttribute("position");
  const out: [number, number, number][] = [];
  for (let i = 0; i < a.count; i++) out.push([a.getX(i), a.getY(i), a.getZ(i)]);
  return out;
}
