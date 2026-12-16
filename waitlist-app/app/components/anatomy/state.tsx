"use client";

// Shared state for the Anatomy tab. Every part of the tab (scene, toolbar, navigator,
// info card, quiz) reads and changes the same store through useAnatomy().
// See docs/anatomy-redesign.md for who owns which component.

import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from "react";
import { BODY } from "../../../lib/anatomy/body";
import { BONES } from "../../../lib/anatomy/skull";
import { SYSTEMS, systemOf, type SystemId } from "../../../lib/anatomy/systems";
import type { Structure, View } from "../../../lib/anatomy/types";

export type ModelName = "skull" | "body";
export type Side = "right" | "left" | null;
/** A structure in the current model's list, and which side was tapped (paired ones). */
export type Pick = { index: number; side: Side };

export type LabelMode = "off" | "selected" | "all";
export type Mode = "explore" | "quiz-find" | "quiz-name";

/** A one-off request to the camera; `at` changes each time so the same request can repeat. */
export type CameraRequest =
  | { kind: "view"; view: View; at: number }
  | { kind: "reset"; at: number }
  | { kind: "zoom"; factor: number; at: number }
  | { kind: "frame"; at: number }
  | { kind: "orbit"; yaw: number; pitch: number; at: number };

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
/** A camera request as sent with dispatch, without its `at`. */
export type CameraAsk = DistributiveOmit<CameraRequest, "at">;

/** Brief colour flash on structures, for quiz feedback. */
export type Flash = { index: number; tone: "right" | "wrong" | "answer"; at: number } | null;

export type State = {
  model: ModelName;
  selected: Pick | null;
  hover: Pick | null;
  /** Structure indexes the user has hidden in the current model. */
  hidden: number[];
  /** System visibility (body model; the skull is all "skeletal"). */
  systems: Record<SystemId, boolean>;
  xray: boolean;
  labels: LabelMode;
  explode: boolean;
  mode: Mode;
  /** Set by the scene when the user taps a structure in "quiz-find" mode; the quiz reads it. */
  quizPick: (Pick & { at: number }) | null;
  /** The structure the "quiz-name" mode is asking about; the scene highlights it. */
  quizTarget: number | null;
  flash: Flash;
  camera: CameraRequest | null;
  /** Short message for the screen-reader live region. */
  announce: { text: string; at: number } | null;
  status: "loading" | "ready" | "failed";
  /** Model download progress, 0 to 1. */
  progress: number;
};

export type Action =
  | { type: "setModel"; model: ModelName }
  | { type: "select"; pick: Pick | null }
  /** Switch to another model and select one of its structures there. */
  | { type: "openIn"; model: ModelName; pick: Pick }
  | { type: "hover"; pick: Pick | null }
  | { type: "hide"; index: number }
  | { type: "show"; index: number }
  | { type: "toggleHidden"; index: number }
  /** Make one structure visible, turning its system on if needed (others in that system stay hidden). */
  | { type: "reveal"; index: number }
  | { type: "isolate"; index: number }
  | { type: "showAll" }
  | { type: "toggleSystem"; system: SystemId }
  | { type: "setSystems"; systems: Partial<Record<SystemId, boolean>> }
  | { type: "toggleXray" }
  | { type: "setLabels"; labels: LabelMode }
  | { type: "cycleLabels" }
  | { type: "toggleExplode" }
  | { type: "setMode"; mode: Mode }
  | { type: "quizPick"; pick: Pick }
  | { type: "setQuizTarget"; index: number | null }
  | { type: "flash"; index: number; tone: "right" | "wrong" | "answer" }
  | { type: "camera"; request: CameraAsk }
  | { type: "announce"; text: string }
  | { type: "status"; status: State["status"] }
  | { type: "progress"; progress: number };

export const MODEL_STRUCTURES: Record<ModelName, Structure[]> = { body: BODY, skull: BONES };

const allSystems = (on: boolean) => Object.fromEntries(SYSTEMS.map((s) => [s.id, on])) as Record<SystemId, boolean>;

export function initialState(model: ModelName = "body"): State {
  return {
    model,
    selected: null,
    hover: null,
    hidden: [],
    systems: allSystems(true),
    xray: true,
    labels: "selected",
    explode: false,
    mode: "explore",
    quizPick: null,
    quizTarget: null,
    flash: null,
    camera: null,
    announce: null,
    status: "loading",
    progress: 0,
  };
}

const now = () => Date.now() + Math.random();
const say = (text: string) => ({ text, at: now() });
const nameOf = (s: State, i: number) => MODEL_STRUCTURES[s.model][i]?.name ?? "Structure";

/** Is this structure currently drawn? (Not hidden, and its system is on.) */
export function isVisible(s: State, index: number): boolean {
  const st = MODEL_STRUCTURES[s.model][index];
  if (!st || s.hidden.includes(index)) return false;
  return s.model === "skull" || s.systems[systemOf(st)];
}

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "setModel":
      if (a.model === s.model) return s;
      return { ...initialState(a.model), labels: s.labels, xray: s.xray, mode: s.mode === "explore" ? "explore" : s.mode };
    case "openIn":
      return reducer(reducer(s, { type: "setModel", model: a.model }), { type: "select", pick: a.pick });
    case "select": {
      if (!a.pick) return { ...s, selected: null, announce: s.selected ? say("Selection cleared") : s.announce };
      const st = MODEL_STRUCTURES[s.model][a.pick.index];
      if (!st) return s;
      const sys = systemOf(st);
      const side = a.pick.side ? `, ${a.pick.side}` : "";
      return {
        ...s,
        selected: a.pick,
        hidden: s.hidden.filter((i) => i !== a.pick!.index),
        systems: s.model === "body" && !s.systems[sys] ? { ...s.systems, [sys]: true } : s.systems,
        announce: say(`${st.name}${side} selected. ${st.group}.`),
      };
    }
    case "hover":
      return { ...s, hover: a.pick };
    case "hide":
      return {
        ...s,
        hidden: s.hidden.includes(a.index) ? s.hidden : [...s.hidden, a.index],
        selected: s.selected?.index === a.index ? null : s.selected,
        announce: say(`${nameOf(s, a.index)} hidden`),
      };
    case "show":
      return { ...s, hidden: s.hidden.filter((i) => i !== a.index), announce: say(`${nameOf(s, a.index)} shown`) };
    case "reveal": {
      const st = MODEL_STRUCTURES[s.model][a.index];
      if (!st) return s;
      const sys = systemOf(st);
      if (s.model === "skull" || s.systems[sys]) return reducer(s, { type: "show", index: a.index });
      const sameSystem = MODEL_STRUCTURES[s.model].map((x, i) => (systemOf(x) === sys && i !== a.index ? i : -1)).filter((i) => i >= 0);
      return {
        ...s,
        systems: { ...s.systems, [sys]: true },
        hidden: [...new Set([...s.hidden.filter((i) => i !== a.index), ...sameSystem])],
        announce: say(`${st.name} shown`),
      };
    }
    case "toggleHidden":
      return reducer(s, { type: s.hidden.includes(a.index) ? "show" : "hide", index: a.index });
    case "isolate": {
      const all = MODEL_STRUCTURES[s.model].map((_, i) => i);
      return {
        ...s,
        hidden: all.filter((i) => i !== a.index),
        systems: allSystems(true),
        announce: say(`Showing only ${nameOf(s, a.index)}`),
      };
    }
    case "showAll":
      return { ...s, hidden: [], systems: allSystems(true), announce: say("Showing everything") };
    case "toggleSystem": {
      const systems = { ...s.systems, [a.system]: !s.systems[a.system] };
      const name = SYSTEMS.find((x) => x.id === a.system)?.name ?? a.system;
      const sel = s.selected && systemOf(MODEL_STRUCTURES[s.model][s.selected.index]) === a.system && !systems[a.system];
      return { ...s, systems, selected: sel ? null : s.selected, announce: say(`${name} ${systems[a.system] ? "shown" : "hidden"}`) };
    }
    case "setSystems":
      return { ...s, systems: { ...s.systems, ...a.systems } };
    case "toggleXray":
      return { ...s, xray: !s.xray, announce: say(`X-ray ${s.xray ? "off" : "on"}`) };
    case "setLabels":
      return { ...s, labels: a.labels, announce: say(`Labels: ${a.labels}`) };
    case "cycleLabels": {
      const next: LabelMode = s.labels === "off" ? "selected" : s.labels === "selected" ? "all" : "off";
      return reducer(s, { type: "setLabels", labels: next });
    }
    case "toggleExplode":
      return { ...s, explode: !s.explode, announce: say(s.explode ? "Put together" : "Pulled apart") };
    case "setMode":
      return {
        ...s,
        mode: a.mode,
        selected: a.mode === "explore" ? s.selected : null,
        quizPick: null,
        quizTarget: null,
        flash: null,
        announce: say(a.mode === "explore" ? "Explore mode" : a.mode === "quiz-find" ? "Quiz: find it" : "Quiz: name it"),
      };
    case "quizPick":
      return { ...s, quizPick: { ...a.pick, at: now() } };
    case "setQuizTarget":
      return { ...s, quizTarget: a.index };
    case "flash":
      return { ...s, flash: { index: a.index, tone: a.tone, at: now() } };
    case "camera":
      return { ...s, camera: { ...a.request, at: now() } as CameraRequest };
    case "announce":
      return { ...s, announce: say(a.text) };
    case "status":
      return { ...s, status: a.status };
    case "progress":
      return { ...s, progress: a.progress };
  }
}

type Store = { state: State; dispatch: Dispatch<Action>; structures: Structure[] };
const AnatomyContext = createContext<Store | null>(null);

export function AnatomyProvider({ children, model }: { children: ReactNode; model?: ModelName }) {
  const [state, dispatch] = useReducer(reducer, model, initialState);
  const value = useMemo(() => ({ state, dispatch, structures: MODEL_STRUCTURES[state.model] }), [state]);
  return <AnatomyContext.Provider value={value}>{children}</AnatomyContext.Provider>;
}

export function useAnatomy(): Store {
  const store = useContext(AnatomyContext);
  if (!store) throw new Error("useAnatomy must be used inside <AnatomyProvider>");
  return store;
}
