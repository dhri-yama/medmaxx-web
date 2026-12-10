/** Tiny event bus: games call cheer(), the blob crew and confetti listen. */
export type Cheer = "good" | "bad" | "win" | "lose";

export const CHEER_EVENT = "mm:cheer";

export function cheer(kind: Cheer) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<Cheer>(CHEER_EVENT, { detail: kind }));
}
