import Link from "next/link";
import { BRAND } from "@/lib/catalog";

const services = [
  { title: "Complimentary shipping", body: "On every order, with signature delivery." },
  { title: "Returns within 30 days", body: "Free collection from your door." },
  { title: "Signature gift wrapping", body: "Every piece arrives in our ivory box." },
  { title: "Book an appointment", body: "Private styling, in store or online." },
];

const columns = [
  {
    title: "Client services",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/shipping", label: "Shipping" },
      { href: "/returns", label: "Returns" },
      { href: "/care", label: "Product care" },
    ],
  },
  {
    title: "The house",
    links: [
      { href: "/about", label: "Our story" },
      { href: "/stores", label: "Store locator" },
      { href: "/careers", label: "Careers" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of sale" },
      { href: "/accessibility", label: "Accessibility" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="border-b border-line">
        <ul className="mx-auto grid max-w-page grid-cols-1 gap-8 page-x py-12 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <li key={s.title}>
              <p className="label">{s.title}</p>
              <p className="mt-2 text-muted">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto grid max-w-page gap-10 page-x py-14 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <p className="font-display text-2xl sm:col-span-3 lg:col-span-1">
          Made slowly,
          <br />
          worn for years.
        </p>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="label">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="mx-auto max-w-page page-x pb-8">
        <p
          aria-hidden
          className="whitespace-nowrap font-display text-[min(11.5vw,13.75rem)] uppercase leading-none tracking-display"
        >
          {BRAND}
        </p>
        <p className="mt-6 text-2xs text-muted">© 2026 {BRAND}. All rights reserved.</p>
      </div>
    </footer>
  );
}
