import { track } from "../analytics";

/** Tiny event bus: games call cheer(), the blob crew and confetti listen. */
export type Cheer = "good" | "bad" | "win" | "lose";

export const CHEER_EVENT = "mm:cheer";

export function cheer(kind: Cheer) {
  if (typeof window === "undefined") return;
  if (kind === "win" || kind === "lose") track("game_result", { result: kind, page: window.location.pathname });
  window.dispatchEvent(new CustomEvent<Cheer>(CHEER_EVENT, { detail: kind }));
}
