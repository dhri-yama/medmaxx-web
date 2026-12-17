// Renderer settings shared by every 3D view. Phones render at most 1.5 device pixels per CSS
// pixel: on a 3x screen that is a quarter of the pixel work, and still sharp.

const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

export const DPR: [number, number] = touch ? [1, 1.5] : [1, 2];
export const GL = { alpha: true, antialias: true, powerPreference: "high-performance" as const };
