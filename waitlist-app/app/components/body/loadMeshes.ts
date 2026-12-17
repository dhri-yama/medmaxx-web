// Load named meshes of the built body (scripts/build-body.mjs) for the simulators: the
// labour pelvis, the pregnant body, the burns body. Same files and units as the Anatomy tab.

import { BufferAttribute, BufferGeometry } from "three";
import { decodePart, decoderReady, loadManifest, SIZE } from "../anatomy/models";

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

const partFiles = new Map<string, Promise<ArrayBuffer>>();
function loadPartFile(layer: string, key: string): Promise<ArrayBuffer> {
  const id = `${layer}/${key}`;
  let job = partFiles.get(id);
  if (!job) {
    job = fetch(`/models/body/parts/${layer}/${encodeURIComponent(key.replaceAll(":", "~"))}.bin`).then((r) => {
      if (!r.ok) throw new Error(`${id} failed to load`);
      return r.arrayBuffer();
    });
    job.catch(() => partFiles.delete(id));
    partFiles.set(id, job);
  }
  return job;
}

/** Above this share of a layer's bytes, one whole-layer file beats many part files. */
const WHOLE = 0.55;

function geometry(position: Float32Array, index: Uint16Array | Uint32Array) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(position, 3));
  g.setIndex(new BufferAttribute(index, 1));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

/** Geometries for these mesh keys (e.g. "hip:right:f"), by key, in scene units. A simulator that
 * needs only some parts of a layer fetches just those parts' files (scripts/split-body.mjs). */
export async function loadMeshes(layer: string, keys: (key: string) => boolean): Promise<Map<string, BufferGeometry>> {
  const manifest = await loadManifest();
  const info = manifest.layers[layer];
  if (!info) return new Map();
  const want = info.parts.filter((p) => keys(p.key));
  const out = new Map<string, BufferGeometry>();
  const bytes = want.reduce((a, p) => a + (p.ib! + p.ibBytes! - p.vb!), 0);
  if (info.codec !== "meshopt" || bins.has(layer) || bytes > WHOLE * info.bytes) {
    const [bin] = await Promise.all([loadBin(layer), decoderReady()]);
    for (const p of want) {
      const { position, index } = decodePart(bin, p, info.codec);
      out.set(p.key, geometry(position, index));
    }
    return out;
  }
  const [files] = await Promise.all([Promise.all(want.map((p) => loadPartFile(layer, p.key))), decoderReady()]);
  want.forEach((p, i) => {
    // The part file starts at the vertex buffer; shift the offsets to match.
    const { position, index } = decodePart(files[i], { ...p, vb: 0, ib: p.ib! - p.vb! }, info.codec);
    out.set(p.key, geometry(position, index));
  });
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
