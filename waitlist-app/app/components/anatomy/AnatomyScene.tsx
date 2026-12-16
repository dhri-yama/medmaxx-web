"use client";

// The 3D viewer of the Anatomy tab. Reads and changes the shared store (./state) only;
// the shell imports it with dynamic(..., { ssr: false }) and draws the loading overlay.

import "./scene.css";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Sphere,
  Spherical,
  Vector3,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Structure, View } from "../../../lib/anatomy/types";
import { loadManifest, SIZE } from "./models";
import { isVisible, useAnatomy, type Action, type CameraAsk, type CameraRequest, type ModelName, type Pick, type Side, type State } from "./state";
import Labels, { type AnchorOf, type LabelBridge, type LabelItem } from "./Labels";

const FOV = 32;
const ACCENT = new Color("#b9a8f5");
const FLASH: Record<"right" | "wrong" | "answer", Color> = {
  right: new Color("#7fd8a3"),
  wrong: new Color("#ff8a80"),
  answer: new Color("#b9a8f5"),
};
const FLASH_SECONDS = 1.2;
const DEG = Math.PI / 180;

/* ---------- colours: ivory bone, organs in muted natural tones ---------- */

const BONE = "#e6dcc6";
const ORGAN: Record<string, string> = {
  brain: "#d6a59c",
  cerebellum: "#c88d86",
  eye: "#eee8de",
  tongue: "#c9706b",
  spinalcord: "#e3cf96",
  heart: "#a8343b",
  aorta: "#c2453a",
  lung: "#d99491",
  trachea: "#dbc5b1",
  oesophagus: "#c57e6e",
  thymus: "#dcb79c",
  diaphragm: "#a9574e",
  liver: "#84332a",
  gallbladder: "#6e8f4f",
  stomach: "#d2917c",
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
};
const colourOf = (s: Structure) => (s.system === "bone" ? BONE : ORGAN[s.id] ?? "#c97a6d");

/* ---------- materials: standard PBR plus a cheap fresnel rim for highlights ---------- */

type Rim = { strength: { value: number }; colour: { value: Color } };

function makeMaterial(s: Structure): { material: MeshStandardMaterial; rim: Rim } {
  const rim: Rim = { strength: { value: 0 }, colour: { value: ACCENT.clone() } };
  const material = new MeshStandardMaterial({
    color: colourOf(s),
    roughness: s.system === "bone" ? 0.72 : 0.5,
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

/* ---------- loading ---------- */

type Part = {
  mesh: Mesh;
  material: MeshStandardMaterial;
  rim: Rim;
  index: number;
  side: Side;
  centre: Vector3;
};

type Model = {
  name: ModelName;
  parts: Part[];
  bounds: Sphere;
  /** parts by `${index}:${side}` (side "null" for unpaired) */
  groups: Map<string, Part[]>;
};

const groupKey = (index: number, side: Side) => `${index}:${side}`;

async function fetchBin(name: ModelName, expected: number, onProgress: (p: number) => void): Promise<ArrayBuffer> {
  const r = await fetch(`/models/${name}.bin`);
  if (!r.ok) throw new Error(`${name}.bin failed to load`);
  // The manifest's byte count is the decoded size; Content-Length may be the compressed one.
  const total = expected || Number(r.headers.get("Content-Length")) || 0;
  if (!r.body || !total) {
    const buf = await r.arrayBuffer();
    onProgress(1);
    return buf;
  }
  const reader = r.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    onProgress(Math.min(0.99, received / total));
  }
  const out = new Uint8Array(received);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.byteLength;
  }
  onProgress(1);
  return out.buffer;
}

async function buildModel(name: ModelName, structures: Structure[], onProgress: (p: number) => void): Promise<Model> {
  const manifest = await loadManifest(name);
  const bin = await fetchBin(name, manifest.bytes, onProgress);

  const owner = new Map<string, { index: number; side: Side }>();
  structures.forEach((s, i) =>
    s.parts.forEach((fma, j) => owner.set(fma, { index: i, side: s.paired ? (j === 0 ? "right" : "left") : null })),
  );

  const k = SIZE[name] / 32767;
  const parts: Part[] = [];
  const groups = new Map<string, Part[]>();
  for (const p of manifest.parts) {
    const who = owner.get(p.fma);
    if (!who) continue;
    const q = new Int16Array(bin, p.positions, p.vertices * 3);
    const position = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) position[i] = q[i] * k;
    const index = p.wide ? new Uint32Array(bin, p.indices, p.indexCount) : new Uint16Array(bin, p.indices, p.indexCount);

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(position, 3));
    geometry.setIndex(new BufferAttribute(index, 1));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();

    const { material, rim } = makeMaterial(structures[who.index]);
    const mesh = new Mesh(geometry, material);
    mesh.userData = { index: who.index, side: who.side };
    const centre = new Vector3(...p.centre).multiplyScalar(SIZE[name]);
    const part: Part = { mesh, material, rim, index: who.index, side: who.side, centre };
    parts.push(part);
    const key = groupKey(who.index, who.side);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(part);
  }
  // The real bounding sphere, centred on the origin the camera orbits.
  let radius = 0;
  for (const p of parts) {
    const bs = p.mesh.geometry.boundingSphere!;
    radius = Math.max(radius, bs.center.length() + bs.radius);
  }
  return { name, parts, bounds: new Sphere(new Vector3(), radius), groups };
}

// Built models are kept for the session (switching back is instant); one download at a time.
const built = new Map<ModelName, Model>();
const inflight = new Map<ModelName, { promise: Promise<Model>; listeners: Set<(p: number) => void> }>();

function requestModel(name: ModelName, structures: Structure[], onProgress: (p: number) => void) {
  let job = inflight.get(name);
  if (!job) {
    const listeners = new Set<(p: number) => void>();
    const promise = buildModel(name, structures, (p) => listeners.forEach((l) => l(p)))
      .then((m) => {
        built.set(name, m);
        return m;
      })
      .finally(() => inflight.delete(name));
    job = { promise, listeners };
    inflight.set(name, job);
  }
  const { listeners } = job;
  listeners.add(onProgress);
  return { promise: job.promise, cancel: () => listeners.delete(onProgress) };
}

/* ---------- painting ---------- */

type Look = { focus: Pick | null; ghost: boolean; hover: number; flash: number };

const matches = (p: Part, pick: Pick | null) => !!pick && p.index === pick.index && (!pick.side || pick.side === p.side);

/** Focused structure keeps its colour with a soft lavender glow and rim; with x-ray the rest
 *  turns see-through so deep structures stay visible. Hover gives a gentler glow. */
function paint(model: Model, structures: Structure[], look: Look) {
  for (const p of model.parts) {
    const m = p.material;
    const focused = matches(p, look.focus);
    const flashing = p.index === look.flash;
    const hovered = p.index === look.hover && !focused;
    const ghost = look.ghost && !focused && !flashing;
    m.emissive.copy(ACCENT);
    m.emissiveIntensity = focused ? 0.14 : hovered ? 0.2 : 0;
    p.rim.colour.value.copy(ACCENT);
    p.rim.strength.value = focused ? 0.85 : hovered ? 0.4 : 0;
    const opacity = ghost ? (structures[p.index].system === "bone" ? 0.16 : 0.12) : 1;
    if (m.transparent !== ghost) {
      m.transparent = ghost;
      m.depthWrite = !ghost;
      m.needsUpdate = true;
    }
    m.opacity = opacity;
    p.mesh.renderOrder = ghost ? 1 : 0;
  }
}

/** Quiz flash: tint one structure with strength k (0..1). */
function tint(model: Model, index: number, colour: Color, k: number) {
  for (const p of model.parts) {
    if (p.index !== index) continue;
    p.material.emissive.copy(colour);
    p.material.emissiveIntensity = 0.75 * k;
    p.rim.colour.value.copy(colour);
    p.rim.strength.value = 1.1 * k;
  }
}

/* ---------- camera ---------- */

// Unit directions from the target towards the camera. The model faces +Z, its right side on -X.
const DIRS: Record<View, Vector3> = {
  front: new Vector3(0.28, 0.12, 1).normalize(),
  side: new Vector3(-1, 0.08, 0.05).normalize(),
  back: new Vector3(0, 0.15, -1).normalize(),
  base: new Vector3(0.1, -1, 0.35).normalize(),
  top: new Vector3(0, 1, 0.3).normalize(),
};
const START = new Vector3(0.55, 0.15, 1).normalize();

function fitDistance(radius: number, camera: PerspectiveCamera) {
  const v = (camera.fov * Math.PI) / 180;
  const h = 2 * Math.atan(Math.tan(v / 2) * camera.aspect);
  return radius / Math.sin(Math.min(v, h) / 2);
}

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- the model ---------- */

type Store = { state: State; dispatch: (a: Action) => void; structures: Structure[] };
type Flight = { target: Vector3; position: Vector3 } | null;
type FlashAnim = { index: number; colour: Color; answer: boolean; start: number } | null;

function Anatomy({ store, bridge }: { store: Store; bridge: RefObject<LabelBridge> }) {
  const { state, dispatch, structures } = store;
  const name = state.model;
  const get = useThree((s) => s.get);
  const [model, setModel] = useState<Model | null>(null);
  const [hover, setHover] = useState<Pick | null>(null);
  const [flashDone, setFlashDone] = useState<number | null>(null);

  // three.js objects are changed in place, so effects and the frame loop reach them via refs.
  const live = useRef<Model | null>(null);
  const controls = useRef<OrbitControls | null>(null);
  const flight = useRef<Flight>(null);
  const spread = useRef(0);
  const flashAnim = useRef<FlashAnim>(null);
  const look = useRef<Look | null>(null);
  const interacted = useRef(false);
  const hoverKey = useRef("");
  const latest = useRef({ state, dispatch });
  const cameraAt = useRef(state.camera?.at ?? 0);
  const motion = useMemo(() => !reducedMotion(), []);

  useEffect(() => {
    latest.current = { state, dispatch };
  });

  const cam = () => get().camera as PerspectiveCamera;
  const whole = () => (live.current ? fitDistance(live.current.bounds.radius * 0.92, cam()) : 8);
  const autoRotate = () => {
    const c = controls.current;
    if (c) c.autoRotate = motion && !interacted.current && latest.current.state.mode === "explore";
  };

  /** Move the camera (animated, or at once when the user prefers reduced motion). */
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
  const flyDir = (target: Vector3, dir: Vector3, distance: number) =>
    fly(target, target.clone().add(dir.clone().multiplyScalar(distance)));
  /** Where the camera is going (or is), so repeated key presses add up. */
  const destination = () => {
    const c = controls.current!;
    return flight.current
      ? { target: flight.current.target.clone(), position: flight.current.position.clone() }
      : { target: c.target.clone(), position: cam().position.clone() };
  };

  /** Fly to a structure: the skull stays whole in view and turns the bone to face you;
   *  in the body the camera gets close. Structure.view presets win for deep structures. */
  const frameStructure = (index: number, side: Side) => {
    const m = live.current;
    if (!m) return;
    const s = structures[index];
    let mine = m.parts.filter((p) => p.index === index);
    if (m.name === "body" && side) {
      const one = mine.filter((p) => p.side === side);
      if (one.length) mine = one;
    }
    if (!mine.length) return;
    const pts: Vector3[] = [];
    for (const p of mine) {
      const bs = p.mesh.geometry.boundingSphere!;
      pts.push(bs.center.clone().addScalar(bs.radius), bs.center.clone().subScalar(bs.radius));
    }
    const box = new Sphere().setFromPoints(pts);

    let dir: Vector3;
    if (s.view) dir = DIRS[s.view];
    else if (m.name === "skull") {
      const c = box.center.clone();
      if (side) c.x = (side === "right" ? -1 : 1) * Math.abs(c.x);
      c.y *= 0.4;
      dir = c.length() < 0.25 ? DIRS.front : c.normalize().add(new Vector3(0, 0.15, 0.25)).normalize();
    } else if (side && s.system === "bone") {
      dir = new Vector3(side === "right" ? -0.45 : 0.45, 0.1, 1).normalize();
    } else dir = DIRS.front;

    const distance =
      m.name === "skull"
        ? Math.max(fitDistance(box.radius * 1.4, cam()), whole() * 0.62)
        : Math.max(fitDistance(box.radius * 1.3, cam()), 1.1);
    flyDir(m.name === "skull" ? box.center.clone().multiplyScalar(0.5) : box.center, dir, distance);
  };

  const focusPick = (): Pick | null => {
    const s = latest.current.state;
    if (s.mode === "quiz-name") return s.quizTarget == null ? null : { index: s.quizTarget, side: null };
    return s.mode === "explore" ? s.selected : null;
  };

  // Orbit (drag), pan (right-drag or two fingers), zoom (pinch, or ctrl/⌘ + scroll).
  useEffect(() => {
    const c = new OrbitControls(get().camera, get().gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.12;
    c.rotateSpeed = 0.8;
    c.screenSpacePanning = true;
    c.minDistance = 0.4;
    c.maxDistance = 30;
    c.autoRotateSpeed = 0.6;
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

  // Load (or reuse) the model, reporting progress to the store.
  useEffect(() => {
    let cancelled = false;
    const ready = built.get(name);
    if (ready) {
      live.current = ready;
      const t = setTimeout(() => {
        if (cancelled) return;
        setModel(ready);
        dispatch({ type: "progress", progress: 1 });
        dispatch({ type: "status", status: "ready" });
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(t);
      };
    }
    dispatch({ type: "status", status: "loading" });
    dispatch({ type: "progress", progress: 0 });
    let step = 0;
    const job = requestModel(name, structures, (p) => {
      const s = Math.floor(p * 50);
      if (s === step || cancelled) return;
      step = s;
      dispatch({ type: "progress", progress: p });
    });
    job.promise
      .then((m) => {
        if (cancelled) return;
        live.current = m;
        setModel(m);
        dispatch({ type: "progress", progress: 1 });
        dispatch({ type: "status", status: "ready" });
      })
      .catch((err) => {
        console.warn("Anatomy model failed to load", err);
        if (!cancelled) dispatch({ type: "status", status: "failed" });
      });
    return () => {
      cancelled = true;
      job.cancel();
    };
    // load when the model changes (this component is keyed by model)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  // Frame the whole model when it loads.
  useEffect(() => {
    const c = controls.current;
    if (!model || !c) return;
    const camera = cam();
    camera.near = 0.01;
    camera.far = 100;
    camera.updateProjectionMatrix();
    c.target.set(0, 0, 0);
    camera.position.copy(START).multiplyScalar(whole());
    flight.current = null;
    for (const p of model.parts) p.mesh.position.set(0, 0, 0);
    spread.current = 0;
    autoRotate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model]);

  // Auto-rotate only in explore, before the first interaction.
  useEffect(() => {
    if (state.mode !== "explore") interacted.current = true;
    autoRotate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.mode]);

  // Fly to the selected structure.
  const selected = state.mode === "explore" ? state.selected : null;
  useEffect(() => {
    if (!model || !selected) return;
    interacted.current = true;
    autoRotate();
    frameStructure(selected.index, selected.side);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, selected]);

  // "Name it" quiz: frame the structure being asked about.
  const quizTarget = state.mode === "quiz-name" ? state.quizTarget : null;
  useEffect(() => {
    if (!model || quizTarget == null) return;
    frameStructure(quizTarget, null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, quizTarget]);

  const runCamera = (r: CameraRequest) => {
    const origin = new Vector3();
    switch (r.kind) {
      case "view":
        return flyDir(origin, DIRS[r.view], whole());
      case "reset":
        return flyDir(origin, START, whole());
      case "frame": {
        const f = focusPick();
        return f ? frameStructure(f.index, f.side) : flyDir(origin, START, whole());
      }
      case "zoom": {
        const d = destination();
        const offset = d.position.sub(d.target).multiplyScalar(r.factor);
        const len = Math.min(30, Math.max(0.4, offset.length()));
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

  // Camera requests from the toolbar, shortcuts and keyboard.
  const request = state.camera;
  useEffect(() => {
    const c = controls.current;
    if (!model || !c || !request || request.at === cameraAt.current) return;
    cameraAt.current = request.at;
    interacted.current = true;
    c.autoRotate = false;
    runCamera(request);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, request]);


  // Quiz feedback flashes: tint for ~1.2 s (the answer pulses twice), then restore.
  const flash = state.flash;
  useEffect(() => {
    if (!flash) return;
    flashAnim.current = {
      index: flash.index,
      colour: FLASH[flash.tone],
      answer: flash.tone === "answer",
      start: performance.now() / 1000,
    };
    const t = setTimeout(() => setFlashDone(flash.at), FLASH_SECONDS * 1000 + 50);
    return () => clearTimeout(t);
  }, [flash]);
  const flashing = flash && flash.at !== flashDone ? flash.index : -1;

  // Visibility: hidden structures are unmounted so raycasts skip them.
  const visible = structures.map((_, i) => isVisible(state, i) || i === flashing);
  const visibleKey = visible.map((v) => (v ? 1 : 0)).join("");

  // Materials only change when what they show changes.
  const focus = state.mode === "quiz-name" ? (quizTarget == null ? null : { index: quizTarget, side: null }) : selected;
  const ghost = !!focus && (state.xray || state.mode === "quiz-name");
  const hoverIndex = state.mode === "quiz-name" ? -1 : hover?.index ?? -1;
  const focusIndex = focus?.index ?? -1;
  const focusSide = focus?.side ?? null;
  useEffect(() => {
    if (!live.current) return;
    look.current = {
      focus: focusIndex < 0 ? null : { index: focusIndex, side: focusSide },
      ghost,
      hover: hoverIndex,
      flash: flashing,
    };
    paint(live.current, structures, look.current);
  }, [model, structures, focusIndex, focusSide, ghost, hoverIndex, flashing, visibleKey]);

  const anchorOf = useMemo<AnchorOf>(() => {
    return (index, side, out) => {
      const m = live.current;
      const parts = m?.groups.get(groupKey(index, side));
      if (!parts) return false;
      out.set(0, 0, 0);
      let n = 0;
      for (const p of parts) {
        if (!p.mesh.parent) continue; // not drawn
        out.add(p.centre).add(p.mesh.position);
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
      const k = 1 - Math.exp(-delta * 5);
      c.target.lerp(f.target, k);
      camera.position.lerp(f.position, k);
      if (camera.position.distanceTo(f.position) < 0.002 && c.target.distanceTo(f.target) < 0.002) flight.current = null;
    }
    c.update(delta);

    const m = live.current;
    if (!m) return;
    const s = latest.current.state;

    // Pull apart (skull only).
    const want = m.name === "skull" && s.explode ? 1 : 0;
    if (spread.current !== want) {
      spread.current = motion ? spread.current + (want - spread.current) * (1 - Math.exp(-delta * 6)) : want;
      if (Math.abs(spread.current - want) < 0.0005) spread.current = want;
      for (const p of m.parts) p.mesh.position.copy(p.centre).multiplyScalar(spread.current * 0.5);
    }

    // Flash tint.
    const fa = flashAnim.current;
    if (fa) {
      const t = (performance.now() / 1000 - fa.start) / FLASH_SECONDS;
      if (t >= 1) {
        flashAnim.current = null;
        if (look.current) paint(m, structures, look.current);
      } else {
        const k = fa.answer ? Math.abs(Math.sin(t * Math.PI * 2)) : t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88;
        tint(m, fa.index, fa.colour, k);
      }
    }

    // Labels follow the model.
    const draw = bridge.current.draw;
    if (draw) {
      camera.updateMatrixWorld();
      const size = get().size;
      draw(camera, size.width, size.height, anchorOf, spread.current);
    }
  });

  if (!model) return null;

  const pickOf = (e: ThreeEvent<PointerEvent | MouseEvent>): Pick => {
    const d = e.object.userData as { index: number; side: Side };
    return { index: d.index, side: d.side };
  };
  const setHoverPick = (pick: Pick | null) => {
    const key = pick ? groupKey(pick.index, pick.side) : "";
    if (key === hoverKey.current) return;
    hoverKey.current = key;
    setHover(pick);
    const { state: s, dispatch: d } = latest.current;
    get().gl.domElement.style.cursor = pick && s.mode !== "quiz-name" ? "pointer" : "";
    if (s.mode === "explore" || s.hover) d({ type: "hover", pick: s.mode === "explore" ? pick : null });
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoverPick(e.buttons ? null : pickOf(e));
  };
  const onOut = (e: ThreeEvent<PointerEvent>) => {
    const p = pickOf(e);
    if (hoverKey.current === groupKey(p.index, p.side)) setHoverPick(null);
  };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return;
    e.stopPropagation();
    const { state: s, dispatch: d } = latest.current;
    interacted.current = true;
    if (s.mode === "explore") d({ type: "select", pick: pickOf(e) });
    else if (s.mode === "quiz-find") d({ type: "quizPick", pick: pickOf(e) });
  };

  return (
    <group>
      {model.parts.map((p, i) =>
        visible[p.index] ? (
          <primitive key={i} object={p.mesh} onPointerMove={onMove} onPointerOut={onOut} onClick={onClick} />
        ) : null,
      )}
    </group>
  );
}

/** Lights ride with the camera so the model is always lit the same way as you orbit:
 *  a warm key from upper right, a cool rim from behind, a soft fill and a hemisphere. */
function Lights() {
  const rig = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (rig.current) rig.current.quaternion.copy(camera.quaternion);
  });
  return (
    <>
      <hemisphereLight args={["#f4f0ff", "#1c1614", 0.75]} />
      <group ref={rig}>
        <directionalLight position={[3, 4, 5]} intensity={1.7} color="#fff3e6" />
        <directionalLight position={[-4, 1, 2]} intensity={0.45} color="#c9bfff" />
        <directionalLight position={[-2, 2.5, -6]} intensity={1.15} color="#a9c4ff" />
        <directionalLight position={[2, -3, -4]} intensity={0.5} color="#b9a8f5" />
        <directionalLight position={[0, -4, 2]} intensity={0.2} />
      </group>
    </>
  );
}

/* ---------- the viewer ---------- */

const sideText = (s: Side) => (s ? ` (${s})` : "");

export default function AnatomyScene() {
  const store = useAnatomy();
  const { state, dispatch, structures } = store;
  const wrap = useRef<HTMLDivElement>(null);
  const bridge = useRef<LabelBridge>({ draw: null, pointer: null });
  const down = useRef({ x: 0, y: 0 });
  const instructions = useId();

  // Plain scrolling moves the page; ctrl/⌘ + scroll (and trackpad pinch) zooms the model.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const gate = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) e.stopPropagation();
    };
    el.addEventListener("wheel", gate, { capture: true });
    return () => el.removeEventListener("wheel", gate, { capture: true });
  }, []);

  // Labels: none in quiz modes; pinned label for the selection; or every visible structure.
  const { model, mode, labels, selected, hidden, systems, hover } = state;
  const items = useMemo<LabelItem[]>(() => {
    if (mode !== "explore" || labels === "off") return [];
    const sidesOf = (st: Structure, side: Side): Side[] => (st.paired ? (side ? [side] : ["right", "left"]) : [null]);
    const make = (index: number, side: Side, pinned: boolean): LabelItem => ({
      key: `${pinned ? "p" : "a"}${groupKey(index, side)}`,
      index,
      side,
      text: structures[index].name + sideText(side),
      pinned,
    });
    const out: LabelItem[] = [];
    const sel = selected && structures[selected.index] ? selected : null;
    if (sel) for (const side of sidesOf(structures[sel.index], sel.side)) out.push(make(sel.index, side, true));
    if (labels === "all") {
      const vis = { model, hidden, systems } as State;
      structures.forEach((st, i) => {
        if (!isVisible(vis, i)) return;
        for (const side of sidesOf(st, null)) {
          if (sel && sel.index === i && (!sel.side || sel.side === side)) continue;
          out.push(make(i, side, false));
        }
      });
    }
    return out;
  }, [mode, labels, selected, model, hidden, systems, structures]);

  const hoverText =
    mode === "explore" && hover && structures[hover.index] && !(selected?.index === hover.index && labels !== "off")
      ? structures[hover.index].name + sideText(hover.side)
      : null;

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
        request = orbit(0, 10 * DEG);
        break;
      case "ArrowDown":
        request = orbit(0, -10 * DEG);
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
      aria-label={`3D ${model === "skull" ? "skull" : "body"} model. Use arrow keys to turn, plus and minus to zoom.`}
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
        Left and right arrows turn the model, up and down arrows tilt it, plus and minus zoom, Home resets the view.
        Drag to rotate, pinch or hold Control or Command and scroll to zoom. Every structure is also listed in the
        structure list, which is the easiest way to choose one with a keyboard or screen reader.
      </p>
      <Canvas
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 8], fov: FOV }}
        onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
        onPointerMissed={(e) => {
          // A tap on empty space clears the choice; the end of a drag does not.
          const moved = Math.abs(e.clientX - down.current.x) + Math.abs(e.clientY - down.current.y);
          if (e.type === "click" && moved < 6 && state.mode === "explore" && state.selected)
            dispatch({ type: "select", pick: null });
        }}
        style={{ touchAction: "none" }}
      >
        <Lights />
        <Anatomy key={model} store={store} bridge={bridge} />
      </Canvas>
      <Labels items={items} hoverText={hoverText} bridge={bridge} />
    </div>
  );
}
