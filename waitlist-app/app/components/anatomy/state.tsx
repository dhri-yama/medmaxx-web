"use client";

// Shared state for the Anatomy tab: one body (male or female), every system as a layer,
// and a feed of structures the student steps through. Every part of the tab reads and
// changes this store through useAnatomy(). Direction: .impeccable/surfaces/app-anatomy-page-tsx.md

import { createContext, useContext, useMemo, useReducer, type Dispatch, type ReactNode } from "react";
import { entriesFor, entryById, REGIONS, SYSTEMS, type Entry, type Region, type Sex, type Side, type System } from "../../../lib/anatomy/catalog";
import type { View } from "../../../lib/anatomy/types";

export type { Entry, Region, Sex, Side, System };

/** A structure and, for paired ones, the side that was tapped. */
export type Pick = { id: string; side: Side };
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
export type CameraAsk = DistributiveOmit<CameraRequest, "at">;

export type Flash = { id: string; tone: "right" | "wrong" | "answer"; at: number } | null;
export type LayerStatus = "idle" | "loading" | "ready" | "failed";

export type State = {
  sex: Sex;
  /** Which systems are drawn. */
  systems: Record<System, boolean>;
  /** The feed walks this region, or the whole body. */
  region: Region | "all";
  /** The structure the feed is on. */
  selected: Pick | null;
  hover: Pick | null;
  /** Structure ids the student has hidden. */
  hidden: string[];
  /** Fade everything but the selection. */
  xray: boolean;
  labels: LabelMode;
  mode: Mode;
  /** Set by the scene when the student taps a structure in "quiz-find". */
  quizPick: (Pick & { at: number }) | null;
  /** The structure "quiz-name" asks about; the scene highlights it. */
  quizTarget: string | null;
  flash: Flash;
  camera: CameraRequest | null;
  /** Short message for the screen-reader live region. */
  announce: { text: string; at: number } | null;
  /** Download state of each layer file. */
  layers: Record<string, LayerStatus>;
  /** Direction of the last step through the feed (0 when a structure was picked directly). */
  stepDir: 1 | -1 | 0;
};

export type Action =
  | { type: "setSex"; sex: Sex }
  | { type: "select"; pick: Pick | null }
  | { type: "step"; dir: 1 | -1 }
  | { type: "hover"; pick: Pick | null }
  | { type: "setRegion"; region: Region | "all" }
  | { type: "toggleSystem"; system: System }
  | { type: "setSystems"; systems: Partial<Record<System, boolean>> }
  | { type: "hide"; id: string }
  | { type: "show"; id: string }
  | { type: "toggleHidden"; id: string }
  | { type: "isolate"; id: string }
  | { type: "showAll" }
  | { type: "toggleXray" }
  | { type: "setLabels"; labels: LabelMode }
  | { type: "cycleLabels" }
  | { type: "setMode"; mode: Mode }
  | { type: "quizPick"; pick: Pick }
  | { type: "setQuizTarget"; id: string | null }
  | { type: "flash"; id: string; tone: "right" | "wrong" | "answer" }
  | { type: "camera"; request: CameraAsk }
  | { type: "announce"; text: string }
  | { type: "layer"; layer: string; status: LayerStatus };

const DEFAULT_SYSTEMS: Record<System, boolean> = { bone: true, muscle: true, artery: false, vein: false, nerve: false, organ: false };

export function initialState(sex: Sex = "male"): State {
  return {
    sex,
    systems: { ...DEFAULT_SYSTEMS },
    region: "all",
    selected: null,
    hover: null,
    hidden: [],
    xray: true,
    labels: "selected",
    mode: "explore",
    quizPick: null,
    quizTarget: null,
    flash: null,
    camera: null,
    announce: null,
    layers: {},
    stepDir: 0,
  };
}

const now = () => Date.now() + Math.random();
const say = (text: string) => ({ text, at: now() });
const nameOf = (id: string) => entryById(id)?.name ?? "Structure";
const allOn = () => Object.fromEntries(SYSTEMS.map((s) => [s.id, true])) as Record<System, boolean>;
const REGION_ORDER = new Map(REGIONS.map((r, i) => [r.id, i]));

/** Is this structure drawn right now? */
export function isVisible(s: State, e: Entry): boolean {
  return s.systems[e.system] && !s.hidden.includes(e.id) && (e.sex === "both" || e.sex === s.sex);
}

/**
 * The feed: every structure the student can step to, in order. The current region (or
 * the whole body), systems that are on, nothing hidden. Region by region, top to bottom.
 */
export function feedOf(s: State): Entry[] {
  return entriesFor(s.sex)
    .filter((e) => isVisible(s, e) && (s.region === "all" || e.region === s.region))
    .sort((a, b) => REGION_ORDER.get(a.region)! - REGION_ORDER.get(b.region)! || b.centre[1] - a.centre[1]);
}

/**
 * The track the feed steps along: the selected structure's region and system (the feed's
 * promise is "the next structure of the same kind, nearby"). With nothing selected, the
 * first system that is on, region by region.
 */
export function trackOf(s: State): Entry[] {
  const all = feedOf(s);
  const sel = s.selected ? entryById(s.selected.id) : undefined;
  if (sel) return all.filter((e) => e.region === sel.region && e.system === sel.system);
  const first = SYSTEMS.find((x) => all.some((e) => e.system === x.id));
  return first ? all.filter((e) => e.system === first.id) : [];
}

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "setSex": {
      if (a.sex === s.sex) return s;
      const keep = s.selected && entryById(s.selected.id);
      const stays = keep && (keep.sex === "both" || keep.sex === a.sex);
      return { ...s, sex: a.sex, selected: stays ? s.selected : null, quizTarget: null, announce: say(a.sex === "female" ? "Female body" : "Male body") };
    }
    case "select": {
      if (!a.pick) return { ...s, selected: null, announce: s.selected ? say("Selection cleared") : s.announce };
      const e = entryById(a.pick.id);
      if (!e) return s;
      const side = a.pick.side ? `, ${a.pick.side}` : "";
      return {
        ...s,
        selected: a.pick,
        sex: e.sex === "both" ? s.sex : e.sex,
        hidden: s.hidden.filter((id) => id !== e.id),
        systems: s.systems[e.system] ? s.systems : { ...s.systems, [e.system]: true },
        region: s.region === "all" || s.region === e.region ? s.region : e.region,
        stepDir: 0,
        announce: say(`${e.name}${side}. ${REGIONS.find((r) => r.id === e.region)?.name}, ${SYSTEMS.find((x) => x.id === e.system)?.name.toLowerCase()}.`),
      };
    }
    case "step": {
      const feed = trackOf(s);
      if (!feed.length) return s;
      const at = s.selected ? feed.findIndex((e) => e.id === s.selected!.id) : -1;
      const next = feed[(at + a.dir + feed.length) % feed.length];
      return { ...reducer(s, { type: "select", pick: { id: next.id, side: null } }), stepDir: a.dir };
    }
    case "hover":
      return { ...s, hover: a.pick };
    case "setRegion": {
      // Choosing a region is a step back to look at it whole: a selection stays only when it
      // lies inside the region (it is the student's place in it); "Whole body" always zooms out.
      const sel = s.selected ? entryById(s.selected.id) : undefined;
      const keep = a.region !== "all" && sel?.region === a.region;
      const name = a.region === "all" ? "Whole body" : REGIONS.find((r) => r.id === a.region)!.name;
      return { ...s, region: a.region, selected: keep ? s.selected : null, stepDir: 0, announce: say(name) };
    }
    case "toggleSystem": {
      const systems = { ...s.systems, [a.system]: !s.systems[a.system] };
      const off = s.selected && entryById(s.selected.id)?.system === a.system && !systems[a.system];
      const name = SYSTEMS.find((x) => x.id === a.system)!.name;
      return { ...s, systems, selected: off ? null : s.selected, announce: say(`${name} ${systems[a.system] ? "shown" : "hidden"}`) };
    }
    case "setSystems":
      return { ...s, systems: { ...s.systems, ...a.systems } };
    case "hide":
      return {
        ...s,
        hidden: s.hidden.includes(a.id) ? s.hidden : [...s.hidden, a.id],
        selected: s.selected?.id === a.id ? null : s.selected,
        announce: say(`${nameOf(a.id)} hidden`),
      };
    case "show":
      return { ...s, hidden: s.hidden.filter((id) => id !== a.id), announce: say(`${nameOf(a.id)} shown`) };
    case "toggleHidden":
      return reducer(s, { type: s.hidden.includes(a.id) ? "show" : "hide", id: a.id });
    case "isolate": {
      const e = entryById(a.id);
      if (!e) return s;
      return {
        ...s,
        hidden: entriesFor(s.sex).filter((x) => x.id !== a.id).map((x) => x.id),
        systems: { ...s.systems, [e.system]: true },
        announce: say(`Showing only ${e.name}`),
      };
    }
    case "showAll":
      return { ...s, hidden: [], systems: s.hidden.length ? s.systems : allOn(), announce: say("Showing everything") };
    case "toggleXray":
      return { ...s, xray: !s.xray, announce: say(`X-ray ${s.xray ? "off" : "on"}`) };
    case "setLabels":
      return { ...s, labels: a.labels, announce: say(`Labels: ${a.labels}`) };
    case "cycleLabels":
      return reducer(s, { type: "setLabels", labels: s.labels === "off" ? "selected" : s.labels === "selected" ? "all" : "off" });
    case "setMode":
      return {
        ...s,
        mode: a.mode,
        selected: a.mode === "explore" ? s.selected : null,
        quizPick: null,
        quizTarget: null,
        flash: null,
        announce: say(a.mode === "explore" ? "Explore" : a.mode === "quiz-find" ? "Quiz: find it" : "Quiz: name it"),
      };
    case "quizPick":
      return { ...s, quizPick: { ...a.pick, at: now() } };
    case "setQuizTarget":
      return { ...s, quizTarget: a.id };
    case "flash":
      return { ...s, flash: { id: a.id, tone: a.tone, at: now() } };
    case "camera":
      return { ...s, camera: { ...a.request, at: now() } as CameraRequest };
    case "announce":
      return { ...s, announce: say(a.text) };
    case "layer":
      return { ...s, layers: { ...s.layers, [a.layer]: a.status } };
  }
}

/** feed: everything in view (the list, the quiz). track: what up and down step through. */
type Store = { state: State; dispatch: Dispatch<Action>; entries: Entry[]; feed: Entry[]; track: Entry[] };
const AnatomyContext = createContext<Store | null>(null);

export function AnatomyProvider({ children, initial }: { children: ReactNode; initial?: (s: State) => State }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => (initial ? initial(initialState()) : initialState()));
  const entries = useMemo(() => entriesFor(state.sex), [state.sex]);
  const feed = useMemo(() => feedOf(state), [state]);
  const track = useMemo(() => trackOf(state), [state]);
  const value = useMemo(() => ({ state, dispatch, entries, feed, track }), [state, entries, feed, track]);
  return <AnatomyContext.Provider value={value}>{children}</AnatomyContext.Provider>;
}

export function useAnatomy(): Store {
  const store = useContext(AnatomyContext);
  if (!store) throw new Error("useAnatomy must be used inside <AnatomyProvider>");
  return store;
}
