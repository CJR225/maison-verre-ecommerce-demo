import Link from "next/link";
import { BRAND } from "@/lib/catalog";
import { MobileMenu } from "./mobile-menu";

const navLinks = [
  { href: "/collections/new-in", label: "New In" },
  { href: "/collections/women", label: "Women" },
  { href: "/collections/men", label: "Men" },
  { href: "/collections/outerwear", label: "Outerwear" },
  { href: "/collections/shoes", label: "Shoes" },
  { href: "/collections/jewelry", label: "Jewelry" },
];

const icon = {
  width: 20,
  height: 20,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  "aria-hidden": true,
};

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="relative mx-auto grid h-header max-w-page grid-cols-[1fr_auto_1fr] items-center page-x lg:h-header-lg">
        <div className="flex items-center">
          {/* The account icon is hidden on small screens. */}
          <MobileMenu links={[...navLinks, { href: "/account", label: "Account" }]} />
          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex gap-5 2xl:gap-7">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="label whitespace-nowrap hover:text-muted">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Link
          href="/"
          className="font-display text-lg uppercase tracking-[0.22em] lg:text-xl"
        >
          {BRAND}
        </Link>

        <div className="-mr-2 flex items-center justify-end">
          <Link href="/search" aria-label="Search" className="flex size-10 items-center justify-center">
            <svg {...icon}>
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="M12.5 12.5L17 17" />
            </svg>
          </Link>
          <Link href="/account" aria-label="Account" className="hidden size-10 items-center justify-center sm:flex">
            <svg {...icon}>
              <circle cx="10" cy="6.5" r="3.5" />
              <path d="M3 18c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" />
            </svg>
          </Link>
          <Link href="/bag" aria-label="Shopping bag" className="flex size-10 items-center justify-center">
            <svg {...icon}>
              <path d="M4 6.5h12l-1 11H5l-1-11z" />
              <path d="M7.5 8V5a2.5 2.5 0 015 0v3" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
