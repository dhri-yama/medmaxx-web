"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";

// The 3D scene only runs in the browser.
const HandsScene = dynamic(() => import("./HandsScene"), { ssr: false });

// If WebGL is unavailable the page simply shows no artwork instead of breaking.
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Start the 3D hands only after the page has loaded, the headline and form have animated in,
// and the browser has a quiet moment. The text and the form show first; the art follows.
// Skipped when the visitor has asked to save data.
function useWhenIdle(afterMs: number) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    let timer = 0;
    let idle = 0;
    const go = () => {
      timer = window.setTimeout(() => {
        if ("requestIdleCallback" in window) idle = window.requestIdleCallback(() => setReady(true), { timeout: 2000 });
        else setReady(true);
      }, afterMs);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      window.clearTimeout(timer);
      if (idle && "cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    };
  }, [afterMs]);
  return ready;
}

export default function HandsBackdrop() {
  const ready = useWhenIdle(1800);
  return (
    <div className="hands" aria-hidden="true">
      {ready && (
        <Quiet>
          <HandsScene />
        </Quiet>
      )}
    </div>
  );
}
