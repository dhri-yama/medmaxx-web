"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/analysis", label: "Past year analysis" },
  { href: "/games", label: "Games" },
];

export default function NavBar() {
  const path = (usePathname() ?? "/").replace(/\/$/, "") || "/";
  return (
    <header className="nav">
      <nav className="nav-pill" aria-label="Main">
        <ul>
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={href === "/" ? (path === "/" ? "page" : undefined) : path === href || path.startsWith(href + "/") ? "page" : undefined}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/" className="nav-cta">
          Join waitlist
        </Link>
      </nav>
    </header>
  );
}
