// The Anatomy tab's glyph set: one outline family, 1.75px stroke on a 24px grid, currentColor.

const PATHS = {
  isolate: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3.5l8.5 4.25L12 12 3.5 7.75z" />
      <path d="M3.5 12L12 16.25 20.5 12M3.5 16.25L12 20.5l8.5-4.25" />
    </>
  ),
  notes: (
    <>
      <path d="M6 3.5h8.5l3.5 3.5v13.5H6z" />
      <path d="M9.5 11.5h5M9.5 15h5" />
    </>
  ),
  quiz: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.8.35-1 .9-1 1.85" />
      <path d="M12 16.6v.4" />
    </>
  ),
  share: (
    <>
      <path d="M12 3.5v11M7.5 8L12 3.5 16.5 8" />
      <path d="M5 13.5v7h14v-7" />
    </>
  ),
  browse: (
    <>
      <path d="M4 6h16M4 12h16M4 18h10" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </>
  ),
  hide: (
    <>
      <path d="M3.5 12s3-6 8.5-6 8.5 6 8.5 6-3 6-8.5 6-8.5-6-8.5-6z" />
      <path d="M4.5 19.5l15-15" />
    </>
  ),
  show: (
    <>
      <path d="M3.5 12s3-6 8.5-6 8.5 6 8.5 6-3 6-8.5 6-8.5-6-8.5-6z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  xray: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v17" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17" fill="currentColor" fillOpacity=".25" stroke="none" />
    </>
  ),
  label: (
    <>
      <path d="M4 5.5h10.5l5.5 6.5-5.5 6.5H4z" />
      <circle cx="8.5" cy="12" r="1" />
    </>
  ),
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  reset: (
    <>
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
      <path d="M4.5 4v4h4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  keyboard: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
      <path d="M6 9.5h.01M9.5 9.5h.01M13 9.5h.01M16.5 9.5h.01M6 12.5h.01M18 12.5h.01M8 15h8" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  // Shared with the Past year analysis tab.
  star: <path d="M12 3.5l2.6 5.3 5.9.85-4.25 4.15 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.65l5.9-.85z" />,
  chevron: <path d="M9 5.5l6.5 6.5L9 18.5" />,
  up: <path d="M12 19V5.5M6.5 11L12 5.5l5.5 5.5" />,
  down: <path d="M12 5v13.5M6.5 13L12 18.5l5.5-5.5" />,
  filter: <path d="M3.5 6h17M7 12h10M10.5 18h3" />,
} as const;

export type GlyphName = keyof typeof PATHS;

export default function Glyph({ name, size = 24, className }: { name: GlyphName; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
