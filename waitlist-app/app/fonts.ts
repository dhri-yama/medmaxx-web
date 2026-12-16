import { Antonio, Public_Sans } from "next/font/google";

// The Anatomy and Past year analysis tabs share one type pair:
// names in tall condensed capitals, everything else in Public Sans.
export const display = Antonio({ subsets: ["latin"], weight: ["600", "700"], variable: "--ax-display", display: "swap" });
export const ui = Public_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--ax-ui", display: "swap" });
