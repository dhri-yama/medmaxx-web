"use client";

import { useState } from "react";
import { BUG_LEVELS, DRUG_LEVELS, compare, type Entity, type Temp } from "../../../lib/games/types";
import { usePools, useDailySet } from "../../../lib/games/content";
import {
  SHARE_FOOTER,
  puzzleNumber,
  recordDaily,
  useStoredJSON,
  useToday,
} from "../../../lib/games/store";
import { cheer } from "../../../lib/games/cheer";
import { GameShell, Picker, ShareButton } from "./shared";

const MAX_GUESSES = 8;
type Mode = "drug" | "bug";
type Saved = { g: string[] };
const EMPTY: Saved = { g: [] };

const TEMP_EMOJI: Record<Temp, string> = { Cold: "🟦", Cool: "🟩", Warm: "🟨", Hot: "🟧", Burning: "🟥" };

const CONFIG = {
  drug: { pool: "drugs", levels: DRUG_LEVELS, noun: "drug", label: "Hot Drug" },
  bug: { pool: "bugs", levels: BUG_LEVELS, noun: "bug", label: "Hot Bug" },
} as const;

export default function HotGame() {
  const today = useToday();
  const [mode, setMode] = useState<Mode>("drug");
  // 0 = today's mystery. n > 0 = practice: the mystery from n scheduled days earlier.
  const [back, setBack] = useState(0);
  const number = today === null ? 0 : puzzleNumber(today);
  const cfg = CONFIG[mode];
  const pools = usePools();
  const day = useDailySet<Entity>(`hot-${mode}`, today, back);
  const list = pools?.[cfg.pool];
  const target = day.items?.[0];

  return (
    <GameShell
      title="Hot or Cold"
      kicker="Pharmacology & microbiology"
      blurb="Find the mystery drug or bug. Every guess tells you how close you are."
      streakKeys={["hot-drug", "hot-bug"]}
      howTo={[
        "Pick a drug or a bug, then guess any name from the list.",
        "Each guess shows how close it is, from Cold to Burning.",
        "A green chip means your guess shares that family with the mystery one. Shared features show up too.",
        "You have 8 guesses. A new drug and a new bug appear every day.",
      ]}
    >
      <div className="g-tabs" role="tablist" aria-label="Choose what to guess">
        {(["drug", "bug"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={mode === m ? "is-on" : ""}
            onClick={() => {
              setMode(m);
              setBack(0);
            }}
          >
            {CONFIG[m].label}
          </button>
        ))}
      </div>

      {day.error ? (
        <p className="g-muted">Couldn&rsquo;t load today&rsquo;s mystery. Check your connection and refresh.</p>
      ) : today === null || !target || !list ? (
        <p className="g-muted">Loading today&rsquo;s mystery…</p>
      ) : (
        <Hunt
          key={`${mode}-${back}`}
          mode={mode}
          list={list}
          target={target}
          storageKey={back === 0 ? `mm:hot:${mode}:${today}` : null}
          label={back === 0 ? `${cfg.label} #${number}` : "Practice round"}
          number={number}
          onDone={() => back === 0 && recordDaily(`hot-${mode}`, today)}
          onNext={() => setBack((b) => b + 1)}
          onBackToDaily={back === 0 ? undefined : () => setBack(0)}
        />
      )}
    </GameShell>
  );
}

function Hunt({
  mode,
  list,
  target,
  storageKey,
  label,
  number,
  onDone,
  onNext,
  onBackToDaily,
}: {
  mode: Mode;
  list: Entity[];
  target: Entity;
  storageKey: string | null;
  label: string;
  number: number;
  onDone: () => void;
  onNext: () => void;
  onBackToDaily?: () => void;
}) {
  const cfg = CONFIG[mode];
  const byName = new Map<string, Entity>(list.map((x) => [x.name, x]));
  const [saved, setSaved] = useStoredJSON<Saved>(storageKey, EMPTY);

  const rows = saved.g.map((n) => byName.get(n)).filter((x): x is Entity => !!x).map((x) => compare(x, target));
  const solved = rows.some((r) => r.correct);
  const over = solved || rows.length >= MAX_GUESSES;

  const guess = (name: string) => {
    if (over) return;
    const next = { g: [...saved.g, name] };
    setSaved(next);
    cheer(name === target.name ? "win" : next.g.length >= MAX_GUESSES ? "lose" : "bad");
    if (name === target.name || next.g.length >= MAX_GUESSES) onDone();
  };

  const shareText = [
    `MedMaxx ${cfg.label} #${number}`,
    `${rows.map((r) => (r.correct ? "✅" : TEMP_EMOJI[r.temp])).join("")} ${solved ? `${rows.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`}`,
    SHARE_FOOTER,
  ].join("\n");

  return (
    <section className="g-card" aria-live="polite">
      <div className="g-meta">
        <span>{label}</span>
        <span>
          {rows.length} of {MAX_GUESSES} guesses
        </span>
      </div>

      {!over && (
        <div className="g-input-row">
          <Picker
            options={list.map((x) => x.name)}
            taken={saved.g}
            onPick={guess}
            placeholder={`Guess a ${cfg.noun}`}
          />
        </div>
      )}

      {rows.length === 0 && !over && (
        <p className="g-muted g-hot-hint">
          Try a well-known {cfg.noun} to start. Its chips will show which families the mystery {cfg.noun} belongs to.
        </p>
      )}

      <ul className="g-hot-list">
        {[...rows].reverse().map((r) => (
          <li key={r.guess.name} className={`g-hot t-${r.temp.toLowerCase()}${r.correct ? " is-correct" : ""}`}>
            <div className="g-hot-top">
              <b>{r.guess.name}</b>
              <span className="g-temp">{r.correct ? "Correct" : r.temp}</span>
            </div>
            <div className="g-bar" aria-hidden="true">
              <i style={{ width: `${Math.max(4, r.score)}%` }} />
            </div>
            <div className="g-chips">
              {([r.guess.l1, r.guess.l2, r.guess.l3] as const).map((v, i) =>
                v ? (
                  <span key={i} className={`g-chip ${r.match[i] ? "is-yes" : "is-no"}`} title={cfg.levels[i]}>
                    {cfg.levels[i]}: {v}
                  </span>
                ) : null,
              )}
              {r.shared.map((t) => (
                <span key={t} className="g-chip is-yes is-tag">
                  Shared: {t}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>

      {over && (
        <>
          <div className={`g-result ${solved ? "is-win" : "is-loss"}`}>
            {solved ? `Found it in ${rows.length} ${rows.length === 1 ? "guess" : "guesses"}.` : "Out of guesses."} The mystery{" "}
            {cfg.noun} is <b>{target.name}</b>.
            <span className="g-reveal">
              {[target.l1, target.l2, target.l3].filter(Boolean).join(" › ")}
              {target.tags.length ? ` · ${target.tags.join(", ")}` : ""}
            </span>
          </div>
          <ShareButton text={shareText} />
          <div className="g-actions">
            <button type="button" className="g-btn" onClick={onNext}>
              Practise another
            </button>
            {onBackToDaily && (
              <button type="button" className="g-btn" onClick={onBackToDaily}>
                Back to today&rsquo;s {cfg.noun}
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
