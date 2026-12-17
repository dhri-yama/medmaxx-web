"use client";

// The 3D cut: the whole body coloured by system, clipped at the plane, with the cut faces
// filled in so the section reads as solid. Shares the meshes with the 2D slice.

import { useEffect, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, DoubleSide, MeshStandardMaterial, Plane, ShapeUtils, Vector2, Vector3, type WebGLRenderer } from "three";
import type { Axis } from "../../../lib/sections/levels";
import { SYSTEMS, type System } from "../../../lib/anatomy/catalog";
import { Lights, useOrbit } from "../body/stage";
import type { SectionBody } from "./body";
import type { Cut } from "./slice";
import { DPR, GL } from "../body/gl";

const COLOUR: Record<System, string> = Object.fromEntries(SYSTEMS.map((s) => [s.id, s.swatch])) as Record<System, string>;

/** 2D view point back to 3D on the plane (inverse of slice.project). */
function unproject(axis: Axis, rightSign: number, value: number, p: [number, number]): [number, number, number] {
  const [a, b] = p;
  if (axis === "axial") return [-rightSign * a, value, -b];
  if (axis === "coronal") return [-rightSign * a, -b, value];
  return [value, -b, -a];
}

function capGeometry(cuts: Cut[], axis: Axis, rightSign: number, value: number, selected: string | null) {
  const pos: number[] = [];
  const col: number[] = [];
  const tint = (s: System, hot: boolean) => {
    const c = hot ? [0.73, 0.66, 0.96] : COLOUR[s].match(/[0-9a-f]{2}/gi)!.map((h) => parseInt(h, 16) / 255);
    return c.map((x) => (hot ? x : x * 0.92));
  };
  for (const cut of cuts) {
    const c = tint(cut.system, cut.id === selected);
    for (const loop of cut.loops) {
      if (loop.length < 3) continue;
      const contour = loop.map((p) => new Vector2(p[0], p[1]));
      let tris: number[][];
      try {
        tris = ShapeUtils.triangulateShape(contour, []);
      } catch {
        continue;
      }
      for (const t of tris)
        for (const i of t) {
          pos.push(...unproject(axis, rightSign, value, loop[i]));
          col.push(...c);
        }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.computeVertexNormals();
  return g;
}

function World({ body, axis, value, cuts, selected, shown }: { body: SectionBody; axis: Axis; value: number; cuts: Cut[]; selected: string | null; shown: Set<System> }) {
  const plane = useMemo(() => new Plane(), []);
  // Keep the side towards the viewer's usual camera: below (feet) for axial, front for coronal, left for sagittal.
  useEffect(() => {
    const n = axis === "axial" ? new Vector3(0, 1, 0) : axis === "coronal" ? new Vector3(0, 0, -1) : new Vector3(body.landmarks.rightSign, 0, 0);
    const p = axis === "axial" ? new Vector3(0, value, 0) : axis === "coronal" ? new Vector3(0, 0, value) : new Vector3(value, 0, 0);
    plane.setFromNormalAndCoplanarPoint(n, p);
  }, [axis, value, plane, body.landmarks.rightSign]);

  const mats = useMemo(() => {
    const m = {} as Record<System, MeshStandardMaterial>;
    for (const s of SYSTEMS) m[s.id] = new MeshStandardMaterial({ color: s.swatch, roughness: 0.6, side: DoubleSide, clippingPlanes: [plane] });
    return m;
  }, [plane]);
  const capMat = useMemo(() => new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }), []);
  const cap = useMemo(() => capGeometry(cuts, axis, body.landmarks.rightSign, value, selected), [cuts, axis, body.landmarks.rightSign, value, selected]);
  useEffect(() => () => cap.dispose(), [cap]);

  const view = useMemo(() => {
    const c = body.box.getCenter(new Vector3());
    const h = body.box.max.y - body.box.min.y;
    const at = axis === "axial" ? new Vector3(0, value, c.z) : axis === "coronal" ? new Vector3(0, c.y, value) : new Vector3(value, c.y, c.z);
    const dir = axis === "axial" ? new Vector3(0.3, -0.85, 0.6) : axis === "coronal" ? new Vector3(0.3, 0.12, 1) : new Vector3(-body.landmarks.rightSign, 0.12, 0.35);
    return { target: at, position: at.clone().add(dir.normalize().multiplyScalar(h * (axis === "axial" ? 0.7 : 1.9))), at: 0 };
    // Fly only when the plane changes axis, not while sliding.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [axis, body]);
  useOrbit(view);

  return (
    <group>
      {body.pieces.map((p, i) => (shown.has(p.system) ? <mesh key={i} geometry={p.geometry} material={mats[p.system]} /> : null))}
      <mesh geometry={cap} material={capMat} />
    </group>
  );
}

function enableClipping(gl: WebGLRenderer) {
  gl.localClippingEnabled = true;
}

export default function SectionCanvas(props: { body: SectionBody; axis: Axis; value: number; cuts: Cut[]; selected: string | null; shown: Set<System>; description: string }) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="xs-canvas" role="img" aria-label={props.description}>
      <Canvas gl={GL} onCreated={(st) => enableClipping(st.gl)} dpr={DPR} camera={{ position: [0, 0, 6], fov: 30 }} style={{ touchAction: "none" }}>
        <Lights />
        <World {...props} />
      </Canvas>
    </div>
  );
}
