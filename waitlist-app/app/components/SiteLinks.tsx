import Link from "next/link";

// Footer links for the reading pages, so every article and data page links to the rest.
const LINKS = [
  { href: "/analysis/neet-pg", label: "NEET PG weightage" },
  { href: "/analysis/ini-cet", label: "INI-CET weightage" },
  { href: "/blog", label: "Blog" },
  { href: "/simulators", label: "Simulators" },
  { href: "/games", label: "Games" },
  { href: "/anatomy", label: "3D anatomy" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/methodology", label: "How the analysis is made" },
  { href: "/privacy", label: "Privacy" },
];

export default function SiteLinks() {
  return (
    <footer className="site-links">
      <nav aria-label="More from MedMaxx">
        <ul>
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
