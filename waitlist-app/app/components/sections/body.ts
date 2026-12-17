// Load the whole body for the cross-section viewer (every structure of one sex, organ parts
// left out) and measure the landmarks that place the classic levels.

import { Box3, type BufferGeometry } from "three";
import { entriesFor, meshesFor, type Sex } from "../../../lib/anatomy/catalog";
import { LUMBAR, THORACIC, type Landmarks } from "../../../lib/sections/levels";
import { loadParts } from "../body/stage";
import { points } from "../body/loadMeshes";
import type { Piece } from "./slice";

export type SectionBody = { pieces: Piece[]; landmarks: Landmarks; box: Box3; cm: number };

const jobs = new Map<Sex, Promise<SectionBody>>();

function yRange(g: BufferGeometry | undefined): [number, number] {
  if (!g) return [0, 0];
  g.computeBoundingBox();
  return [g.boundingBox!.min.y, g.boundingBox!.max.y];
}

function centre(g: BufferGeometry | undefined): [number, number, number] {
  if (!g) return [0, 0, 0];
  g.computeBoundingBox();
  const b = g.boundingBox!;
  return [(b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2];
}

/** Centres of vertebral bodies spread over a mesh's height by relative weight. */
function vertebrae(g: BufferGeometry | undefined, list: { name: string; weight: number }[]) {
  const [lo, hi] = yRange(g);
  const total = list.reduce((a, b) => a + b.weight, 0);
  const out = new Map<string, number>();
  let top = hi;
  for (const v of list) {
    const h = ((hi - lo) * v.weight) / total;
    out.set(v.name, top - h / 2);
    top -= h;
  }
  return out;
}

async function build(sex: Sex): Promise<SectionBody> {
  const entries = entriesFor(sex).filter((e) => !e.parent);
  const want = new Map<string, Set<string>>();
  const owner = new Map<string, (typeof entries)[number]>();
  for (const e of entries)
    for (const m of meshesFor(e, sex)) {
      let s = want.get(m.layer);
      if (!s) want.set(m.layer, (s = new Set()));
      s.add(m.key);
      owner.set(`${m.layer}/${m.key}`, e);
    }
  const parts = await loadParts(Object.fromEntries([...want].map(([layer, keys]) => [layer, (k: string) => keys.has(k)])), `sections-${sex}`);
  const pieces: Piece[] = [];
  const box = new Box3();
  for (const [id, geometry] of parts.meshes) {
    const e = owner.get(id);
    if (!e) continue;
    geometry.computeBoundingBox();
    const b = geometry.boundingBox!;
    box.union(b);
    pieces.push({ id: e.id, name: e.name, system: e.system, geometry, lo: [b.min.x, b.min.y, b.min.z], hi: [b.max.x, b.max.y, b.max.z] });
  }
  const g = (k: string) => parts.meshes.get(k);
  const cm = parts.cm;
  const hips = sex === "female" ? ["female/hip:right:f", "female/hip:left:f"] : ["bone/hip:right", "bone/hip:left"];
  const hipPts = hips.flatMap((k) => (g(k) ? points(g(k)!) : []));
  const sym = hipPts.filter((p) => Math.abs(p[0]) < 1.5 * cm).reduce((a, b) => (b[1] > a[1] ? b : a), [0, -Infinity, 0] as [number, number, number]);
  const sternum = g("bone/sternum:c");
  const [, sternTop] = yRange(sternum);
  const trachea = g("organ/trachea:c");
  const aorta = g("artery/aorta:c");
  const femur = g("bone/femur:right");
  const sacrum = sex === "female" ? g("female/sacrum:c:f") ?? g("bone/sacrum:c") : g("bone/sacrum:c");
  const [sacLo, sacHi] = yRange(sacrum);
  const kidneyR = centre(g("organ/kidney:right"));
  const vT = vertebrae(g("bone/thoracic:c"), THORACIC);
  const vL = vertebrae(g("bone/lumbar:c"), LUMBAR);
  const landmarks: Landmarks = {
    eyeY: centre(g("organ/eye:right"))[1],
    hyoidY: centre(g("bone/hyoid:c"))[1],
    cricoidY: centre(g("organ/cricoid-cartilage:c"))[1],
    jugularNotchY: sternTop,
    sternalAngleY: sternTop - 5 * cm,
    carinaY: yRange(trachea)[0],
    heartY: centre(g("organ/heart:c"))[1],
    vertebra: (n) => vT.get(n) ?? vL.get(n) ?? 0,
    symphysisY: sym[1],
    aortaEndY: yRange(aorta)[0] + 0.5 * cm,
    femurHeadY: yRange(femur)[1] - 2.2 * cm,
    sacrumTopY: sacHi,
    sacrumBottomY: sacLo,
    rightSign: Math.sign(kidneyR[0]) || -1,
    kidneyX: kidneyR[0],
    heartZ: centre(g("organ/heart:c"))[2],
    kidneyZ: kidneyR[2],
  };
  return { pieces, landmarks, box, cm };
}

export function loadSectionBody(sex: Sex): Promise<SectionBody> {
  let j = jobs.get(sex);
  if (!j) {
    j = build(sex);
    j.catch(() => jobs.delete(sex));
    jobs.set(sex, j);
  }
  return j;
}
