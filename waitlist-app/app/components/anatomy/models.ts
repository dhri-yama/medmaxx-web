// The built body (see scripts/build-body.mjs): one manifest, one .bin per layer, compressed
// with meshoptimizer's mesh codec by scripts/pack-body.mjs.

import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

export type ManifestPart = {
  /** `${structure id}:${side or "c"}` plus ":f" for the female meshes */
  key: string;
  vertices: number;
  indexCount: number;
  /** Raw layers: byte offsets of int16 positions and of the indices, uint32 if wide. */
  positions?: number;
  indices?: number;
  wide?: boolean;
  /** Packed layers: offsets and lengths of the encoded vertices (int16 x4) and indices (uint32). */
  vb?: number;
  vbBytes?: number;
  ib?: number;
  ibBytes?: number;
  /** centre of the mesh, model units in [-1, 1] */
  centre: [number, number, number];
};

export type Manifest = {
  halfExtentMm: number;
  layers: Record<string, { bytes: number; codec?: "meshopt"; parts: ManifestPart[] }>;
};

/** Scene units for half the body's height. */
export const SIZE = 1.7;

let manifest: Promise<Manifest> | null = null;

export function loadManifest(): Promise<Manifest> {
  if (!manifest) {
    manifest = fetch("/models/body/manifest.json")
      .then((r) => {
        if (!r.ok) throw new Error("manifest.json failed to load");
        return r.json() as Promise<Manifest>;
      })
      .catch((e) => {
        manifest = null; // let a later call try again
        throw e;
      });
  }
  return manifest;
}

/** Wait for the mesh decoder (a small WebAssembly module) before calling decodePart. */
export const decoderReady = (): Promise<void> => MeshoptDecoder.ready;

/** One part's positions (scene units) and triangle indices, from its layer's .bin. */
export function decodePart(bin: ArrayBuffer, p: ManifestPart, codec?: string): { position: Float32Array; index: Uint16Array | Uint32Array } {
  const k = SIZE / 32767;
  const n = p.vertices;
  const position = new Float32Array(n * 3);
  if (codec === "meshopt") {
    const v = new Int16Array(n * 4);
    MeshoptDecoder.decodeVertexBuffer(new Uint8Array(v.buffer), n, 8, new Uint8Array(bin, p.vb!, p.vbBytes!));
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) position[i * 3 + j] = v[i * 4 + j] * k;
    const index = new Uint32Array(p.indexCount);
    MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer), p.indexCount, 4, new Uint8Array(bin, p.ib!, p.ibBytes!));
    return { position, index: n < 65536 ? Uint16Array.from(index) : index };
  }
  const q = new Int16Array(bin, p.positions!, n * 3);
  for (let i = 0; i < q.length; i++) position[i] = q[i] * k;
  return { position, index: p.wide ? new Uint32Array(bin, p.indices!, p.indexCount) : new Uint16Array(bin, p.indices!, p.indexCount) };
}
