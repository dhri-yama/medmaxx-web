"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { BufferGeometry, Color, Float32BufferAttribute, Group, Points, ShaderMaterial, Vector3 } from "three";
import { BONES, type View } from "../../../lib/anatomy/skull";

const FOV = 30;
const SIZE = 1.35; // half the skull's longest side, in scene units

/* ---------- the dotted skull: each dot knows which bone it belongs to ---------- */

type Manifest = { count: number; parts: { fma: string; start: number; count: number }[] };

export type Pick = { bone: number; side: "right" | "left" | null };

type Skull = {
  geometry: BufferGeometry;
  /** dot index -> bone index and side */
  pick: (index: number) => Pick;
  /** centre of each bone, for turning it towards the viewer */
  centres: Vector3[];
};

const boneOfFma = new Map<string, { bone: number; side: Pick["side"] }>();
BONES.forEach((b, i) =>
  b.parts.forEach((fma, j) => boneOfFma.set(fma, { bone: i, side: b.paired ? (j === 0 ? "right" : "left") : null })),
);

async function loadSkull(): Promise<Skull> {
  const [manifest, bin] = await Promise.all([
    fetch("/models/skull.json").then((r) => {
      if (!r.ok) throw new Error("skull.json failed to load");
      return r.json() as Promise<Manifest>;
    }),
    fetch("/models/skull.bin").then((r) => {
      if (!r.ok) throw new Error("skull.bin failed to load");
      return r.arrayBuffer();
    }),
  ]);
  const n = manifest.count;
  const pos16 = new Int16Array(bin, 0, n * 3);
  const nrm8 = new Int8Array(bin, n * 6, n * 3);

  const position = new Float32Array(n * 3);
  const normal = new Float32Array(n * 3);
  const part = new Float32Array(n);
  const centre = new Float32Array(n * 3);
  const phase = new Float32Array(n);
  for (let i = 0; i < n * 3; i++) {
    position[i] = (pos16[i] / 32767) * SIZE;
    normal[i] = nrm8[i] / 127;
  }

  const sums = BONES.map(() => ({ v: new Vector3(), n: 0 }));
  manifest.parts.forEach((p) => {
    const b = boneOfFma.get(p.fma);
    if (!b) return;
    for (let i = p.start; i < p.start + p.count; i++) {
      part[i] = b.bone;
      sums[b.bone].v.add(new Vector3(position[i * 3], position[i * 3 + 1], position[i * 3 + 2]));
      sums[b.bone].n++;
    }
  });
  const centres = sums.map((s) => s.v.divideScalar(Math.max(s.n, 1)));

  // Each side of a paired bone gets its own centre for the explode effect.
  manifest.parts.forEach((p) => {
    const c = new Vector3();
    for (let i = p.start; i < p.start + p.count; i++) c.add(new Vector3(position[i * 3], position[i * 3 + 1], position[i * 3 + 2]));
    c.divideScalar(p.count);
    for (let i = p.start; i < p.start + p.count; i++) {
      centre.set([c.x, c.y, c.z], i * 3);
      phase[i] = Math.random();
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("normal", new Float32BufferAttribute(normal, 3));
  geometry.setAttribute("aPart", new Float32BufferAttribute(part, 1));
  geometry.setAttribute("aCentre", new Float32BufferAttribute(centre, 3));
  geometry.setAttribute("aPhase", new Float32BufferAttribute(phase, 1));
  geometry.computeBoundingSphere();

  const pick = (index: number): Pick => {
    const k = manifest.parts.findIndex((p) => index >= p.start && index < p.start + p.count);
    const fma = manifest.parts[k]?.fma;
    const b = fma ? boneOfFma.get(fma) : undefined;
    return b ? { bone: b.bone, side: b.side } : { bone: -1, side: null };
  };
  return { geometry, pick, centres };
}

/* ---------- dot material: same look as the home page hands, plus highlight and explode ---------- */

const vertexShader = /* glsl */ `
  attribute float aPart;
  attribute float aPhase;
  attribute vec3 aCentre;
  uniform float uSize;
  uniform float uPx;
  uniform float uTime;
  uniform float uShimmer;
  uniform float uHover;
  uniform float uSelected;
  uniform float uExplode;
  varying float vLight;
  varying float vBack;
  varying float vState; // 0 normal, 1 hovered, 2 selected, 3 dimmed
  void main() {
    vec3 n = normalize(normalMatrix * normal);
    vec3 lightDir = normalize(vec3(0.5, 0.8, 0.7));
    float diffuse = max(dot(n, lightDir), 0.0);
    float rim = pow(1.0 - max(n.z, 0.0), 2.0);
    vLight = 0.3 + 0.7 * diffuse + 0.35 * rim;
    vBack = step(n.z, 0.0);

    bool isSel = abs(aPart - uSelected) < 0.5;
    bool isHover = abs(aPart - uHover) < 0.5;
    vState = isSel ? 2.0 : (isHover ? 1.0 : (uSelected > -0.5 ? 3.0 : 0.0));

    vec3 p = position + aCentre * uExplode * 0.45;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float pulse = 1.0 + uShimmer * 0.25 * sin(uTime * 1.6 + aPhase * 6.2831);
    float grow = isSel ? 1.25 : 1.0;
    gl_PointSize = max(uSize * pulse * grow * uPx / -mv.z, 1.2);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uAccent;
  varying float vLight;
  varying float vBack;
  varying float vState;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float edge = smoothstep(0.5, 0.32, r);
    float alpha = edge * mix(1.0, 0.22, vBack);
    vec3 color = uInk;
    if (vState > 2.5) {
      alpha *= 0.13;
    } else if (vState > 1.5) {
      color = uAccent;
      alpha = edge * mix(1.0, 0.55, vBack);
    } else if (vState > 0.5) {
      color = mix(uInk, uAccent, 0.75);
    }
    gl_FragColor = vec4(color * vLight, alpha);
  }
`;

function makeMaterial() {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uInk: { value: new Color("#f2efe9") },
      uAccent: { value: new Color("#b9a8f5") },
      uSize: { value: 0.017 },
      uPx: { value: 800 },
      uTime: { value: 0 },
      uShimmer: { value: 1 },
      uHover: { value: -1 },
      uSelected: { value: -1 },
      uExplode: { value: 0 },
    },
  });
}

/* ---------- turning the skull ---------- */

// [yaw, pitch]. The skull faces +Z; its right side is on -X.
const VIEWS: Record<View, [number, number]> = {
  front: [0.35, 0.08],
  side: [Math.PI / 2, 0.05],
  back: [Math.PI, 0.1],
  base: [0.2, -1.25],
};
const START: [number, number] = [0.55, 0.12];

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function aimAt(c: Vector3, side: Pick["side"]): [number, number] {
  // A paired bone faces you from the side that was picked; a midline one from the front.
  const x = side === "left" ? Math.abs(c.x) : side === "right" ? -Math.abs(c.x) : c.x;
  const flat = Math.hypot(x, c.z);
  const yaw = flat < 0.2 ? START[0] : Math.atan2(-x, c.z);
  const pitch = Math.max(-0.9, Math.min(0.9, Math.atan2(c.y, Math.max(flat, 0.3)) * 0.4));
  return [yaw, pitch];
}

type Props = {
  hover: number;
  selected: number;
  selectedSide: Pick["side"];
  view: { name: View | "start"; at: number };
  explode: boolean;
  onHover: (p: Pick | null, x: number, y: number) => void;
  onPick: (p: Pick | null) => void;
  onReady: () => void;
  onError: () => void;
};

type DragState = { x: number; y: number; moved: number } | null;

function SkullPoints(props: Props & { drag: { current: DragState } }) {
  const { drag, hover, selected, selectedSide, view, explode, onHover, onPick, onReady, onError } = props;
  const { size, gl } = useThree();
  const material = useMemo(() => makeMaterial(), []);
  const points = useRef<Points>(null);
  const [skull, setSkull] = useState<Skull | null>(null);
  const group = useRef<Group>(null);
  const turn = useRef({ yaw: START[0], pitch: START[1], tYaw: START[0], tPitch: START[1], spin: true });
  const explodeNow = useRef(0);
  const motion = useMemo(
    () => typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  useEffect(() => {
    let cancelled = false;
    loadSkull()
      .then((s) => {
        if (cancelled) return;
        setSkull(s);
        onReady();
      })
      .catch((err) => {
        console.warn("Skull model failed to load", err);
        if (!cancelled) onError();
      });
    return () => {
      cancelled = true;
    };
    // load once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Turn to a preset view when a button is pressed.
  useEffect(() => {
    const t = turn.current;
    const [y, p] = view.name === "start" ? START : VIEWS[view.name];
    t.tYaw = t.yaw + wrap(y - t.yaw);
    t.tPitch = p;
    t.spin = false;
  }, [view]);

  // Turn the chosen bone towards the viewer.
  useEffect(() => {
    if (!skull || selected < 0) return;
    const t = turn.current;
    const bone = BONES[selected];
    const [y, p] = bone.view ? VIEWS[bone.view] : aimAt(skull.centres[selected], selectedSide);
    t.tYaw = t.yaw + wrap(y - t.yaw);
    t.tPitch = p;
    t.spin = false;
  }, [skull, selected, selectedSide]);

  // Drag anywhere on the canvas to turn the skull.
  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => {
      drag.current = { x: e.clientX, y: e.clientY, moved: 0 };
      turn.current.spin = false;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      d.x = e.clientX;
      d.y = e.clientY;
      d.moved += Math.abs(dx) + Math.abs(dy);
      const t = turn.current;
      t.tYaw += dx * 0.008;
      t.tPitch = Math.max(-1.4, Math.min(1.4, t.tPitch + dy * 0.006));
    };
    const up = (e: PointerEvent) => {
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      // Leave drag set until the click handler has read it, then clear.
      window.setTimeout(() => (drag.current = null), 0);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl, drag]);

  useFrame(({ clock }, delta) => {
    const t = turn.current;
    if (t.spin && motion) t.tYaw += delta * 0.18;
    const k = 1 - Math.exp(-delta * 6);
    t.yaw += (t.tYaw - t.yaw) * k;
    t.pitch += (t.tPitch - t.pitch) * k;
    explodeNow.current += ((explode ? 1 : 0) - explodeNow.current) * k;
    if (group.current) {
      group.current.rotation.set(t.pitch, t.yaw, 0);
      // shrink a little while pulled apart so the pieces stay in frame
      group.current.scale.setScalar(1 / (1 + 0.4 * explodeNow.current));
    }
    const shader = points.current?.material as ShaderMaterial | undefined;
    if (!shader) return;
    const u = shader.uniforms;
    u.uPx.value = (size.height * gl.getPixelRatio()) / (2 * Math.tan((FOV * Math.PI) / 360));
    u.uTime.value = clock.elapsedTime;
    u.uShimmer.value = motion ? 1 : 0;
    u.uHover.value = hover;
    u.uSelected.value = selected;
    u.uExplode.value = explodeNow.current;
  });

  if (!skull) return null;

  const pickAt = (e: ThreeEvent<PointerEvent | MouseEvent>) => (e.index == null ? null : skull.pick(e.index));

  return (
    <group ref={group} position={[0, 0.12, 0]}>
      <points
        ref={points}
        geometry={skull.geometry}
        material={material}
        frustumCulled={false}
        onPointerMove={(e) => {
          if (drag.current && drag.current.moved > 4) return onHover(null, 0, 0);
          e.stopPropagation();
          onHover(pickAt(e), e.nativeEvent.offsetX, e.nativeEvent.offsetY);
        }}
        onPointerOut={() => onHover(null, 0, 0)}
        onClick={(e) => {
          if (e.delta > 6) return;
          e.stopPropagation();
          onPick(pickAt(e));
        }}
      />
    </group>
  );
}

export default function SkullScene(props: Props) {
  const drag = useRef<DragState>(null);
  return (
    <Canvas
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 8.4], fov: FOV }}
      raycaster={{ params: { Points: { threshold: 0.03 }, Mesh: {}, Line: { threshold: 1 }, LOD: {}, Sprite: {} } }}
      onPointerMissed={(e) => {
        // A tap on empty space clears the selection; a drag does not.
        if (e.type === "click" && (drag.current?.moved ?? 0) < 6) props.onPick(null);
      }}
      style={{ touchAction: "none" }}
    >
      <SkullPoints {...props} drag={drag} />
    </Canvas>
  );
}
