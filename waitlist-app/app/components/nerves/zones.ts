// Which skin each lesion numbs, decided per vertex of the limb from its nearest bone: the part
// of the limb (arm, forearm, hand…), the digit, the level within the digit, front or back
// (palmar or dorsal in the hand and foot), and medial or lateral. These are teaching outlines
// of the classic areas, not exact maps; real areas vary and overlap.

import { Vector3 } from "three";
import type { Zone } from "../../../lib/nerves/lesions";
import type { BoneInfo } from "./rig";

type Part = "upper" | "fore" | "hand" | "thigh" | "leg" | "foot" | "other";
type Level = "carpal" | "meta" | "prox" | "mid" | "dist";

const DIGIT: [RegExp, number][] = [
  [/thumb|first-metacarpal|trapezium$|scaphoid|big-toe|first-metatarsal|medial-cuneiform/, 1],
  [/index|second-metacarpal|trapezoid|second-toe|second-metatarsal|intermediate-cuneiform/, 2],
  [/middle-finger|third-metacarpal|capitate|lunate|third-toe|third-metatarsal|lateral-cuneiform/, 3],
  [/ring|fourth-metacarpal|fourth-toe|fourth-metatarsal/, 4],
  [/little|fifth-metacarpal|hamate|triquetral|pisiform|fifth-metatarsal|cuboid/, 5],
];
const digitOf = (key: string) => DIGIT.find(([r]) => r.test(key))?.[1] ?? 0;
const levelOf = (key: string): Level =>
  key.startsWith("distal") ? "dist" : key.startsWith("middle-phalanx") ? "mid" : key.startsWith("proximal") ? "prox" : /metacarpal|metatarsal/.test(key) ? "meta" : "carpal";
function partOf(key: string): Part {
  if (key === "humerus") return "upper";
  if (key === "radius" || key === "ulna") return "fore";
  if (key === "femur" || key === "patella") return "thigh";
  if (key === "tibia" || key === "fibula") return "leg";
  if (/finger|thumb|metacarpal|scaphoid|lunate|triquetral|pisiform|trapez|capitate|hamate/.test(key)) return "hand";
  if (/toe|metatarsal|cuneiform|cuboid|talus|calcaneus/.test(key)) return "foot";
  return "other";
}

type V = { p: Vector3; part: Part; digit: number; level: Level; front: boolean; lateralHalf: boolean; lateral: boolean; key: string };

const X = new Vector3(1, 0, 0);

/** A tester for one vertex: the bone table and the centre line of each part of the limb. */
export function describe(bones: BoneInfo[]) {
  const cx = (keys: string[]) => {
    const list = bones.filter((b) => keys.includes(b.key));
    return list.length ? list.reduce((s, b) => s + b.centre.x, 0) / list.length : 0;
  };
  const centre: Partial<Record<Part, number>> = { upper: cx(["humerus"]), fore: cx(["radius", "ulna"]), thigh: cx(["femur"]), leg: cx(["tibia", "fibula"]) };
  const meta = bones.map((b) => ({ part: partOf(b.key), digit: digitOf(b.key), level: levelOf(b.key), front: b.dir.clone().cross(X).normalize() }));
  return (p: Vector3, bone: number): V | null => {
    if (bone < 0) return null;
    const b = bones[bone];
    const m = meta[bone];
    const rel = p.clone().sub(b.centre);
    // +x is the patient's left, so on the right limb "lateral" is the more negative x.
    const limbCx = centre[m.part];
    return {
      p,
      part: m.part,
      digit: m.digit,
      level: m.level,
      front: rel.dot(m.front) > 0,
      lateralHalf: p.x < b.centre.x,
      lateral: limbCx !== undefined ? p.x < limbCx : p.x < b.centre.x,
      key: b.key,
    };
  };
}

const ulnarSide = (v: V) => v.digit === 5 || (v.digit === 4 && !v.lateralHalf);
const medianSide = (v: V) => (v.digit >= 1 && v.digit <= 3) || (v.digit === 4 && v.lateralHalf);
const finger = (v: V) => v.level === "prox" || v.level === "mid" || v.level === "dist";

export function numb(zone: Zone, v: V | null): boolean {
  if (!v) return false;
  switch (zone) {
    case "none":
      return false;
    case "c5c6":
      return (v.part === "upper" && v.lateral && v.p.y < 52) || (v.part === "fore" && v.lateral) || (v.part === "hand" && v.digit === 1);
    case "c8t1":
      return (v.part === "upper" && !v.lateral && v.p.y < 40) || (v.part === "fore" && !v.lateral) || (v.part === "hand" && ulnarSide(v));
    case "axillary":
      return v.part === "upper" && v.lateral && v.p.y > 41 && v.p.y < 50;
    case "musculocutaneous":
      return v.part === "fore" && v.lateral;
    case "radialGroove":
      return v.part === "hand" && !v.front && (v.digit === 1 || ((v.digit === 2 || (v.digit === 3 && v.lateralHalf)) && (v.level === "meta" || v.level === "carpal" || v.level === "prox")));
    case "radialAxilla":
      return numb("radialGroove", v) || (v.part === "upper" && !v.front && v.p.y < 46) || (v.part === "fore" && !v.front);
    case "medianElbow":
      return v.part === "hand" && medianSide(v) && (v.front || ((v.level === "mid" || v.level === "dist") && v.digit >= 2));
    case "medianWrist":
      return v.part === "hand" && medianSide(v) && (v.digit === 1 ? v.level !== "meta" && v.level !== "carpal" : finger(v)) && (v.front || ((v.level === "mid" || v.level === "dist") && v.digit >= 2));
    case "ulnarElbow":
      return v.part === "hand" && ulnarSide(v);
    case "ulnarWrist":
      return v.part === "hand" && ulnarSide(v) && v.front;
    case "commonPeroneal":
      return (v.part === "leg" && v.lateral) || (v.part === "foot" && v.front && v.key !== "calcaneus" && v.key !== "talus");
    case "deepPeroneal":
      return v.part === "foot" && v.front && ((v.digit === 1 && v.lateralHalf) || (v.digit === 2 && !v.lateralHalf)) && (v.level === "meta" || v.level === "prox");
    case "tibial":
      return v.part === "foot" && (!v.front || v.key === "calcaneus");
    case "femoral":
      return (v.part === "thigh" && v.front) || (v.part === "leg" && !v.lateral) || (v.part === "foot" && v.digit === 1 && !v.lateralHalf);
    case "sciatic":
      return (v.part === "leg" && (v.lateral || !v.front)) || (v.part === "foot" && !(v.digit === 1 && !v.lateralHalf));
  }
}
