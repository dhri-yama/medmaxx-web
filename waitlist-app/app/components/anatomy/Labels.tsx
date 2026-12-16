"use client";

// HTML name labels drawn over the 3D canvas. React renders the label nodes when the list
// changes; their positions are written straight to the DOM every frame by draw(), which the
// scene calls from its render loop (no React state per frame).

import { useEffect, useRef, type RefObject } from "react";
import { Vector3, type Camera } from "three";
import type { Side } from "./state";

export type LabelItem = { key: string; index: number; side: Side; text: string; pinned: boolean };

/** Writes the anchor (scene units) of a structure side into `out`; false if it is not drawn. */
export type AnchorOf = (index: number, side: Side, out: Vector3) => boolean;

export type LabelDraw = (camera: Camera, width: number, height: number, anchorOf: AnchorOf, epoch: number) => void;

/** Shared between the scene (inside the Canvas) and the overlay (outside it). */
export type LabelBridge = {
  draw: LabelDraw | null;
  /** Pointer position over the canvas, CSS pixels; null when outside. */
  pointer: { x: number; y: number } | null;
};

const MAX_LABELS = 30;
const LEADER = 18; // px from anchor dot to the bottom of the pill
const GAP = 4; // px kept free around each pill

type Rect = { x: number; y: number; w: number; h: number };
/** Margins (CSS px) kept free of unpinned labels: the viewer's toolbars sit in the top and bottom bands. */
const EDGE = { side: 8, top: 64, bottom: 72 };

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w + GAP && b.x < a.x + a.w + GAP && a.y < b.y + b.h + GAP && b.y < a.y + a.h + GAP;

/** Hand the draw function to the scene; returns the cleanup. */
function register(bridge: LabelBridge, draw: LabelDraw) {
  bridge.draw = draw;
  return () => {
    if (bridge.draw === draw) bridge.draw = null;
  };
}

export default function Labels({
  items,
  hoverText,
  bridge,
}: {
  items: LabelItem[];
  hoverText: string | null;
  bridge: RefObject<LabelBridge>;
}) {
  const nodes = useRef(new Map<string, HTMLDivElement>());
  const sizes = useRef(new Map<string, { w: number; h: number }>());
  const hoverNode = useRef<HTMLDivElement>(null);
  const live = useRef({ items, hoverText, version: 0 });

  useEffect(() => {
    live.current.items = items;
    live.current.hoverText = hoverText;
    live.current.version++;
    sizes.current.clear();
  }, [items, hoverText]);

  useEffect(() => {
    const v = new Vector3();
    const view = new Vector3();
    let last = { version: -1, epoch: NaN, w: 0, h: 0, m: new Float32Array(16), px: NaN, py: NaN };

    const draw: LabelDraw = (camera, width, height, anchorOf, epoch) => {
      const L = live.current;
      const ptr = bridge.current.pointer;

      // Hover label follows the pointer.
      const hn = hoverNode.current;
      if (hn) {
        if (L.hoverText && ptr) {
          hn.style.transform = `translate3d(${Math.round(ptr.x + 14)}px, ${Math.round(ptr.y + 16)}px, 0)`;
          hn.style.opacity = "1";
        } else hn.style.opacity = "0";
      }

      // Skip the pinned/all labels when nothing that moves them has changed.
      const me = camera.matrixWorld.elements;
      let same = last.version === L.version && last.epoch === epoch && last.w === width && last.h === height;
      for (let i = 0; same && i < 16; i++) same = last.m[i] === me[i];
      if (same) return;
      last = { ...last, version: L.version, epoch, w: width, h: height };
      last.m.set(me);

      const placed: Rect[] = [];
      for (const item of L.items) {
        const el = nodes.current.get(item.key);
        if (!el) continue;
        let show = placed.length < MAX_LABELS && anchorOf(item.index, item.side, v);
        let x = 0;
        let y = 0;
        if (show) {
          view.copy(v).applyMatrix4(camera.matrixWorldInverse);
          v.project(camera);
          x = (v.x + 1) * 0.5 * width;
          y = (1 - v.y) * 0.5 * height;
          show = view.z < 0 && x >= 0 && x <= width && y >= 0 && y <= height;
        }
        if (show) {
          let size = sizes.current.get(item.key);
          if (!size) {
            const pill = el.lastElementChild as HTMLElement | null;
            size = { w: pill?.offsetWidth ?? 80, h: pill?.offsetHeight ?? 24 };
            sizes.current.set(item.key, size);
          }
          const rect = { x: x - size.w / 2, y: y - LEADER - size.h, w: size.w, h: size.h };
          // Greedy: the first label to claim a spot keeps it (pinned ones come first).
          // Unpinned labels must sit wholly inside the view, clear of the toolbars along
          // the top and bottom edges, so none are cut off or hidden under a control.
          const clipped =
            rect.x < EDGE.side || rect.x + rect.w > width - EDGE.side || rect.y < EDGE.top || y > height - EDGE.bottom;
          if (!item.pinned && (clipped || placed.some((r) => overlaps(r, rect)))) show = false;
          else placed.push(rect);
        }
        if (show) el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        el.style.opacity = show ? "1" : "0";
      }
    };

    return register(bridge.current, draw);
  }, [bridge]);

  return (
    <div className="axs-labels" aria-hidden="true">
      {items.map((item) => (
        <div
          key={item.key}
          className={item.pinned ? "axs-label axs-label--pinned" : "axs-label"}
          ref={(el) => {
            if (el) nodes.current.set(item.key, el);
            else nodes.current.delete(item.key);
          }}
        >
          <span className="axs-label-dot" />
          <span className="axs-label-line" />
          <span className="axs-label-pill">{item.text}</span>
        </div>
      ))}
      <div ref={hoverNode} className="axs-hover">
        {hoverText}
      </div>
    </div>
  );
}
