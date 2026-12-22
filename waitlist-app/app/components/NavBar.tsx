"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/analysis", label: "Past year analysis" },
  { href: "/games", label: "Games" },
  { href: "/anatomy", label: "Anatomy" },
  { href: "/simulators", label: "Simulators" },
  { href: "/blog", label: "Blog" },
];

export default function NavBar() {
  const path = (usePathname() ?? "/").replace(/\/$/, "") || "/";
  const pill = useRef<HTMLElement>(null);
  // On narrow screens the links scroll sideways: keep the current page's link in view.
  useEffect(() => {
    const nav = pill.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !current || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft = current.offsetLeft + current.offsetWidth / 2 - nav.clientWidth / 2;
  }, [path]);
  return (
    <header className="nav">
      <nav className="nav-pill" aria-label="Main" ref={pill}>
        <ul>
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === "/" ? (path === "/" ? "page" : undefined) : path === href || path.startsWith(href + "/") ? "page" : undefined}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
