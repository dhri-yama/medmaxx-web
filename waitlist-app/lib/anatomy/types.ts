// Shared shape for everything you can click in the Anatomy tab.
// DRAFT content: every entry needs a doctor's review before launch.

export type System = "bone" | "organ";

/** A preset angle. The model faces +Z with its right side on -X. */
export type View = "front" | "side" | "back" | "base" | "top";

export type Structure = {
  id: string;
  name: string;
  system: System;
  /** Heading it is listed under, e.g. "Cranium", "Upper limb", "Abdomen". */
  group: string;
  /** Paired structures have a right and a left piece. */
  paired: boolean;
  /**
   * BodyParts3D concept IDs (FMA) whose meshes make it up.
   * Paired: [right, left]. Unpaired: one or more pieces, all midline.
   */
  parts: string[];
  /** One line: what it is and where it sits. */
  summary: string;
  /** Where you can feel it on yourself, if you can. */
  feel?: string;
  /** Bones it meets (bones) or what lies around it (organs). */
  joins: string;
  /** Landmarks, openings or key facts. */
  landmarks: { name: string; detail: string }[];
  /** High-yield clinical points. */
  clinical: string[];
  /** Best angle for a structure that sits deep inside; others turn to face the viewer. */
  view?: View;
  /** Opens another, more detailed model (the skull). */
  opens?: "skull";
};

export const SYSTEM_LABEL: Record<System, { joins: string; landmarks: string }> = {
  bone: { joins: "Meets", landmarks: "Openings and landmarks" },
  organ: { joins: "Neighbours", landmarks: "Key facts" },
};
