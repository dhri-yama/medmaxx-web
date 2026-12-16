// Body systems, for the system chips and visibility toggles in the Anatomy tab.

import type { Structure } from "./types";

export type SystemId =
  | "skeletal"
  | "nervous"
  | "sensory"
  | "cardiovascular"
  | "respiratory"
  | "digestive"
  | "urinary"
  | "endocrine"
  | "reproductive";

export const SYSTEMS: { id: SystemId; name: string; swatch: string }[] = [
  { id: "skeletal", name: "Skeleton", swatch: "#e6dcc6" },
  { id: "nervous", name: "Nervous", swatch: "#e3cf96" },
  { id: "sensory", name: "Sense organs", swatch: "#eee8de" },
  { id: "cardiovascular", name: "Heart and vessels", swatch: "#b23a3f" },
  { id: "respiratory", name: "Respiratory", swatch: "#d99491" },
  { id: "digestive", name: "Digestive", swatch: "#d2917c" },
  { id: "urinary", name: "Urinary", swatch: "#d9b76c" },
  { id: "endocrine", name: "Endocrine and immune", swatch: "#d7a54d" },
  { id: "reproductive", name: "Reproductive", swatch: "#ba786e" },
];

const ORGAN_SYSTEM: Record<string, SystemId> = {
  brain: "nervous",
  cerebellum: "nervous",
  spinalcord: "nervous",
  eye: "sensory",
  tongue: "digestive",
  heart: "cardiovascular",
  aorta: "cardiovascular",
  lung: "respiratory",
  trachea: "respiratory",
  diaphragm: "respiratory",
  oesophagus: "digestive",
  stomach: "digestive",
  liver: "digestive",
  gallbladder: "digestive",
  pancreas: "digestive",
  duodenum: "digestive",
  smallintestine: "digestive",
  largeintestine: "digestive",
  appendix: "digestive",
  rectum: "digestive",
  kidney: "urinary",
  bladder: "urinary",
  adrenal: "endocrine",
  thymus: "endocrine",
  prostate: "reproductive",
};

export function systemOf(s: Structure): SystemId {
  return s.system === "bone" ? "skeletal" : ORGAN_SYSTEM[s.id] ?? "digestive";
}

/** Systems that have at least one structure in this list, in display order. */
export function systemsIn(structures: Structure[]): SystemId[] {
  const present = new Set(structures.map(systemOf));
  return SYSTEMS.filter((s) => present.has(s.id)).map((s) => s.id);
}
