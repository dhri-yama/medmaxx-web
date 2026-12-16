// A small figure showing where the skull sits in the whole body.
export default function BodyLocator({ label }: { label: string }) {
  return (
    <figure className="ax-locator">
      <svg viewBox="0 0 64 150" role="img" aria-label={`Where it is in the body: ${label}`}>
        <g className="ax-locator-body">
          <path d="M26 27 h12 v6 h-12 z" />
          <path d="M18 34 Q32 30 46 34 L48 72 Q47 82 44 86 L20 86 Q17 82 16 72 Z" />
          <path d="M18 36 L9 72 L12 74 L22 44" />
          <path d="M46 36 L55 72 L52 74 L42 44" />
          <path d="M21 86 L19 144 L27 144 L31 92 L33 92 L37 144 L45 144 L43 86 Z" />
        </g>
        <circle className="ax-locator-glow" cx="32" cy="15" r="15" />
        <ellipse className="ax-locator-head" cx="32" cy="15" rx="9.5" ry="11" />
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  );
}
