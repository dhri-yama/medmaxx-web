"use client";

// HTML labels for fixed points in a 3D scene (pelvic landmarks, fundal levels). The scene
// writes their screen positions every frame through the bridge; no React state per frame.

import { useEffect, useRef, type RefObject } from "react";
import { Vector3, type PerspectiveCamera } from "three";

export type Spot = { id: string; text: string; at: Vector3; strong?: boolean };
export type SpotBridge = { spots: Spot[]; draw: ((camera: PerspectiveCamera, w: number, h: number) => void) | null };

/** Give the scene its spots (called from an effect). */
export function setSpots(bridge: RefObject<SpotBridge>, spots: Spot[]) {
  bridge.current.spots = spots;
}

function register(b: SpotBridge, draw: NonNullable<SpotBridge["draw"]>) {
  b.draw = draw;
  return () => {
    if (b.draw === draw) b.draw = null;
  };
}

export function SpotLabels({ bridge }: { bridge: RefObject<SpotBridge> }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = bridge.current;
    const v = new Vector3();
    return register(b, (camera, w, h) => {
      const root = box.current;
      if (!root) return;
      const ids = new Set(b.spots.map((s) => s.id));
      for (const el of Array.from(root.children) as HTMLElement[]) if (!ids.has(el.dataset.spot ?? "")) el.remove();
      for (const spot of b.spots) {
        let el = root.querySelector<HTMLElement>(`[data-spot="${spot.id}"]`);
        if (!el) {
          el = document.createElement("span");
          el.dataset.spot = spot.id;
          root.appendChild(el);
        }
        if (el.textContent !== spot.text) el.textContent = spot.text;
        el.className = spot.strong ? "ob-spot ob-spot--strong" : "ob-spot";
        v.copy(spot.at).project(camera);
        const visible = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        el.style.opacity = visible ? "1" : "0";
        el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      }
    });
  }, [bridge]);
  return <div ref={box} className="ob-spots" aria-hidden="true" />;
}

/** Shift the picture up by `fraction` of the height, so the model sits clear of a caption below. */
export function liftView(camera: PerspectiveCamera, w: number, h: number, fraction: number) {
  // Below 1024px the caption sits under the canvas, so no lift is needed.
  const lift = typeof window !== "undefined" && window.innerWidth < 1024 ? 0 : fraction;
  camera.setViewOffset(w, h, 0, h * lift, w, h);
  camera.updateProjectionMatrix();
}
