import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "../anatomy/anatomy.css";
import "./simulators.css";
import { display, ui } from "../fonts";
import { SIMULATORS } from "../../lib/simulators/list";

export const metadata: Metadata = {
  title: "Simulators · MedMaxx",
  description: "Explorable tools for the highest-weight NEET PG subjects: labour and pregnancy, burns and trauma, cancer staging and biochemistry pathways.",
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function SimulatorsPage() {
  return (
    <main className={`ax-page sim-hub ${display.variable} ${ui.variable}`} id="ax-main">
      <header className="sim-head">
        <p className="sim-kicker">Simulators</p>
        <h1 className="sim-title">Learn it by moving it</h1>
        <p className="sim-lede">
          The subjects that carry the most marks, turned into things you can play with. Built on the same 3D body as the Anatomy tab.
        </p>
      </header>
      <ol className="sim-list">
        {SIMULATORS.map((s, i) => (
          <li key={s.href} className="sim-item" data-ready={s.ready}>
            <span className="sim-n" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="sim-body">
              <p className="sim-meta">
                {s.subject} · {s.share}
              </p>
              <h2 className="sim-name">
                {s.ready ? (
                  <Link href={s.href} className="sim-link">
                    {s.name}
                  </Link>
                ) : (
                  s.name
                )}
              </h2>
              <p className="sim-line">{s.line}</p>
              <ul className="sim-does">
                {s.does.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
            <span className="sim-go" aria-hidden="true">
              {s.ready ? "Open →" : "Coming soon"}
            </span>
          </li>
        ))}
      </ol>
      <p className="sim-foot">Clinical notes on every simulator are drafts, pending review by a doctor.</p>
    </main>
  );
}
