// The built body (see scripts/build-body.mjs): one manifest, one .bin per layer.

export type ManifestPart = {
  /** `${structure id}:${side or "c"}` plus ":f" for the female meshes */
  key: string;
  vertices: number;
  /** byte offset of int16 positions in the layer's .bin */
  positions: number;
  /** byte offset of indices in the layer's .bin */
  indices: number;
  indexCount: number;
  /** uint32 indices if true, else uint16 */
  wide: boolean;
  /** centre of the mesh, model units in [-1, 1] */
  centre: [number, number, number];
};

export type Manifest = {
  halfExtentMm: number;
  layers: Record<string, { bytes: number; parts: ManifestPart[] }>;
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
