// The built 3D models (see scripts/build-meshes.mjs) and how to fetch their manifests.

import type { ModelName } from "./state";

export type ManifestPart = {
  fma: string;
  vertices: number;
  /** byte offset of int16 positions in the .bin */
  positions: number;
  /** byte offset of indices in the .bin */
  indices: number;
  indexCount: number;
  /** uint32 indices if true, else uint16 */
  wide: boolean;
  /** centre of the part, model units in [-1, 1] */
  centre: [number, number, number];
  /** body model only: front-view outline points [x, y, x, y, ...] in model units */
  outline?: number[];
};

export type Manifest = { halfExtentMm: number; bytes: number; parts: ManifestPart[] };

/** Scene units for half the model's longest side. */
export const SIZE: Record<ModelName, number> = { skull: 1.35, body: 1.7 };

const cache = new Map<ModelName, Promise<Manifest>>();

export function loadManifest(name: ModelName): Promise<Manifest> {
  if (!cache.has(name)) {
    cache.set(
      name,
      fetch(`/models/${name}.json`).then((r) => {
        if (!r.ok) throw new Error(`${name}.json failed to load`);
        return r.json();
      }).catch((e) => {
        cache.delete(name); // let a later call try again
        throw e;
      }),
    );
  }
  return cache.get(name)!;
}
