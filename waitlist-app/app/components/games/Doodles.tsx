// Playful blob characters for the games hub. Thick dark outline, flat fills.

type P = { className?: string; body?: string };

const INK = "#1d1209";
const svg = {
  viewBox: "0 0 120 120",
  fill: "none",
  stroke: INK,
  strokeWidth: 4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function Body({ fill }: { fill: string }) {
  return (
    <>
      <path d="M44 106v8M74 106v8" />
      <path d="M26 104C10 70 20 30 58 22c38-7 54 30 40 82z" fill={fill} />
      <path d="M45 58q5-7 11 0M67 58q5-7 11 0M54 70q8 9 16 0" />
    </>
  );
}

export function CaseChar({ className, body = "#d4e04a" }: P) {
  return (
    <svg {...svg} className={className}>
      <Body fill={body} />
      <path d="M26 84q-14 4-14-12M98 84q12 0 12-14" />
      <rect x="40" y="86" width="42" height="28" rx="5" fill="#f3e9dc" />
      <rect x="53" y="82" width="16" height="8" rx="3" fill="#b9a8f5" />
      <path d="M46 102h8l3-8 5 14 3-6h6" strokeWidth="3" />
    </svg>
  );
}

export function GridChar({ className, body = "#f3c969" }: P) {
  return (
    <svg {...svg} className={className}>
      <Body fill={body} />
      <path d="M26 82q-14 2-14 16M96 80q12 4 14 10" />
      <rect x="76" y="82" width="16" height="14" rx="4" fill="#b9a8f5" />
      <rect x="94" y="82" width="16" height="14" rx="4" fill="#f3e9dc" />
      <rect x="76" y="98" width="16" height="14" rx="4" fill="#f3e9dc" />
      <rect x="94" y="98" width="16" height="14" rx="4" fill="#d4e04a" />
    </svg>
  );
}

export function RulerChar({ className, body = "#8fc4ff" }: P) {
  return (
    <svg {...svg} className={className}>
      <Body fill={body} />
      <path d="M26 84q-14 2-14 12M98 84q12 2 12 12" />
      <rect x="14" y="94" width="92" height="18" rx="5" fill="#f3e9dc" />
      <path d="M28 94v8M42 94v11M56 94v8M70 94v11M84 94v8M98 94v11" strokeWidth="3" />
    </svg>
  );
}

export function PairChar({ className, body = "#ff9d8a" }: P) {
  return (
    <svg {...svg} className={className}>
      <Body fill={body} />
      <path d="M26 80q-10-14-6-30M98 80q10-14 6-30" />
      <g transform="rotate(-12 18 40)">
        <rect x="4" y="22" width="26" height="32" rx="5" fill="#f3e9dc" />
        <text x="17" y="46" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK} stroke="none">A</text>
      </g>
      <g transform="rotate(12 102 40)">
        <rect x="90" y="22" width="26" height="32" rx="5" fill="#b9a8f5" />
        <text x="103" y="46" textAnchor="middle" fontSize="18" fontWeight="800" fill={INK} stroke="none">B</text>
      </g>
    </svg>
  );
}

export function HotChar({ className, body = "#ff9d8a" }: P) {
  return (
    <svg {...svg} className={className}>
      <Body fill={body} />
      <path d="M26 84q-14 2-14 14M96 84q6 4 8 10" />
      <rect x="98" y="38" width="12" height="46" rx="6" fill="#f3e9dc" />
      <circle cx="104" cy="88" r="9" fill="#ff5a4a" />
      <path d="M104 52v32" stroke="#ff5a4a" strokeWidth="5" />
    </svg>
  );
}

/** Mascot for the streak tile: a little flame-bellied blob. */
export function StreakChar({ className, body = "#f08a5d" }: P) {
  return (
    <svg {...svg} className={className}>
      <Body fill={body} />
      <path d="M26 84q-14-4-14-20M98 84q14-4 14-20" />
      <path d="M60 86c-9 6-9 16 0 20 9-4 9-14 0-20z" fill="#f3e9dc" strokeWidth="3" />
    </svg>
  );
}

export function Cursor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M2.5 1.5l11 5-4.6 1.8L6.8 13z" fill="currentColor" />
    </svg>
  );
}

export const DOODLES = {
  case: CaseChar,
  connections: GridChar,
  ballpark: RulerChar,
  "this-or-that": PairChar,
  hot: HotChar,
} as const;
