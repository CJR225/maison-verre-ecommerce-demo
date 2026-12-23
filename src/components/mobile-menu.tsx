"use client";

import Link from "next/link";
import { useRef } from "react";

// <details> keeps the menu working without JS; the client part only closes it
// after a link is followed, since the header persists across navigations.
export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null);

  return (
    <details ref={ref} className="group xl:hidden">
      <summary className="flex size-10 -ml-2 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden">
        <span className="sr-only">Menu</span>
        <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25">
          <path className="group-open:hidden" d="M2 6h16M2 14h16" />
          <path className="hidden group-open:block" d="M4 4l12 12M16 4L4 16" />
        </svg>
      </summary>
      <nav
        aria-label="Main"
        className="absolute inset-x-0 top-full border-b border-line bg-white page-x py-6 shadow-overlay"
      >
        <ul className="flex flex-col">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => ref.current?.removeAttribute("open")}
                className="block py-3 font-display text-xl"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
