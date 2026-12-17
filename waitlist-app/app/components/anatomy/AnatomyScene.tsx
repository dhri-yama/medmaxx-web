"use client";

// The 3D body of the Anatomy tab: one model, every system a lazily loaded layer, male or
// female. Reads and changes the shared store (./state) only; the feed frame around it
// (AnatomyView) draws the caption, rail and loading state.

import "./scene.css";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Sphere, Spherical, Vector3 } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { ENTRIES, entryById, meshesFor, SYSTEMS, viewFor, type Entry, type Sex } from "../../../lib/anatomy/catalog";
import type { View } from "../../../lib/anatomy/types";
import { decodePart, decoderReady, loadManifest, SIZE } from "./models";
import { isVisible, useAnatomy, type Action, type CameraAsk, type CameraRequest, type Pick, type Side, type State } from "./state";
import Labels, { type AnchorOf, type LabelBridge, type LabelItem } from "./Labels";
import { DPR, GL } from "../body/gl";

const FOV = 30;
const ACCENT = new Color("#b9a8f5");
const FLASH: Record<"right" | "wrong" | "answer", Color> = {
  right: new Color("#7fd8a3"),
  wrong: new Color("#ff8a80"),
  answer: new Color("#b9a8f5"),
};
const FLASH_SECONDS = 1.2;
const DEG = Math.PI / 180;

/* ---------- colours: the textbook code, organs in natural tones ---------- */

const SWATCH = Object.fromEntries(SYSTEMS.map((s) => [s.id, s.swatch])) as Record<string, string>;
const ORGAN: Record<string, string> = {
  brain: "#d6a59c",
  cerebellum: "#c88d86",
  spinalcord: "#e3cf96",
  eye: "#eee8de",
  tongue: "#c9706b",
  heart: "#a8343b",
  lung: "#d99491",
  trachea: "#dbc5b1",
  oesophagus: "#c57e6e",
  thymus: "#dcb79c",
  diaphragm: "#a9574e",
  liver: "#84332a",
  gallbladder: "#6e8f4f",
  stomach: "#d2917c",
  spleen: "#7d2f3a",
  pancreas: "#e0b27c",
  duodenum: "#d49c86",
  smallintestine: "#dca28c",
  largeintestine: "#c88c70",
  appendix: "#c88c70",
  kidney: "#913d35",
  adrenal: "#d7a54d",
  rectum: "#ba7761",
  bladder: "#d9b76c",
  prostate: "#ba786e",
  testis: "#e2c1b0",
  uterus: "#c47f86",
  ovary: "#e3b9a2",
  "uterine-tube": "#d59a9c",
  breast: "#e6c2a6",
  "middle-ear": "#e6dcc6",
};
/** Parts take their organ's colour; vessels and valves inside it take the textbook code. */
const PART_COLOUR: Record<string, string> = {
  "right-coronary-artery": SWATCH.artery,
  "left-coronary-artery": SWATCH.artery,
  "hepatic-artery-branches": SWATCH.artery,
  "cardiac-veins": SWATCH.vein,
  "hepatic-veins": SWATCH.vein,
  "portal-vein-branches": "#7d5fc4",
  "intrahepatic-bile-ducts": "#6e8f4f",
  "tricuspid-valve": "#efe3cf",
  "pulmonary-valve": "#efe3cf",
  "mitral-valve": "#efe3cf",
  "aortic-valve": "#efe3cf",
  "internal-capsule": "#efe6d6",
  "cerebral-white-matter": "#efe6d6",
  "ventricles-of-brain": "#8fb8d9",
  "lactiferous-ducts": "#e9d9a8",
  "breast-fat": "#ecd2a2",
  "upper-lobe": "#e3a7a2",
  "middle-lobe": "#c8798c",
  "lower-lobe": "#b8675f",
  sclera: "#f1ece2",
  cornea: "#bfe0ef",
  choroid: "#5a3328",
  "ciliary-body": "#7a4a3a",
  iris: "#6b4a2b",
  lens: "#f3e3a0",
  zonule: "#e8dcc4",
  "anterior-chamber": "#9fd0e6",
  vitreous: "#cfe6ee",
  retina: "#e0735a",
  "tympanic-membrane": "#e8b7a6",
  malleus: "#efe6d2",
  incus: "#e6dcc6",
  stapes: "#f6efe0",
  "auditory-tube": "#d98c8c",
};
/** Parts that wrap the rest of their organ: glassy while the organ is open, so its inside shows. */
const SHELL = new Set(["breast-fat", "sclera", "cornea", "choroid", "vitreous", "anterior-chamber"]);
function colourOf(e: Entry): string {
  if (!e.parent) return ORGAN[e.id] ?? SWATCH[e.system];
  if (PART_COLOUR[e.id]) return PART_COLOUR[e.id];
  // Alternate the organ's tone a little so neighbouring parts (lobes, chambers) read apart.
  const base = new Color(ORGAN[e.parent] ?? SWATCH[e.system]);
  const i = entryById(e.parent)?.parts?.indexOf(e.id) ?? 0;
  return "#" + base.offsetHSL(((i % 3) - 1) * 0.02, 0, ((i % 2) * 2 - 1) * 0.06).getHexString();
}

/* ---------- materials: standard PBR plus a cheap fresnel rim for highlights ---------- */

type Rim = { strength: { value: number }; colour: { value: Color } };

function makeMaterial(e: Entry): { material: MeshStandardMaterial; rim: Rim } {
  const rim: Rim = { strength: { value: 0 }, colour: { value: ACCENT.clone() } };
  const material = new MeshStandardMaterial({
    color: colourOf(e),
    roughness: e.system === "bone" ? 0.72 : e.system === "muscle" ? 0.62 : 0.48,
    metalness: 0,
    side: DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRim = rim.strength;
    shader.uniforms.uRimColor = rim.colour;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uRim;\nuniform vec3 uRimColor;")
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n" +
          "float axsFresnel = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.2);\n" +
          "totalEmissiveRadiance += uRimColor * (uRim * axsFresnel);",
      );
  };
  // Every material produces the same shader source, so they share one compiled program.
  material.customProgramCacheKey = () => "axs-rim-v1";
  return { material, rim };
}

/* ---------- loading: one .bin per layer, built once per session ---------- */

type Part = {
  key: string;
  mesh: Mesh;
  material: MeshStandardMaterial;
  rim: Rim;
  entry: Entry;
  side: Side;
  centre: Vector3;
};

/** Which entry owns each mesh key. */
const OWNER = new Map<string, { entry: Entry; side: Side }>();
for (const e of ENTRIES) for (const m of e.meshes) OWNER.set(m.key, { entry: e, side: m.side });

async function buildLayer(layer: string): Promise<Part[]> {
  const manifest = await loadManifest();
  const info = manifest.layers[layer];
  if (!info) return [];
  const r = await fetch(`/models/body/${layer}.bin`);
  if (!r.ok) throw new Error(`${layer}.bin failed to load`);
  const [bin] = await Promise.all([r.arrayBuffer(), decoderReady()]);
  const parts: Part[] = [];
  for (const p of info.parts) {
    const who = OWNER.get(p.key);
    if (!who) continue;
    const { position, index } = decodePart(bin, p, info.codec);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setIndex(new BufferAttribute(index, 1));
    geometry.computeVertexNormals();
    const centre = new Vector3(...p.centre).multiplyScalar(SIZE);
    geometry.computeBoundingSphere();
    const { material, rim } = makeMaterial(who.entry);
    const mesh = new Mesh(geometry, material);
    // A node group is several separate nodes: remember each vertex's own node centre so
    // growNodes can draw every node larger in place.
    mesh.userData = { id: who.entry.id, side: who.side };
    if (layer === "lymph") mesh.userData.grow = { base: position.slice(), at: nodeCentres(position, index), k: 1 };
    parts.push({ key: p.key, mesh, material, rim, entry: who.entry, side: who.side, centre });
  }
  return parts;
}

/** For each vertex, the centre of the separate node (connected piece) it belongs to. */
function nodeCentres(pos: Float32Array, index: ArrayLike<number>): Float32Array {
  const n = pos.length / 3;
  const parent = new Int32Array(n).map((_, i) => i);
  const root = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  for (let t = 0; t < index.length; t += 3) {
    const a = root(index[t]);
    parent[root(index[t + 1])] = a;
    parent[root(index[t + 2])] = a;
  }
  const sum = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const r = root(i);
    const s = sum.get(r) ?? [0, 0, 0, 0];
    s[0] += pos[i * 3];
    s[1] += pos[i * 3 + 1];
    s[2] += pos[i * 3 + 2];
    s[3]++;
    sum.set(r, s);
  }
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const s = sum.get(root(i))!;
    for (let j = 0; j < 3; j++) out[i * 3 + j] = s[j] / s[3];
  }
  return out;
}

/** Draw lymph nodes up to 3 times their size when the camera is far off, true size up close. */
function growNodes(parts: Part[], distance: number) {
  const k = Math.round(Math.min(3, Math.max(1, distance / 0.6)) * 4) / 4;
  for (const p of parts) {
    const g = p.mesh.userData.grow as { base: Float32Array; at: Float32Array; k: number } | undefined;
    if (!g || g.k === k) continue;
    g.k = k;
    // Zoomed out, the nodes show through the muscles as an overview; up close they sit in depth.
    const over = k >= 2;
    p.mesh.userData.over = over;
    p.material.depthTest = !over;
    p.mesh.renderOrder = over ? 5 : 0;
    const attr = p.mesh.geometry.getAttribute("position") as BufferAttribute;
    const a = attr.array as Float32Array;
    for (let i = 0; i < a.length; i++) a[i] = g.at[i] + (g.base[i] - g.at[i]) * k;
    attr.needsUpdate = true;
    p.mesh.geometry.computeBoundingSphere();
  }
}

const built = new Map<string, Part[]>();
const inflight = new Map<string, Promise<Part[]>>();
function requestLayer(layer: string): Promise<Part[]> {
  const ready = built.get(layer);
  if (ready) return Promise.resolve(ready);
  let job = inflight.get(layer);
  if (!job) {
    job = buildLayer(layer)
      .then((parts) => {
        built.set(layer, parts);
        return parts;
      })
      .finally(() => inflight.delete(layer));
    inflight.set(layer, job);
  }
  return job;
}

/** Layers this state needs on screen. */
function layersFor(s: State): string[] {
  const out = SYSTEMS.filter((x) => s.systems[x.id]).map((x) => x.id as string);
  if (s.sex === "female" && (s.systems.bone || s.systems.organ)) out.push("female");
  if (s.open) out.push(`parts-${s.open}`);
  return out;
}

/* ---------- painting ---------- */

/** region: the focus's region (ghosts outside it are dropped). area: a chosen region with
 *  nothing selected; it stays solid and the rest of the body fades. */
type Look = { focus: Pick | null; ghost: boolean; hover: string | null; flash: string | null; region: string | null; area: string | null; open: string | null };

const matches = (p: Part, pick: Pick | null) => !!pick && p.entry.id === pick.id && (!pick.side || pick.side === p.side);

/** The focused structure keeps its colour with a soft lavender glow and rim; with x-ray the
 *  rest turns see-through so deep structures stay visible. Hover gives a gentler glow. */
function paint(parts: Part[], look: Look) {
  for (const p of parts) {
    const m = p.material;
    const focused = matches(p, look.focus);
    const flashing = p.entry.id === look.flash;
    const hovered = p.entry.id === look.hover && !focused;
    const outside = look.open ? p.entry.parent !== look.open : !look.focus && !!look.area && p.entry.region !== look.area;
    // Inside an open organ: the selected part stays solid and its sibling parts turn glassy, so
    // a chamber or a lobe can be seen within the organ; the organ as a whole stays solid.
    const sibling =
      !!look.open && p.entry.parent === look.open && !focused && (SHELL.has(p.entry.id) || (!!look.focus && look.focus.id !== look.open));
    const ghost = ((look.ghost && !focused && !look.open) || outside || (sibling && (look.ghost || SHELL.has(p.entry.id)))) && !flashing;
    m.emissive.copy(ACCENT);
    m.emissiveIntensity = focused ? 0.06 : hovered ? 0.12 : 0;
    p.rim.colour.value.copy(ACCENT);
    p.rim.strength.value = focused ? 0.7 : hovered ? 0.35 : 0;
    if (m.transparent !== ghost) {
      m.transparent = ghost;
      m.depthWrite = !ghost;
      m.needsUpdate = true;
    }
    // Faint context only, so the void stays void; ghosts outside the focus's region go.
    m.opacity = ghost ? (sibling ? 0.22 : p.entry.system === "bone" ? 0.08 : 0.03) : 1;
    p.mesh.visible = !ghost || !look.region || p.entry.region === look.region;
    p.mesh.userData.pickable = !look.open || p.entry.parent === look.open;
    p.mesh.renderOrder = p.mesh.userData.over ? 5 : ghost ? 1 : 0;
  }
}

function tint(parts: Part[], id: string, colour: Color, k: number) {
  for (const p of parts) {
    if (p.entry.id !== id) continue;
    p.material.emissive.copy(colour);
    p.material.emissiveIntensity = 0.75 * k;
    p.rim.colour.value.copy(colour);
    p.rim.strength.value = 1.1 * k;
  }
}

/* ---------- camera ---------- */

// Unit directions from the target towards the camera. The model faces +Z, its right side on -X.
const DIRS: Record<View, Vector3> = {
  front: new Vector3(0.18, 0.08, 1).normalize(),
  side: new Vector3(-1, 0.08, 0.05).normalize(),
  back: new Vector3(-0.18, 0.1, -1).normalize(),
  base: new Vector3(0.1, -1, 0.35).normalize(),
  top: new Vector3(0, 1, 0.3).normalize(),
};
const START = new Vector3(0.22, 0.05, 1).normalize();
const BODY_RADIUS = SIZE * 1.02;

function fitDistance(radius: number, camera: PerspectiveCamera) {
  const v = (camera.fov * Math.PI) / 180;
  const h = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
  return radius / Math.sin(Math.min(v, h) / 2);
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- the body ---------- */

type Store = { state: State; dispatch: (a: Action) => void };
type Flight = { target: Vector3; position: Vector3 } | null;
type FlashAnim = { id: string; colour: Color; answer: boolean; start: number } | null;

/** Meshes of this sex's body, by entry id and side. */
const keysFor = (e: Entry, sex: Sex) => new Set(meshesFor(e, sex).map((m) => m.key));

function Body({ store, bridge, frameOffset }: { store: Store; bridge: RefObject<LabelBridge>; frameOffset: number }) {
  const { state, dispatch } = store;
  const get = useThree((s) => s.get);
  const [parts, setParts] = useState<Part[]>([]);
  const [hover, setHover] = useState<Pick | null>(null);
  const [flashDone, setFlashDone] = useState<number | null>(null);

  const live = useRef<Part[]>([]);
  const controls = useRef<OrbitControls | null>(null);
  const flight = useRef<Flight>(null);
  const flashAnim = useRef<FlashAnim>(null);
  const look = useRef<Look | null>(null);
  const interacted = useRef(false);
  const hoverKey = useRef("");
  const latest = useRef({ state, dispatch, frameOffset });
  const cameraAt = useRef(state.camera?.at ?? 0);
  const framed = useRef(false);
  const motion = useMemo(() => !reducedMotion(), []);

  useEffect(() => {
    latest.current = { state, dispatch, frameOffset };
  });

  const cam = () => get().camera as PerspectiveCamera;
  const whole = () => fitDistance(BODY_RADIUS * 0.94, cam());
  const autoRotate = () => {
    const c = controls.current;
    if (c) c.autoRotate = motion && !interacted.current && latest.current.state.mode === "explore" && !latest.current.state.selected;
  };

  const fly = (target: Vector3, position: Vector3) => {
    const c = controls.current;
    if (!c) return;
    if (!motion) {
      flight.current = null;
      c.target.copy(target);
      cam().position.copy(position);
      c.update();
    } else flight.current = { target: target.clone(), position: position.clone() };
  };
  /** Fly so `target` sits at the frame's visual centre: the caption covers the lower part, so
   *  the target is lifted by `frameOffset` (a fraction of the view height). */
  const flyDir = (target: Vector3, dir: Vector3, distance: number) => {
    const camera = cam();
    const up = new Vector3(0, 1, 0);
    const right = new Vector3().crossVectors(up, dir).normalize();
    const trueUp = new Vector3().crossVectors(dir, right).normalize();
    const halfH = Math.tan(((camera.fov * Math.PI) / 180) / 2) * distance;
    const aim = target.clone().addScaledVector(trueUp, -halfH * latest.current.frameOffset);
    fly(aim, aim.clone().add(dir.clone().multiplyScalar(distance)));
  };
  const destination = () => {
    const c = controls.current!;
    return flight.current
      ? { target: flight.current.target.clone(), position: flight.current.position.clone() }
      : { target: c.target.clone(), position: cam().position.clone() };
  };

  /** Fly to a structure. Faces it from the front, or the back when it lies behind the body's
   *  midplane; one side of a paired structure is seen a little from that side. */
  const frameStructure = (id: string, side: Side): boolean => {
    const e = entryById(id);
    if (!e) return false;
    const sex = latest.current.state.sex;
    const keys = keysFor(e, sex);
    let mine = live.current.filter((p) => keys.has(p.key));
    if (side) {
      const one = mine.filter((p) => p.side === side);
      if (one.length) mine = one;
    } else if (e.paired) {
      const right = mine.filter((p) => p.side === "right");
      if (right.length) mine = right;
    }
    if (!mine.length) return false; // its layer has not arrived yet
    const pts: Vector3[] = [];
    for (const p of mine) {
      const bs = p.mesh.geometry.boundingSphere!;
      const c = bs.center.clone().add(p.mesh.position);
      pts.push(c.clone().addScalar(bs.radius), c.clone().subScalar(bs.radius));
    }
    const box = new Sphere().setFromPoints(pts);
    const preset = viewFor(id);
    const ear = id === "middle-ear" || e.parent === "middle-ear";
    let dir: Vector3;
    // The middle ear sits deep in the temporal bone: look straight in from that side, slightly
    // from the front, so the eardrum, ossicles and tube line up across the screen.
    if (ear) dir = new Vector3((mine[0].side === "left" ? 1 : -1) * 0.92, 0.18, 0.35).normalize();
    else if (preset) dir = DIRS[preset];
    else {
      // Front or back: compare with everything around it (the arms hang behind the midline,
      // so a fixed plane would show the biceps from behind).
      const r = Math.max(box.radius * 1.5, 0.08);
      let zSum = 0;
      let n = 0;
      for (const p of live.current) {
        if (Math.hypot(p.centre.x - box.center.x, p.centre.y - box.center.y) > r) continue;
        zSum += p.centre.z;
        n++;
      }
      const behind = box.center.z < (n ? zSum / n : 0) - 0.01;
      const lateral = mine[0].side ? (mine[0].side === "right" ? -0.5 : 0.5) : 0.18;
      dir = new Vector3(lateral * (behind ? -1 : 1), 0.08, behind ? -1 : 1).normalize();
    }
    // The eye and its parts are only 24 mm across: let the camera come much closer for them.
    const small = new Set(["eye", "middle-ear"]);
    const floor = small.has(id) || small.has(entryById(id)?.parent ?? "") ? 0.08 : 0.6;
    const distance = Math.min(Math.max(fitDistance(box.radius * 1.4, cam()), floor), whole());
    flyDir(box.center, dir, distance);
    return true;
  };

  /** Fly to frame a whole region from the front (both arms, both legs, the head…). */
  const frameRegion = (region: string): boolean => {
    const mine = live.current.filter((p) => p.entry.region === region);
    if (!mine.length) return false;
    const pts: Vector3[] = [];
    for (const p of mine) {
      const bs = p.mesh.geometry.boundingSphere!;
      const c = bs.center.clone().add(p.mesh.position);
      pts.push(c.clone().addScalar(bs.radius), c.clone().subScalar(bs.radius));
    }
    const box = new Sphere().setFromPoints(pts);
    flyDir(box.center, START, Math.min(Math.max(fitDistance(box.radius * 0.95, cam()), 0.6), whole()));
    return true;
  };
  /** Where the camera rests with nothing selected: the chosen region, or the whole body. */
  const frameRest = () => {
    const region = latest.current.state.region;
    if (region === "all" || !frameRegion(region)) flyDir(new Vector3(), START, whole());
  };

  const focusPick = (): Pick | null => {
    const s = latest.current.state;
    if (s.mode === "quiz-name") return s.quizTarget ? { id: s.quizTarget, side: null } : null;
    return s.mode === "explore" ? s.selected : null;
  };

  // Orbit (drag), pan (right-drag or two fingers), zoom (pinch, or ctrl/⌘ + scroll).
  useEffect(() => {
    const c = new OrbitControls(get().camera, get().gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.12;
    c.rotateSpeed = 0.8;
    c.screenSpacePanning = true;
    c.minDistance = 0.1;
    c.maxDistance = 30;
    c.autoRotateSpeed = 0.5;
    c.addEventListener("start", () => {
      flight.current = null;
      interacted.current = true;
      c.autoRotate = false;
    });
    controls.current = c;
    return () => {
      c.dispose();
      controls.current = null;
    };
  }, [get]);

  // Load the layers the student has switched on (each once per session).
  const wanted = layersFor(state).join(",");
  useEffect(() => {
    let cancelled = false;
    const layers = wanted ? wanted.split(",") : [];
    for (const layer of layers) {
      if (built.has(layer)) continue;
      dispatch({ type: "layer", layer, status: "loading" });
      requestLayer(layer)
        .then(() => {
          if (cancelled) return;
          dispatch({ type: "layer", layer, status: "ready" });
          const all = [...built.values()].flat();
          live.current = all;
          setParts(all);
        })
        .catch((err) => {
          console.warn(`Anatomy layer ${layer} failed to load`, err);
          if (!cancelled) dispatch({ type: "layer", layer, status: "failed" });
        });
    }
    const all = [...built.values()].flat();
    if (all.length !== live.current.length) {
      live.current = all;
      const t = setTimeout(() => !cancelled && setParts(all), 0);
      return () => {
        cancelled = true;
        clearTimeout(t);
      };
    }
    return () => {
      cancelled = true;
    };
  }, [wanted, dispatch]);

  // Frame the whole body once the first layer is in.
  useEffect(() => {
    const c = controls.current;
    if (!parts.length || !c || framed.current) return;
    framed.current = true;
    const camera = cam();
    camera.near = 0.01;
    camera.far = 100;
    camera.updateProjectionMatrix();
    c.target.set(0, 0, 0);
    camera.position.copy(START).multiplyScalar(whole());
    flight.current = null;
    autoRotate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parts]);

  useEffect(() => {
    if (state.mode !== "explore") interacted.current = true;
    autoRotate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.mode]);

  // The feed's signature move: the camera flies to each structure as the student steps to it.
  const selected = state.mode === "explore" ? state.selected : null;
  const selKey = selected ? `${selected.id}:${selected.side}` : "";
  const hasSelection = !!selected;
  // Layers arrive one by one: retry until the selection's own layer is in, then stop.
  const framedKey = useRef("");
  useEffect(() => {
    if (!parts.length || !selected) return;
    const key = `${selKey}:${state.sex}`;
    if (framedKey.current === key) return;
    interacted.current = true;
    autoRotate();
    if (frameStructure(selected.id, selected.side)) framedKey.current = key;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selKey, parts.length, state.sex]);
  // Nothing selected: rest on the chosen region (or the whole body), once its parts are in.
  const restKey = useRef("");
  useEffect(() => {
    if (hasSelection) {
      restKey.current = "";
      return;
    }
    framedKey.current = "";
    if (!parts.length || !framed.current || state.mode !== "explore") return;
    const key = `${state.region}:${state.sex}`;
    if (restKey.current === key) return;
    if (state.region !== "all") {
      interacted.current = true;
      autoRotate();
    }
    frameRest();
    restKey.current = key;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasSelection, state.region, state.sex, parts.length, state.mode]);

  const quizTarget = state.mode === "quiz-name" ? state.quizTarget : null;
  useEffect(() => {
    if (!parts.length || !quizTarget) return;
    frameStructure(quizTarget, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parts.length > 0, quizTarget]);

  const runCamera = (r: CameraRequest) => {
    const origin = new Vector3();
    switch (r.kind) {
      case "view":
        return flyDir(origin, DIRS[r.view], whole());
      case "reset":
        return flyDir(origin, START, whole());
      case "frame": {
        const f = focusPick();
        return f ? frameStructure(f.id, f.side) : frameRest();
      }
      case "zoom": {
        const d = destination();
        const offset = d.position.sub(d.target).multiplyScalar(r.factor);
        const len = Math.min(30, Math.max(0.3, offset.length()));
        return fly(d.target, d.target.clone().add(offset.setLength(len)));
      }
      case "orbit": {
        const d = destination();
        const sph = new Spherical().setFromVector3(d.position.clone().sub(d.target));
        sph.theta += r.yaw;
        sph.phi = Math.min(Math.PI - 0.05, Math.max(0.05, sph.phi - r.pitch));
        return fly(d.target, d.target.clone().add(new Vector3().setFromSpherical(sph)));
      }
    }
  };

  const request = state.camera;
  useEffect(() => {
    const c = controls.current;
    if (!parts.length || !c || !request || request.at === cameraAt.current) return;
    cameraAt.current = request.at;
    interacted.current = true;
    c.autoRotate = false;
    runCamera(request);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parts.length > 0, request]);

  const flash = state.flash;
  useEffect(() => {
    if (!flash) return;
    flashAnim.current = { id: flash.id, colour: FLASH[flash.tone], answer: flash.tone === "answer", start: performance.now() / 1000 };
    const t = setTimeout(() => setFlashDone(flash.at), FLASH_SECONDS * 1000 + 50);
    return () => clearTimeout(t);
  }, [flash]);
  const flashing = flash && flash.at !== flashDone ? flash.id : null;

  // Which meshes are drawn: system on, not hidden, and this sex's version of the structure.
  // An open organ is drawn as its parts once they have arrived.
  const openReady = state.open && state.layers[`parts-${state.open}`] === "ready" ? state.open : null;
  const shown = useMemo(() => {
    const keys = new Set<string>();
    for (const e of ENTRIES) {
      if (!isVisible(state, e) && e.id !== flashing) continue;
      if (e.id === openReady) continue;
      for (const m of meshesFor(e, state.sex)) keys.add(m.key);
    }
    return keys;
  }, [state, flashing, openReady]);

  const focus = state.mode === "quiz-name" ? (quizTarget ? { id: quizTarget, side: null } : null) : selected;
  const ghost = !!focus && (state.xray || state.mode === "quiz-name");
  const hoverId = state.mode === "quiz-name" ? null : hover?.id ?? null;
  const focusId = focus?.id ?? null;
  const focusSide = focus?.side ?? null;
  const area = state.mode === "explore" && !focusId && state.region !== "all" ? state.region : null;
  useEffect(() => {
    const region = focusId ? entryById(focusId)?.region ?? null : null;
    look.current = { focus: focusId ? { id: focusId, side: focusSide } : null, ghost, hover: hoverId, flash: flashing, region, area, open: openReady };
    paint(live.current, look.current);
  }, [parts, focusId, focusSide, ghost, hoverId, flashing, area, openReady]);

  const anchorOf = useMemo<AnchorOf>(() => {
    return (id, side, out) => {
      out.set(0, 0, 0);
      let n = 0;
      for (const p of live.current) {
        if (p.entry.id !== id || (side && p.side !== side) || !p.mesh.parent) continue;
        out.add(p.centre);
        n++;
      }
      if (!n) return false;
      out.divideScalar(n);
      return true;
    };
  }, []);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    const camera = cam();
    const f = flight.current;
    if (f) {
      const k = 1 - Math.exp(-delta * 4.5);
      c.target.lerp(f.target, k);
      camera.position.lerp(f.position, k);
      if (camera.position.distanceTo(f.position) < 0.002 && c.target.distanceTo(f.target) < 0.002) flight.current = null;
    }
    c.update(delta);

    const fa = flashAnim.current;
    if (fa) {
      const t = (performance.now() / 1000 - fa.start) / FLASH_SECONDS;
      if (t >= 1) {
        flashAnim.current = null;
        if (look.current) paint(live.current, look.current);
      } else {
        const k = fa.answer ? Math.abs(Math.sin(t * Math.PI * 2)) : t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88;
        tint(live.current, fa.id, fa.colour, k);
      }
    }

    if (latest.current.state.systems.lymph) growNodes(live.current, camera.position.distanceTo(c.target));

    const draw = bridge.current.draw;
    if (draw) {
      camera.updateMatrixWorld();
      const size = get().size;
      draw(camera, size.width, size.height, anchorOf, 0);
    }
  });

  if (!parts.length) return null;

  const pickOf = (e: ThreeEvent<PointerEvent | MouseEvent>): Pick => {
    const d = e.object.userData as { id: string; side: Side };
    return { id: d.id, side: d.side };
  };
  const setHoverPick = (pick: Pick | null) => {
    const key = pick ? `${pick.id}:${pick.side}` : "";
    if (key === hoverKey.current) return;
    hoverKey.current = key;
    setHover(pick);
    const { state: s, dispatch: d } = latest.current;
    get().gl.domElement.style.cursor = pick && s.mode !== "quiz-name" ? "pointer" : "";
    if (s.mode === "explore" || s.hover) d({ type: "hover", pick: s.mode === "explore" ? pick : null });
  };
  /** Inside an open organ only its parts answer the pointer; taps pass through the faded body. */
  const passThrough = (e: ThreeEvent<PointerEvent | MouseEvent>) => e.object.userData.pickable === false;
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (passThrough(e)) return;
    e.stopPropagation();
    setHoverPick(e.buttons ? null : pickOf(e));
  };
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    const p = pickOf(e);
    if (hoverKey.current === `${p.id}:${p.side}`) setHoverPick(null);
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6 || passThrough(e)) return;
    e.stopPropagation();
    const { state: s, dispatch: d } = latest.current;
    interacted.current = true;
    if (s.mode === "explore") d({ type: "select", pick: pickOf(e) });
    else if (s.mode === "quiz-find") d({ type: "quizPick", pick: pickOf(e) });
  };

  return (
    <group>
      {parts.map((p) =>
        shown.has(p.key) ? <primitive key={p.key} object={p.mesh} onPointerMove={onMove} onPointerOut={onOut} onClick={onClick} /> : null,
      )}
    </group>
  );
}

/** Lights ride with the camera so the body is lit the same way as you orbit. */
function Lights() {
  const rig = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (rig.current) rig.current.quaternion.copy(camera.quaternion);
  });
  return (
    <>
      <hemisphereLight args={["#f6f3ee", "#16120f", 0.8]} />
      <group ref={rig}>
        <directionalLight position={[3, 4, 5]} intensity={1.8} color="#fff4e8" />
        <directionalLight position={[-4, 1, 2]} intensity={0.45} color="#e6e2ff" />
        <directionalLight position={[-2, 2.5, -6]} intensity={1.0} color="#dfe8ff" />
        <directionalLight position={[0, -4, 2]} intensity={0.22} />
      </group>
    </>
  );
}

/* ---------- the viewer ---------- */

const sideText = (s: Side) => (s ? ` (${s})` : "");

export default function AnatomyScene({ frameOffset = 0 }: { frameOffset?: number }) {
  const store = useAnatomy();
  const { state, dispatch, feed } = store;
  const wrap = useRef<HTMLDivElement>(null);
  const bridge = useRef<LabelBridge>({ draw: null, pointer: null });
  const down = useRef({ x: 0, y: 0 });
  const instructions = useId();

  const { mode, labels, selected, hover } = state;
  const items = useMemo<LabelItem[]>(() => {
    if (mode !== "explore" || labels === "off") return [];
    const sidesOf = (e: Entry, side: Side): Side[] => (e.paired ? (side ? [side] : ["right", "left"]) : [null]);
    const make = (e: Entry, side: Side, pinned: boolean, named: Side = side): LabelItem => ({
      key: `${pinned ? "p" : "a"}${e.id}:${side}`,
      id: e.id,
      side,
      text: e.name + sideText(named),
      pinned,
    });
    const out: LabelItem[] = [];
    const sel = selected ? entryById(selected.id) : undefined;
    // One pinned label: the tapped side, or the right one of a pair.
    if (sel && selected) out.push(make(sel, sel.paired ? selected.side ?? "right" : null, true, selected.side));
    if (labels === "all")
      for (const e of feed) {
        if (e.id === sel?.id) continue;
        for (const side of sidesOf(e, null)) out.push(make(e, side, false));
      }
    return out;
  }, [mode, labels, selected, feed]);

  const hoverEntry = hover ? entryById(hover.id) : undefined;
  const hoverText = mode === "explore" && hoverEntry && !(selected?.id === hover?.id && labels !== "off") ? hoverEntry.name + sideText(hover!.side) : null;

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    let request: CameraAsk | null = null;
    const orbit = (yaw: number, pitch: number) => ({ kind: "orbit" as const, yaw, pitch });
    const zoom = (factor: number) => ({ kind: "zoom" as const, factor });
    switch (e.key) {
      case "ArrowLeft":
        request = orbit(15 * DEG, 0);
        break;
      case "ArrowRight":
        request = orbit(-15 * DEG, 0);
        break;
      case "ArrowUp":
        if (e.shiftKey) request = orbit(0, 10 * DEG);
        break;
      case "ArrowDown":
        if (e.shiftKey) request = orbit(0, -10 * DEG);
        break;
      case "+":
      case "=":
        request = zoom(0.8);
        break;
      case "-":
      case "_":
        request = zoom(1.25);
        break;
      case "Home":
        request = { kind: "reset" };
        break;
    }
    if (!request) return;
    e.preventDefault();
    e.stopPropagation();
    dispatch({ type: "camera", request });
  };

  return (
    <div
      ref={wrap}
      className="axs-root"
      tabIndex={0}
      role="application"
      aria-roledescription="3D model"
      aria-label={`3D ${state.sex} body. Up and down arrows step through structures, left and right turn the body.`}
      aria-describedby={instructions}
      onKeyDown={onKeyDown}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        bridge.current.pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      }}
      onPointerLeave={() => {
        bridge.current.pointer = null;
      }}
    >
      <p id={instructions} className="axs-sr">
        Up and down arrows step to the previous or next structure. Left and right arrows turn the body, Shift with up or
        down tilts it, plus and minus zoom, Home resets the view. Every structure is also listed under Browse, which is the
        easiest way to choose one with a screen reader.
      </p>
      <Canvas
        gl={GL}
        dpr={DPR}
        camera={{ position: [0, 0, 8], fov: FOV }}
        onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
        onPointerMissed={(e) => {
          const moved = Math.abs(e.clientX - down.current.x) + Math.abs(e.clientY - down.current.y);
          if (e.type === "click" && moved < 6 && state.mode === "explore" && state.selected) dispatch({ type: "select", pick: null });
        }}
        style={{ touchAction: "none" }}
      >
        <Lights />
        <Body store={store} bridge={bridge} frameOffset={frameOffset} />
      </Canvas>
      <Labels items={items} hoverText={hoverText} bridge={bridge} />
    </div>
  );
}
