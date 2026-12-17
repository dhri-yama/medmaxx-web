"use client";

// Burns and trauma simulator. Burns: paint regions on the 3D body by depth; the area (Lund and
// Browder), Parkland fluids, urine targets, referral and escharotomy follow. Trauma: pick the
// injuries on the skeleton; blood loss gives the shock class and plan; build the GCS; walk the
// primary survey. Same world as the Anatomy tab.

import { useCallback, useMemo, useState } from "react";
import {
  AGE_BANDS,
  assess,
  bandOf,
  BAND_NAME,
  CASES,
  DEFAULT_PATIENT,
  DEPTHS,
  depthById,
  percentOf,
  REGIONS,
  regionById,
  type Burns,
  type Depth,
  type Patient,
} from "../../../lib/burns/burns";
import { GCS, INJURIES, readCase, readGcs, SHOCK, SURVEY, type Gcs, type GcsPart } from "../../../lib/burns/trauma";
import BurnsScene, { type BodyMode, type BodyView } from "./BurnsScene";

const fmt = (n: number) => n.toLocaleString("en-IN");
const pct = (n: number) => `${+n.toFixed(2)}%`;
const SEGMENT_ROWS = REGIONS.reduce<{ segment: string; name: string; ids: string[] }[]>((rows, r) => {
  const row = rows.find((x) => x.segment === r.segment);
  if (row) row.ids.push(r.id);
  else rows.push({ segment: r.segment, name: r.name.split(",")[0], ids: [r.id] });
  return rows;
}, []);

/* ------------------------------------------------------------------ burns panels */

function NumberField({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) {
  return (
    <label className="bt-field">
      <span className="bt-field-label">{label}</span>
      <span className="bt-field-box">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v)) onChange(Math.min(max, Math.max(min, v)));
          }}
        />
        <span className="bt-unit">{unit}</span>
      </span>
    </label>
  );
}

function BurnsPanel({ burns, patient, setPatient }: { burns: Burns; patient: Patient; setPatient: (p: Patient) => void }) {
  const a = assess(burns, patient);
  const band = bandOf(patient.age);
  const none = a.tbsa === 0;
  return (
    <div className="axn ob-notes bt-notes">
      <header>
        <h2 className="axn-name">The patient</h2>
        <p className="axn-draft">Draft notes, pending clinical review</p>
      </header>
      <div className="bt-fields">
        <NumberField label="Age" value={patient.age} min={0} max={100} unit="years" onChange={(age) => setPatient({ ...patient, age })} />
        <NumberField label="Weight" value={patient.weight} min={2} max={200} unit="kg" onChange={(weight) => setPatient({ ...patient, weight })} />
        <NumberField label="Since the burn" value={patient.hoursSince} min={0} max={24} step={0.5} unit="hours" onChange={(hoursSince) => setPatient({ ...patient, hoursSince })} />
        <label className="bt-field">
          <span className="bt-field-label">Cause</span>
          <select value={patient.mechanism} onChange={(e) => setPatient({ ...patient, mechanism: e.target.value as Patient["mechanism"] })} className="bt-select">
            <option value="flame">Flame</option>
            <option value="scald">Scald</option>
            <option value="electrical">Electrical</option>
            <option value="chemical">Chemical</option>
          </select>
        </label>
        <label className="bt-check">
          <input type="checkbox" checked={patient.inhalation} onChange={(e) => setPatient({ ...patient, inhalation: e.target.checked })} />
          <span>Inhalation injury (closed space, singed nasal hair, soot, hoarseness)</span>
        </label>
      </div>

      <section className="axn-sec">
        <h3 className="axn-h">Burn area</h3>
        <p className="bt-big">
          {pct(a.tbsa)} <span>of body surface</span>
        </p>
        <p className="bt-sub">
          Lund and Browder, {BAND_NAME[band].toLowerCase()} column.
          {band === AGE_BANDS.length - 1 && !none ? ` Rule of nines gives ${pct(a.nines)}.` : ""} Epidermal burns are not counted.
        </p>
        {!none && (
          <ul className="bt-depths">
            {DEPTHS.filter((d) => a.byDepth[d.id] > 0).map((d) => (
              <li key={d.id}>
                <span className="bt-swatch" style={{ background: d.colour }} aria-hidden="true" />
                {d.short} <b>{pct(a.byDepth[d.id])}</b>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="axn-sec">
        <h3 className="axn-h">Fluids for the first 24 hours</h3>
        {none ? (
          <p className="bt-sub">Paint a burn on the body to see the plan.</p>
        ) : (
          <>
            {!a.needsFluids && (
              <p className="bt-sub">
                Under {a.child ? 10 : 15}%: oral fluids are usually enough; IV fluids are not routinely needed.
              </p>
            )}
            <dl className="axn-dl bt-dl">
              <div className="axn-row">
                <dt>Parkland</dt>
                <dd>
                  4 mL × {patient.weight} kg × {pct(a.tbsa)} = <b>{fmt(a.parkland.total)} mL</b> Ringer&apos;s lactate
                </dd>
              </div>
              <div className="axn-row">
                <dt>First 8 hours</dt>
                <dd>
                  <b>{fmt(a.parkland.first8)} mL</b>, counted from the time of the burn, not of arrival.
                  {a.parkland.hoursLeftFirst > 0 ? (
                    <>
                      {" "}
                      {patient.hoursSince} h have passed, so give it over the {a.parkland.hoursLeftFirst} h left: <b>{fmt(a.parkland.rateNow)} mL/h</b>.
                    </>
                  ) : (
                    <> The first 8 hours are over: continue at {fmt(a.parkland.rateNow)} mL/h.</>
                  )}
                </dd>
              </div>
              <div className="axn-row">
                <dt>Next 16 hours</dt>
                <dd>
                  <b>{fmt(a.parkland.next16)} mL</b> at {fmt(a.parkland.rateLater)} mL/h
                </dd>
              </div>
              <div className="axn-row">
                <dt>ATLS 10th</dt>
                <dd>
                  Starts lower: {a.atls.perKg} mL/kg/% = {fmt(a.atls.total)} mL in 24 h, titrated to urine output.
                </dd>
              </div>
              {a.child && (
                <div className="axn-row">
                  <dt>Child</dt>
                  <dd>
                    Add maintenance with dextrose (Holliday–Segar 4-2-1): <b>{fmt(a.maintenance)} mL/h</b>.
                  </dd>
                </div>
              )}
              <div className="axn-row">
                <dt>Urine target</dt>
                <dd>
                  {a.urine.perKg}: <b>{a.urine.low === a.urine.high ? a.urine.low : `${a.urine.low}–${a.urine.high}`} mL/h</b>. Raise or lower the rate by a third to hit it.
                </dd>
              </div>
            </dl>
          </>
        )}
      </section>

      {!none && (
        <section className="axn-sec">
          <h3 className="axn-h">Refer to a burns unit</h3>
          {a.refer.length ? (
            <ul className="axn-clinical">
              {a.refer.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : (
            <p className="bt-sub">No referral criteria met: manage locally with dressings and follow-up.</p>
          )}
          {a.circumferential.length > 0 && (
            <p className="bt-warn">
              Circumferential deep burn of the {a.circumferential.join(", ")}: watch for compartment syndrome or restricted breathing; escharotomy along the mid-lateral lines.
            </p>
          )}
          {patient.mechanism === "electrical" && (
            <p className="bt-warn">Electrical: the skin underestimates the deep damage. ECG monitoring, check for myoglobinuria and compartment syndrome.</p>
          )}
        </section>
      )}

      {!none && (
        <section className="axn-sec">
          <h3 className="axn-h">Revised Baux score</h3>
          <p className="bt-sub">
            Age {patient.age} + area {pct(a.tbsa)}
            {patient.inhalation ? " + 17 for inhalation" : ""} = <b className="bt-inline-big">{a.baux}</b>. A score near 140 was once thought unsurvivable; the higher the score, the higher the
            risk of death.
          </p>
        </section>
      )}

      <section className="axn-sec">
        <h3 className="axn-h">Depth at a glance</h3>
        <dl className="axn-dl bt-dl">
          {DEPTHS.map((d) => (
            <div key={d.id} className="axn-row">
              <dt>
                <span className="bt-swatch" style={{ background: d.colour }} aria-hidden="true" /> {d.short}
              </dt>
              <dd>{d.looks}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ trauma panels */

function TraumaPanel({ picked, weight, setWeight, gcs, setGcs }: { picked: string[]; weight: number; setWeight: (w: number) => void; gcs: Gcs; setGcs: (g: Gcs) => void }) {
  const c = readCase(picked, weight);
  const g = readGcs(gcs);
  const byStep = SURVEY.map((s) => ({ ...s, injuries: c.injuries.filter((i) => i.step === s.step) }));
  return (
    <div className="axn ob-notes bt-notes">
      <header>
        <h2 className="axn-name">The casualty</h2>
        <p className="axn-draft">Draft notes, pending clinical review</p>
      </header>
      <div className="bt-fields">
        <NumberField label="Weight" value={weight} min={30} max={150} unit="kg" onChange={setWeight} />
      </div>

      <section className="axn-sec">
        <h3 className="axn-h">Haemorrhagic shock</h3>
        <p className="bt-sub">
          Blood volume about 70 mL/kg = {fmt(70 * weight)} mL. Estimated loss {fmt(c.loss)} mL ({Math.round(c.fraction * 100)}%).
        </p>
        <div className="bt-table-wrap">
          <table className="bt-table">
            <caption className="ax-sr">Classes of haemorrhagic shock (ATLS 10th edition); the current class is marked.</caption>
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col">Loss</th>
                <th scope="col">Pulse</th>
                <th scope="col">BP</th>
                <th scope="col">Urine</th>
                <th scope="col">GCS</th>
                <th scope="col">Blood</th>
              </tr>
            </thead>
            <tbody>
              {SHOCK.map((s) => (
                <tr key={s.cls} aria-current={c.loss > 0 && s.cls === c.cls ? "true" : undefined}>
                  <th scope="row">{["I", "II", "III", "IV"][s.cls - 1]}</th>
                  <td>{s.loss}</td>
                  <td>{s.hr}</td>
                  <td>{s.sbp}</td>
                  <td>{s.urine}</td>
                  <td>{s.gcs}</td>
                  <td>{s.blood}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {c.kinds.has("obstructive") && <p className="bt-warn">Obstructive shock: tension pneumothorax or tamponade. Fluids will not fix it; decompress.</p>}
        {c.kinds.has("neurogenic") && <p className="bt-warn">Neurogenic shock: low BP with a slow pulse and warm skin. Rule out bleeding before blaming the cord.</p>}
      </section>

      <section className="axn-sec">
        <h3 className="axn-h">Primary survey</h3>
        <ol className="bt-survey">
          {byStep.map((s) => (
            <li key={s.step} data-hit={s.injuries.length > 0}>
              <span className="bt-step" aria-hidden="true">
                {s.step}
              </span>
              <div>
                <p className="bt-step-name">{s.name}</p>
                <p className="bt-sub">{s.check}</p>
                {s.injuries.map((i) => (
                  <div key={i.id} className="bt-injury">
                    <p className="bt-injury-name">{i.name}</p>
                    <p>{i.finding}</p>
                    <p>
                      <b>Do:</b> {i.action}
                    </p>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="axn-sec" aria-labelledby="bt-gcs">
        <h3 className="axn-h" id="bt-gcs">
          Glasgow Coma Scale
        </h3>
        <p className="bt-big">
          {g.total} <span>{g.written}</span>
        </p>
        <p className="bt-sub">{g.severity}. GCS-P (minus unreactive pupils) {g.gcsP}.</p>
        {(Object.keys(GCS) as GcsPart[]).map((part) => (
          <fieldset key={part} className="bt-gcs" disabled={part === "verbal" && gcs.intubated}>
            <legend>{GCS[part].name}</legend>
            {GCS[part].options.map((o) => (
              <label key={o.score} className="bt-radio">
                <input type="radio" name={`gcs-${part}`} checked={gcs[part] === o.score} onChange={() => setGcs({ ...gcs, [part]: o.score })} />
                <span className="bt-radio-score">{o.score}</span>
                {o.text}
              </label>
            ))}
          </fieldset>
        ))}
        <label className="bt-check">
          <input type="checkbox" checked={gcs.intubated} onChange={(e) => setGcs({ ...gcs, intubated: e.target.checked })} />
          <span>Intubated (verbal scored as T)</span>
        </label>
        <label className="bt-field">
          <span className="bt-field-label">Unreactive pupils</span>
          <select className="bt-select" value={gcs.pupilsUnreactive} onChange={(e) => setGcs({ ...gcs, pupilsUnreactive: Number(e.target.value) as 0 | 1 | 2 })}>
            <option value={0}>None</option>
            <option value={1}>One</option>
            <option value={2}>Both</option>
          </select>
        </label>
        {g.actions.length > 0 && (
          <ul className="axn-clinical">
            {g.actions.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ the page */

export default function BurnsView() {
  const [mode, setMode] = useState<BodyMode>("burns");
  const [burns, setBurns] = useState<Burns>({});
  const [brush, setBrush] = useState<Depth>("partial-superficial");
  const [patient, setPatient] = useState<Patient>(DEFAULT_PATIENT);
  const [view, setView] = useState<BodyView>({ kind: "front", at: 0 });
  const [hovered, setHovered] = useState<string | null>(null);
  const [ready, setReady] = useState<"loading" | "ready" | "failed">("loading");
  const [retry, setRetry] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [weight, setWeight] = useState(70);
  const [gcs, setGcs] = useState<Gcs>({ eye: 4, verbal: 5, motor: 6, intubated: false, pupilsUnreactive: 0 });
  const [say, setSay] = useState("");
  const onReady = useCallback((ok: boolean) => setReady(ok ? "ready" : "failed"), []);

  const band = bandOf(patient.age);
  const a = assess(burns, patient);
  const c = readCase(picked, weight);

  const toggle = useCallback(
    (id: string) => {
      const next = { ...burns };
      if (next[id] === brush) delete next[id];
      else next[id] = brush;
      setBurns(next);
      setSay(`${regionById(id)?.name ?? id}: ${next[id] ? depthById(next[id]).name : "cleared"}.`);
    },
    [brush, burns],
  );
  const toggleInjury = (id: string) => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };
  const loadCase = (id: string) => {
    const k = CASES.find((x) => x.id === id);
    if (!k) return;
    setBurns({ ...k.burns });
    setPatient({ ...k.patient });
    setSay(`${k.name} loaded.`);
  };

  const spots = useMemo(() => (mode === "trauma" ? INJURIES.map((i) => ({ id: i.id, at: i.at })) : []), [mode]);
  const hoverRegion = hovered ? regionById(hovered) : null;
  const description =
    mode === "burns"
      ? `Body, ${view.kind} view. ${Object.keys(burns).length} regions burnt; ${pct(a.tbsa)} of body surface counted.`
      : `Skeleton, ${view.kind} view, with ${INJURIES.length} injury sites to choose from. ${picked.length} chosen.`;

  return (
    <div className="ax-app ob-app bt-app" data-mode={mode}>
      <a className="ax-skip" href="#bt-notes">
        Skip to results
      </a>

      {/* ---------------- left rail ---------------- */}
      <nav className="ax-browse ob-rail" aria-label="Burns and trauma">
        <div className="axb">
          <div className="axb-sex" role="tablist" aria-label="Simulator">
            {(["burns", "trauma"] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} className="axb-sex-btn" onClick={() => setMode(m)}>
                {m === "burns" ? "Burns" : "Trauma"}
              </button>
            ))}
          </div>

          {mode === "burns" ? (
            <>
              <section className="axb-sec" aria-labelledby="bt-brush">
                <h2 className="axb-h" id="bt-brush">
                  Paint as
                </h2>
                <div className="bt-brushes" role="radiogroup" aria-labelledby="bt-brush">
                  {DEPTHS.map((d) => (
                    <button key={d.id} type="button" role="radio" aria-checked={brush === d.id} className="bt-brush" onClick={() => setBrush(d.id)}>
                      <span className="bt-swatch" style={{ background: d.colour }} aria-hidden="true" />
                      {d.short}
                    </button>
                  ))}
                </div>
              </section>
              <section className="axb-sec" aria-labelledby="bt-cases">
                <h2 className="axb-h" id="bt-cases">
                  Practice cases
                </h2>
                <ul className="axb-regions">
                  {CASES.map((k) => (
                    <li key={k.id}>
                      <button type="button" className="axb-region ob-choice" onClick={() => loadCase(k.id)}>
                        <span className="ob-choice-name">{k.name}</span>
                        <span className="ob-choice-blurb">{k.blurb}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="axb-sec bt-regions" aria-labelledby="bt-regions">
                <h2 className="axb-h" id="bt-regions">
                  Regions <span className="axb-count">{BAND_NAME[band]}</span>
                </h2>
                <ul className="bt-region-list">
                  {SEGMENT_ROWS.map((row) => (
                    <li key={row.segment} className="bt-region-row">
                      <span className="bt-region-name">{row.name}</span>
                      {row.ids.map((id) => {
                        const r = regionById(id)!;
                        const d = burns[id];
                        return (
                          <button
                            key={id}
                            type="button"
                            className="bt-region-btn"
                            aria-pressed={Boolean(d)}
                            aria-label={`${r.name}, ${pct(percentOf(r, band))}${d ? `, ${depthById(d).short}` : ""}`}
                            onClick={() => toggle(id)}
                            style={d ? { borderColor: depthById(d).colour } : undefined}
                          >
                            {d && <span className="bt-swatch" style={{ background: depthById(d).colour }} aria-hidden="true" />}
                            {r.side === "front" ? "Front" : "Back"} <span className="bt-region-pct">{pct(percentOf(r, band))}</span>
                          </button>
                        );
                      })}
                    </li>
                  ))}
                </ul>
              </section>
            </>
          ) : (
            <section className="axb-sec" aria-labelledby="bt-inj">
              <h2 className="axb-h" id="bt-inj">
                Injuries <span className="axb-count">{picked.length}</span>
              </h2>
              <ul className="bt-inj-list">
                {INJURIES.map((i) => (
                  <li key={i.id}>
                    <label className="bt-check bt-inj">
                      <input type="checkbox" checked={picked.includes(i.id)} onChange={() => toggleInjury(i.id)} />
                      <span>
                        {i.name}
                        <span className="bt-inj-loss">{i.loss ? `about ${fmt(i.loss)} mL` : i.shock ? `${i.shock} shock` : "airway"}</span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="ax-foot">
          <p className="ax-credit">
            3D: BodyParts3D © DBCLS, CC BY 4.0. The muscle surface stands in for the skin. Notes are drafts pending clinical review.
          </p>
        </div>
      </nav>

      {/* ---------------- stage ---------------- */}
      <section className="ax-feed ob-stage" aria-label={mode === "burns" ? "Burns body" : "Trauma body"}>
        <BurnsScene
          key={retry}
          mode={mode}
          burns={burns}
          view={view}
          onPick={toggle}
          onHover={setHovered}
          onReady={onReady}
          spots={spots}
          description={description}
        >
          {mode === "trauma" &&
            INJURIES.map((i) => (
              <button
                key={i.id}
                type="button"
                data-spot={i.id}
                className="bt-spot"
                aria-pressed={picked.includes(i.id)}
                aria-label={i.name}
                onClick={() => toggleInjury(i.id)}
              >
                <span className="bt-spot-dot" aria-hidden="true" />
                <span className="bt-spot-label">{i.name}</span>
              </button>
            ))}
        </BurnsScene>
        {ready === "loading" && (
          <p className="ax-status" role="status">
            <span className="ax-status-bar" aria-hidden="true" />
            Loading the body
          </p>
        )}
        {ready === "failed" && (
          <p className="ax-status ax-status--err" role="alert">
            The body did not load.{" "}
            <button
              type="button"
              className="ax-link"
              onClick={() => {
                setReady("loading");
                setRetry((r) => r + 1);
              }}
            >
              Try again
            </button>
          </p>
        )}
        <div className="ax-scrim" aria-hidden="true" />

        {mode === "burns" ? (
          <div className="ax-cap ob-cap">
            <h1 className="ax-name">{pct(a.tbsa)} burnt</h1>
            <p className="ax-meta">
              Lund and Browder · {BAND_NAME[band]}
              {a.tbsa > 0 ? (
                <>
                  {" "}
                  · Parkland <span className="ax-count">{fmt(a.parkland.total)} mL</span> in 24 h
                </>
              ) : null}
            </p>
            <p className="ax-line">
              {hoverRegion
                ? `${hoverRegion.name}: ${pct(percentOf(hoverRegion, band))}${burns[hoverRegion.id] ? `, ${depthById(burns[hoverRegion.id]).short.toLowerCase()}` : ""}.`
                : `Tap the body to paint a region as ${depthById(brush).short.toLowerCase()}; tap again to clear it. Drag to turn the body.`}
            </p>
            <div className="ob-controls">
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setView({ kind: view.kind === "front" ? "back" : "front", at: Date.now() })}>
                {view.kind === "front" ? "Turn to the back" : "Turn to the front"}
              </button>
              <button
                type="button"
                className="ax-btn ax-btn--ghost"
                onClick={() => {
                  setBurns({});
                  setSay("All burns cleared.");
                }}
                disabled={Object.keys(burns).length === 0}
              >
                Clear
              </button>
            </div>
          </div>
        ) : (
          <div className="ax-cap ob-cap">
            <h1 className="ax-name">{picked.length === 0 ? "Pick the injuries" : c.loss > 0 ? `Class ${["I", "II", "III", "IV"][c.cls - 1]} shock` : "No blood loss yet"}</h1>
            <p className="ax-meta">
              Estimated loss <span className="ax-count">{fmt(c.loss)} mL</span> · {Math.round(c.fraction * 100)}% of blood volume
            </p>
            <p className="ax-line">{picked.length === 0 ? "Tap a site on the skeleton, or tick injuries in the list, and see where the blood goes." : c.plan}</p>
            <div className="ob-controls">
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setView({ kind: view.kind === "front" ? "back" : "front", at: Date.now() })}>
                {view.kind === "front" ? "Turn to the back" : "Turn to the front"}
              </button>
              <button type="button" className="ax-btn ax-btn--ghost" onClick={() => setPicked([])} disabled={picked.length === 0}>
                Clear
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ---------------- results ---------------- */}
      <aside className="ax-side ob-side" id="bt-notes" tabIndex={-1} aria-label="Results">
        {mode === "burns" ? (
          <BurnsPanel burns={burns} patient={patient} setPatient={setPatient} />
        ) : (
          <TraumaPanel picked={picked} weight={weight} setWeight={setWeight} gcs={gcs} setGcs={setGcs} />
        )}
      </aside>

      <p className="ax-sr" aria-live="polite" aria-atomic="true">
        {say}
      </p>
    </div>
  );
}
