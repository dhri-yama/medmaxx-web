"use client";

// Eyes in 3D. Movements: the two eyeballs of the body turn to a gaze target inside the orbits,
// with the six extraocular muscles each side (the working pair lit, paralysed ones lavender),
// lids that droop and pupils that dilate or constrict. Pathway: the optic nerves, chiasm and
// tracts of the body seen from above inside a glassy brain, with the radiations (Meyer's loop
// and the parietal fibres) drawn to the occipital lobe and the lesion marked on them.

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  CatmullRomCurve3,
  CircleGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  RingGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
  type PerspectiveCamera,
} from "three";
import { MUSCLE_KEY, MUSCLE_NAME, solveEye, workingMuscles, type Gaze, type Muscle, type MoveLesion, type PathLesion, type Site } from "../../../lib/eyes/eyes";
import { Lights, useOrbit, useParts, useReducedMotion, type Parts } from "../body/stage";
import { liftView, setSpots, SpotLabels, type Spot, type SpotBridge } from "../obstetrics/Spots";
import { DPR, GL } from "../body/gl";

export type EyesMode = "moves" | "path";
export type EyesView = "face" | "above" | "side";

const SKULL = ["frontal:c", "sphenoid:c", "ethmoid:c", "zygomatic", "maxilla", "nasal", "lacrimal", "temporal", "parietal", "occipital:c"];
const WANT = {
  organ: (k: string) => k.startsWith("eye:"),
  muscle: (k: string) => Object.values(MUSCLE_KEY).some((m) => k.startsWith(`${m}:`)) || k.startsWith("levator-palpebrae-superioris:"),
  nerve: (k: string) => /^(optic-|trochlear-nerve|brain:c|lateral-geniculate-body:)/.test(k),
  "parts-brain": (k: string) => /^(occipital-lobe|temporal-lobe|parietal-lobe)/.test(k),
  bone: (k: string) => SKULL.some((s) => k === s || k.startsWith(`${s}:`)),
};
const MUSCLES = Object.keys(MUSCLE_KEY) as Muscle[];

/* ---------- materials ---------- */

function makeMats() {
  const m = (color: string, extra: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}) => new MeshStandardMaterial({ color, roughness: 0.6, side: DoubleSide, ...extra });
  const see = { transparent: true, depthWrite: false } as const;
  return {
    bone: m("#E6DCC6", { roughness: 0.8, opacity: 0.14, ...see }),
    sclera: m("#f4efe6", { roughness: 0.35 }),
    iris: m("#6b4a2b", { roughness: 0.5 }),
    pupil: m("#050505", { roughness: 0.2 }),
    lid: m("#c9a28f", { roughness: 0.7 }),
    muscle: m("#b5584e", { roughness: 0.55, opacity: 0.75, ...see }),
    working: m("#ffb16b", { roughness: 0.45, emissive: "#6a2c00", emissiveIntensity: 0.55 }),
    para: m("#9aa0ff", { roughness: 0.5, emissive: "#262a6a", emissiveIntensity: 0.6 }),
    nerve: m("#f2cf5b", { roughness: 0.4, emissive: "#5a4100", emissiveIntensity: 0.4 }),
    cut: m("#5f5b6b", { roughness: 0.7 }),
    partial: m("#c98a3a", { roughness: 0.5, emissive: "#3a1d00", emissiveIntensity: 0.4 }),
    brain: m("#cfc4e8", { roughness: 0.7, opacity: 0.05, ...see }),
    lobe: m("#e0a9b0", { roughness: 0.6, opacity: 0.09, ...see }),
    target: m("#b9a8f5", { roughness: 0.3, emissive: "#4a3a9a", emissiveIntensity: 1 }),
    lesion: m("#ff5a4e", { roughness: 0.35, emissive: "#8a1208", emissiveIntensity: 1.2 }),
  };
}
type Mats = ReturnType<typeof makeMats>;

/* ---------- the stage ---------- */

type Eye = { pivot: Group; pupil: Mesh; upper: Mesh; lower: Mesh; centre: Vector3; r: number; yaw: number; pitch: number };
type Path = { id: string; mesh: Mesh };
type Stage = {
  cm: number;
  root: Group;
  moves: Group;
  path: Group;
  eyes: { right: Eye; left: Eye };
  muscles: Map<string, Mesh>;
  target: Mesh;
  paths: Path[];
  marker: Mesh;
  look: Gaze;
};

const v = (x: number, y: number, z: number, cm: number) => new Vector3(x, y, z).multiplyScalar(cm);

function buildEye(geometry: BufferGeometry, cm: number, mats: Mats): Eye {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const centre = box.min.clone().add(box.max).multiplyScalar(0.5);
  const r = (box.max.x - box.min.x) / 2;
  const pivot = new Group();
  pivot.position.copy(centre);
  const ball = new Mesh(new SphereGeometry(r, 48, 32), mats.sclera);
  pivot.add(ball);
  const iris = new Mesh(new RingGeometry(r * 0.12, r * 0.42, 40), mats.iris);
  iris.position.z = r * 0.985;
  pivot.add(iris);
  const pupil = new Mesh(new CircleGeometry(r * 0.2, 32), mats.pupil);
  pupil.position.z = r * 0.99;
  pivot.add(pupil);
  // Lids: caps of a slightly larger sphere, fixed to the orbit (they do not turn with the eye).
  const upper = new Mesh(new SphereGeometry(r * 1.08, 40, 20, 0, Math.PI * 2, 0, 1), mats.lid);
  upper.position.copy(centre);
  const lower = new Mesh(new SphereGeometry(r * 1.07, 40, 20, 0, Math.PI * 2, 2.1, Math.PI - 2.1), mats.lid);
  lower.position.copy(centre);
  void cm;
  return { pivot, pupil, upper, lower, centre, r, yaw: 0, pitch: 0 };
}

function tube(points: Vector3[], radius: number, mat: MeshStandardMaterial) {
  return new Mesh(new TubeGeometry(new CatmullRomCurve3(points, false, "centripetal"), 48, radius, 8, false), mat);
}

/** Radiations and lateral geniculate bodies (cm); the left side mirrors the right. */
function radiations(side: "right" | "left", cm: number) {
  const s = side === "right" ? 1 : -1;
  const p = (x: number, y: number, z: number) => v(x * s, y, z, cm);
  return {
    lgn: p(-2.6, 75.7, -4),
    lower: [p(-2.6, 75.7, -4), p(-4.2, 74.6, -2.1), p(-4.8, 75, -5.5), p(-3.6, 75.6, -8.8), p(-1.3, 75.6, -11.3)],
    upper: [p(-2.6, 75.7, -4), p(-3.8, 77.3, -5), p(-3.6, 77.5, -8.4), p(-1.3, 76.4, -11.3)],
  };
}

const MARK: Record<Site, (side: string) => [number, number, number]> = {
  "optic-nerve": (s) => [s === "right" ? -1.7 : 1.7, 74.7, 2],
  chiasm: () => [0, 75.7, -0.4],
  "lateral-chiasm": (s) => [s === "right" ? -0.75 : 0.75, 75.7, -0.4],
  "optic-tract": (s) => [s === "left" ? 1.3 : -1.3, 75.7, -2],
  meyer: (s) => [s === "left" ? 4.6 : -4.6, 74.9, -4],
  parietal: (s) => [s === "left" ? 3.7 : -3.7, 77.4, -6.5],
  occipital: (s) => [s === "left" ? 2.2 : -2.2, 76.1, -9.6],
  pole: (s) => [s === "left" ? 1.2 : -1.2, 76, -11.3],
};

function buildStage(parts: Parts, mats: Mats): Stage {
  const { cm, meshes } = parts;
  const root = new Group();
  const moves = new Group();
  const path = new Group();
  root.add(moves, path);
  const muscles = new Map<string, Mesh>();
  let right: Eye | null = null;
  let left: Eye | null = null;
  for (const [k, g] of meshes) {
    if (k.startsWith("organ/eye:")) {
      const eye = buildEye(g, cm, mats);
      root.add(eye.pivot);
      moves.add(eye.upper, eye.lower);
      if (k.endsWith(":right")) right = eye;
      else left = eye;
      continue;
    }
    if (k.startsWith("bone/")) {
      moves.add(new Mesh(g, mats.bone));
      continue;
    }
    if (k.startsWith("muscle/")) {
      const mesh = new Mesh(g, mats.muscle);
      moves.add(mesh);
      muscles.set(k.slice(7), mesh);
      continue;
    }
    if (k === "nerve/brain:c") {
      path.add(new Mesh(g, mats.brain));
      continue;
    }
    if (k.startsWith("parts-brain/")) {
      const mesh = new Mesh(g, mats.lobe);
      mesh.renderOrder = 1;
      path.add(mesh);
      continue;
    }
    if (k.startsWith("nerve/trochlear")) {
      moves.add(new Mesh(g, mats.nerve));
    }
  }
  // The pathway itself: the real optic nerves, chiasm and tracts, plus drawn radiations.
  const paths: Path[] = [];
  for (const [k, g] of meshes) {
    const m = /^nerve\/(optic-(nerve|chiasm|tract)):(right|left|c)$/.exec(k);
    if (!m) continue;
    const mesh = new Mesh(g, mats.nerve);
    root.add(mesh);
    paths.push({ id: `${m[1]}:${m[3]}`, mesh });
  }
  for (const side of ["right", "left"] as const) {
    const r = radiations(side, cm);
    // The real lateral geniculate body (Z-Anatomy); the radiations start from its centre.
    const real = meshes.get(`nerve/lateral-geniculate-body:${side}`);
    const lgn = real ? new Mesh(real, mats.nerve) : new Mesh(new SphereGeometry(0.42 * cm, 20, 14), mats.nerve);
    if (real) {
      real.computeBoundingBox();
      const c = real.boundingBox!.getCenter(new Vector3());
      r.lower[0] = c.clone();
      r.upper[0] = c.clone();
    } else lgn.position.copy(r.lgn);
    path.add(lgn);
    paths.push({ id: `lgn:${side}`, mesh: lgn });
    for (const part of ["lower", "upper"] as const) {
      const t = tube(r[part], 0.17 * cm, mats.nerve);
      path.add(t);
      paths.push({ id: `${part}:${side}`, mesh: t });
    }
  }
  const target = new Mesh(new SphereGeometry(0.12 * cm, 20, 14), mats.target);
  moves.add(target);
  const marker = new Mesh(new SphereGeometry(0.45 * cm, 20, 14), mats.lesion);
  path.add(marker);
  return { cm, root, moves, path, eyes: { right: right!, left: left! }, muscles, target, paths, marker, look: { yaw: 0, pitch: 0 } };
}

/* ---------- painting ---------- */

function paintMoves(stage: Stage, lesion: MoveLesion, gaze: Gaze, mats: Mats, hidden: boolean) {
  const weak = new Set(MUSCLES.filter((m) => lesion.effect.strength[m] === 0));
  for (const side of ["right", "left"] as const) {
    const working = new Set(workingMuscles(side, gaze));
    for (const m of MUSCLES) {
      const mesh = stage.muscles.get(`${MUSCLE_KEY[m]}:${side}`);
      if (!mesh) continue;
      const paralysed = side === "right" && weak.has(m) && !hidden;
      mesh.material = paralysed ? mats.para : working.has(m) && !(side === "right" && weak.has(m)) ? mats.working : mats.muscle;
    }
    const lev = stage.muscles.get(`levator-palpebrae-superioris:${side}`);
    if (lev) lev.material = side === "right" && lesion.effect.ptosis > 0.8 && !hidden ? mats.para : mats.muscle;
  }
  // Pupils and lids.
  for (const side of ["right", "left"] as const) {
    const eye = stage.eyes[side];
    const fx = side === "right" ? lesion.effect : { ptosis: 0.12, pupil: "normal" as const };
    const size = fx.pupil === "dilated" ? 1.85 : fx.pupil === "small" ? 0.55 : 1;
    eye.pupil.scale.setScalar(size);
    const edge = 0.95 + fx.ptosis * 1.3;
    eye.upper.geometry.dispose();
    eye.upper.geometry = new SphereGeometry(eye.r * 1.08, 40, 20, 0, Math.PI * 2, 0, edge);
    const lowerEdge = side === "right" && lesion.id === "horner" ? 1.95 : 2.08;
    eye.lower.geometry.dispose();
    eye.lower.geometry = new SphereGeometry(eye.r * 1.07, 40, 20, 0, Math.PI * 2, lowerEdge, Math.PI - lowerEdge);
  }
}

/** Which parts of the pathway a lesion cuts (grey) or partly involves (amber). */
function damage(lesion: PathLesion): { cut: Set<string>; partial: Set<string> } {
  const s = lesion.side;
  switch (lesion.site) {
    case "optic-nerve":
      return { cut: new Set([`optic-nerve:${s}`]), partial: new Set() };
    case "chiasm":
      return { cut: new Set(), partial: new Set(["optic-chiasm:c"]) };
    case "lateral-chiasm":
      return { cut: new Set(), partial: new Set(["optic-chiasm:c"]) };
    case "optic-tract":
      return { cut: new Set([`optic-tract:${s}`, `lgn:${s}`, `lower:${s}`, `upper:${s}`]), partial: new Set() };
    case "meyer":
      return { cut: new Set([`lower:${s}`]), partial: new Set() };
    case "parietal":
      return { cut: new Set([`upper:${s}`]), partial: new Set() };
    case "occipital":
      return { cut: new Set(), partial: new Set([`lower:${s}`, `upper:${s}`]) };
    case "pole":
      return { cut: new Set(), partial: new Set() };
  }
}

function paintPath(stage: Stage, lesion: PathLesion, mats: Mats) {
  const { cut, partial } = damage(lesion);
  for (const p of stage.paths) p.mesh.material = cut.has(p.id) ? mats.cut : partial.has(p.id) ? mats.partial : mats.nerve;
  stage.marker.position.copy(v(...MARK[lesion.site](lesion.side), stage.cm));
}

/** Turn the eyes towards their solved gaze; the left eye jerks on abduction in an INO. */
function turnEyes(stage: Stage, lesion: MoveLesion, gaze: Gaze, dt: number, t: number, reduced: boolean, show: boolean) {
  const k = reduced ? 1 : 1 - Math.exp(-dt * 7);
  for (const side of ["right", "left"] as const) {
    const eye = stage.eyes[side];
    const want = show ? solveEye(side === "right" ? lesion.effect : { strength: {}, biasH: 0, biasV: 0, torsion: 0, ptosis: 0, pupil: "normal" }, side, gaze) : { yaw: 0, pitch: 0 };
    let yaw = want.yaw;
    if (show && lesion.ino && side === "left" && gaze.yaw > 15 && !reduced) yaw += 3 * (((t * 2.6) % 1) - 0.5) * -1;
    eye.yaw += (yaw - eye.yaw) * k;
    eye.pitch += (want.pitch - eye.pitch) * k;
    eye.pivot.rotation.set((-eye.pitch * Math.PI) / 180, (eye.yaw * Math.PI) / 180, 0, "YXZ");
  }
  // The target, 12 cm in front of the midpoint of the eyes.
  const mid = stage.eyes.right.centre.clone().add(stage.eyes.left.centre).multiplyScalar(0.5);
  const yaw = (gaze.yaw * Math.PI) / 180;
  const pitch = (gaze.pitch * Math.PI) / 180;
  stage.target.position.copy(mid).add(new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(4.5 * stage.cm));
}

/* ---------- camera ---------- */

function viewFor(mode: EyesMode, kind: EyesView, cm: number, aspect: number) {
  // Narrow (phone) screens need the camera further back to fit both eyes across.
  const fit = Math.max(1, 0.95 / aspect);
  if (mode === "path") {
    const target = v(0, 75.6, -3.5, cm);
    const dir = kind === "side" ? new Vector3(-1, 0.25, 0.2) : kind === "face" ? new Vector3(0, 0.35, 1) : new Vector3(0, 1, 0.12);
    return { target, position: target.clone().add(dir.normalize().multiplyScalar(50 * cm * Math.sqrt(fit))) };
  }
  const target = v(0, 73.6, 3.6, cm);
  const dir = kind === "above" ? new Vector3(0, 1, 0.35) : kind === "side" ? new Vector3(-1, 0.1, 0.55) : new Vector3(0, 0.05, 1);
  const dist = (kind === "face" ? 21 : 24) * fit;
  return { target, position: target.clone().add(dir.normalize().multiplyScalar(dist * cm)) };
}

/* ---------- scene ---------- */

type Props = {
  mode: EyesMode;
  move: MoveLesion;
  path: PathLesion;
  gaze: Gaze;
  view: { kind: EyesView; at: number };
  labels: boolean;
  hidden: boolean;
  onReady: (ok: boolean) => void;
};

function World({ mode, move, path, gaze, view, labels, hidden, onReady, bridge }: Props & { bridge: RefObject<SpotBridge> }) {
  const parts = useParts(WANT, "eyes", onReady);
  const mats = useMemo(() => makeMats(), []);
  const stage = useMemo(() => (parts ? buildStage(parts, mats) : null), [parts, mats]);
  const reduced = useReducedMotion();
  const cam = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useEffect(() => liftView(cam as PerspectiveCamera, size.width, size.height, 0.18), [cam, size.width, size.height]);

  useEffect(() => {
    if (!stage) return;
    show(stage, mode);
    if (mode === "moves") paintMoves(stage, move, gaze, mats, hidden);
    else paintPath(stage, path, mats);
  }, [stage, mode, move, path, gaze, mats, hidden]);

  const clock = useRef(0);
  useFrame((_, dt) => {
    if (!stage) return;
    clock.current += dt;
    turnEyes(stage, move, mode === "moves" ? gaze : { yaw: 0, pitch: 0 }, Math.min(dt, 0.05), clock.current, reduced, mode === "moves");
    setSpots(bridge, labels ? spotsFor(stage, mode, move, path, gaze, hidden) : []);
  });

  const cm = parts?.cm ?? 0;
  const aspect = size.width / Math.max(1, size.height);
  const goal = useMemo(() => (cm ? { ...viewFor(mode, view.kind, cm, aspect), at: view.at } : null), [cm, mode, view.kind, view.at, aspect]);
  useOrbit(goal, bridge);
  return stage ? <primitive object={stage.root} /> : null;
}

function show(stage: Stage, mode: EyesMode) {
  stage.moves.visible = mode === "moves";
  stage.path.visible = mode === "path";
}

function spotsFor(stage: Stage, mode: EyesMode, move: MoveLesion, path: PathLesion, gaze: Gaze, hidden: boolean): Spot[] {
  const cm = stage.cm;
  if (mode === "path") {
    const out: Spot[] = [
      { id: "chiasm", text: "Chiasm", at: v(0, 76.4, -0.4, cm) },
      { id: "lgn", text: "Lateral geniculate body", at: v(-2.9, 75.7, -4.2, cm) },
      { id: "meyer", text: "Meyer's loop", at: v(-4.9, 74.7, -3.6, cm) },
      { id: "cortex", text: "Visual cortex", at: v(-1.4, 76.4, -11.3, cm) },
    ];
    if (!hidden) out.push({ id: "lesion", text: `Lesion: ${path.name}`, at: stage.marker.position.clone(), strong: true });
    return out;
  }
  const out: Spot[] = [];
  for (const side of ["right", "left"] as const) {
    for (const m of workingMuscles(side, gaze)) {
      if (side === "right" && move.effect.strength[m] === 0) continue;
      const mesh = stage.muscles.get(`${MUSCLE_KEY[m]}:${side}`);
      if (!mesh) continue;
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      out.push({ id: `${side}-${m}`, text: `${side === "right" ? "R" : "L"} ${MUSCLE_NAME[m]}`, at: mesh.geometry.boundingSphere!.center.clone() });
    }
  }
  if (!hidden) {
    const lost = MUSCLES.filter((m) => move.effect.strength[m] === 0);
    if (lost.length) {
      const mesh = stage.muscles.get(`${MUSCLE_KEY[lost[0]]}:right`);
      if (mesh?.geometry.boundingSphere) out.push({ id: "para", text: lost.length > 2 ? `Paralysed: ${lost.length} muscles (lavender)` : `Paralysed: ${lost.map((m) => MUSCLE_NAME[m]).join(", ")}`, at: mesh.geometry.boundingSphere.center.clone().add(new Vector3(-1.5 * cm, -1.2 * cm, 0)), strong: true });
    }
  }
  return out;
}

export default function EyesScene(props: Props & { description: string }) {
  const bridge = useRef<SpotBridge>({ spots: [], draw: null });
  const { description, ...rest } = props;
  return (
    <div className="ob-canvas" role="img" aria-label={description} data-labels={props.labels ? "on" : "off"}>
      <Canvas gl={GL} dpr={DPR} camera={{ position: [0, 0, 6], fov: 30 }} style={{ touchAction: "none" }}>
        <Lights />
        <World {...rest} bridge={bridge} />
      </Canvas>
      <SpotLabels bridge={bridge} />
    </div>
  );
}
