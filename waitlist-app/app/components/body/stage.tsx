"use client";

// Shared pieces for the simulators' 3D views: lights that follow the camera, orbit controls
// with a smooth flight to a chosen view, a loader for named meshes across layers, and the
// materials ("looks") the simulators paint parts with. Same body files as the Anatomy tab.

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { DoubleSide, Group, MeshStandardMaterial, PerspectiveCamera, Vector3, type BufferGeometry } from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { loadMeshes, unitsPerMm } from "./loadMeshes";
import type { SpotBridge } from "../obstetrics/Spots";

export function Lights() {
  const rig = useRef<Group>(null);
  useFrame(({ camera }) => {
    if (rig.current) rig.current.quaternion.copy(camera.quaternion);
  });
  return (
    <>
      <hemisphereLight args={["#f6f3ee", "#16120f", 0.85]} />
      <group ref={rig}>
        <directionalLight position={[3, 4, 5]} intensity={1.8} color="#fff4e8" />
        <directionalLight position={[-4, 1, 2]} intensity={0.45} color="#e6e2ff" />
        <directionalLight position={[-2, 2.5, -6]} intensity={0.9} color="#dfe8ff" />
      </group>
    </>
  );
}

export function useReducedMotion() {
  return useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
}

/** Meshes by layer, each as "layer/key". Null until loaded; calls onReady(false) on failure. */
export type Parts = { meshes: Map<string, BufferGeometry>; cm: number };

const cache = new Map<string, Promise<Parts>>();

export function loadParts(want: Record<string, (key: string) => boolean>, id: string): Promise<Parts> {
  let job = cache.get(id);
  if (!job) {
    job = Promise.all([
      unitsPerMm(),
      ...Object.entries(want).map(async ([layer, keep]) => {
        const m = await loadMeshes(layer, keep);
        return [...m].map(([k, g]) => [`${layer}/${k}`, g] as const);
      }),
    ]).then(([u, ...lists]) => ({ cm: (u as number) * 10, meshes: new Map((lists as (readonly [string, BufferGeometry])[][]).flat()) }));
    job.catch(() => cache.delete(id));
    cache.set(id, job);
  }
  return job;
}

export function useParts(want: Record<string, (key: string) => boolean>, id: string, onReady?: (ok: boolean) => void) {
  const [parts, setParts] = useState<Parts | null>(null);
  useEffect(() => {
    let live = true;
    loadParts(want, id)
      .then((p) => {
        if (!live) return;
        setParts(p);
        onReady?.(true);
      })
      .catch(() => live && onReady?.(false));
    return () => {
      live = false;
    };
    // `want` is a module constant per caller; the id names it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, onReady]);
  return parts;
}

export type Look = "bone" | "faint" | "organ" | "muscle" | "artery" | "vein" | "nerve" | "hot" | "warm" | "ghost" | "glass" | "node" | "nodeHot" | "fetus";

export function useLooks(): Record<Look, MeshStandardMaterial> {
  return useMemo(() => {
    const m = (color: string, extra: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}) =>
      new MeshStandardMaterial({ color, roughness: 0.6, side: DoubleSide, ...extra });
    const see = { transparent: true, depthWrite: false } as const;
    return {
      bone: m("#E6DCC6", { roughness: 0.72 }),
      faint: m("#E6DCC6", { roughness: 0.8, opacity: 0.16, ...see }),
      organ: m("#c98d7f", { roughness: 0.5 }),
      muscle: m("#a8564e", { roughness: 0.55, opacity: 0.32, ...see }),
      artery: m("#c9423a", { roughness: 0.45 }),
      vein: m("#3f63b5", { roughness: 0.45 }),
      nerve: m("#e8c76a", { roughness: 0.5 }),
      hot: m("#ff6b5e", { roughness: 0.4, emissive: "#5a0d07", emissiveIntensity: 0.9 }),
      warm: m("#ffb547", { roughness: 0.45, emissive: "#3a2300", emissiveIntensity: 0.6 }),
      ghost: m("#cfc4e8", { roughness: 0.7, opacity: 0.1, ...see }),
      glass: m("#e9a3a8", { roughness: 0.35, opacity: 0.3, ...see }),
      node: m("#8fd18a", { roughness: 0.5 }),
      nodeHot: m("#ff6b5e", { roughness: 0.4, emissive: "#5a0d07", emissiveIntensity: 1 }),
      fetus: m("#e7b59c", { roughness: 0.55 }),
    };
  }, []);
}

/** Orbit controls that fly to `view` when it changes, and draw spot labels each frame. */
export function useOrbit(view: { target: Vector3; position: Vector3; at: number } | null, bridge?: RefObject<SpotBridge>) {
  const get = useThree((s) => s.get);
  const controls = useRef<OrbitControls | null>(null);
  const flight = useRef<{ target: Vector3; position: Vector3 } | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const c = new OrbitControls(get().camera, get().gl.domElement);
    c.enableDamping = true;
    c.dampingFactor = 0.12;
    c.screenSpacePanning = true;
    c.addEventListener("start", () => (flight.current = null));
    controls.current = c;
    const camera = get().camera as PerspectiveCamera;
    camera.near = 0.01;
    camera.far = 50;
    camera.updateProjectionMatrix();
    return () => {
      c.dispose();
      controls.current = null;
    };
  }, [get]);

  const first = useRef(true);
  useEffect(() => {
    const c = controls.current;
    if (!view || !c) return;
    const camera = get().camera;
    if (reduced || first.current) {
      first.current = false;
      c.target.copy(view.target);
      camera.position.copy(view.position);
      c.update();
    } else flight.current = { target: view.target.clone(), position: view.position.clone() };
  }, [view, get, reduced]);

  useFrame((_, delta) => {
    const c = controls.current;
    if (!c) return;
    const camera = get().camera as PerspectiveCamera;
    const f = flight.current;
    if (f) {
      const k = 1 - Math.exp(-delta * 4.5);
      c.target.lerp(f.target, k);
      camera.position.lerp(f.position, k);
      if (camera.position.distanceTo(f.position) < 0.002) flight.current = null;
    }
    c.update(delta);
    const draw = bridge?.current.draw;
    if (draw) {
      camera.updateMatrixWorld();
      const size = get().size;
      draw(camera, size.width, size.height);
    }
  });
  return controls;
}

/** Centre and size of a set of geometries. */
export function boundsOf(gs: (BufferGeometry | undefined)[]) {
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  for (const g of gs) {
    if (!g) continue;
    if (!g.boundingBox) g.computeBoundingBox();
    min.min(g.boundingBox!.min);
    max.max(g.boundingBox!.max);
  }
  return { min, max, centre: min.clone().add(max).multiplyScalar(0.5), size: max.clone().sub(min) };
}
