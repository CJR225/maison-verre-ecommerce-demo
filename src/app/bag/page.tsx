import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getBag } from "@/db/bag";
import { BRAND, formatPrice } from "@/lib/catalog";
import { getGuestId } from "@/lib/guest";
import { BagItem } from "./bag-item";

export const metadata: Metadata = { title: `Shopping bag | ${BRAND}` };

export default function BagPage() {
  return (
    <main className="mx-auto w-full max-w-page page-x py-10 lg:py-16">
      {/* Focus lands here after a line is removed. */}
      <h1 id="bag-title" tabIndex={-1} className="text-2xl lg:text-3xl">
        Shopping bag
      </h1>
      <Suspense fallback={<p className="mt-4 min-h-[50svh] text-muted">Loading your bag…</p>}>
        <Bag />
      </Suspense>
    </main>
  );
}

// Reads the guest cookie, so it streams in after the prerendered heading.
async function Bag() {
  const guestId = await getGuestId();
  const lines = guestId ? await getBag(guestId) : [];
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + (l.stock > 0 ? l.priceCents * l.quantity : 0), 0);

  return (
    <>
      <p role="status" className="mt-4 text-muted">
        {count === 0 ? "Your bag is empty." : `${count} ${count === 1 ? "item" : "items"}`}
      </p>

      {lines.length === 0 ? (
        <div className="min-h-[40svh] pt-8">
          <Link href="/#new-in" className="btn btn-primary">
            Shop new in
          </Link>
        </div>
      ) : (
        <div className="mt-8 lg:mt-12 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
          <ul className="border-b border-line">
            {lines.map((line) => (
              <BagItem key={line.productId} line={line} />
            ))}
          </ul>

          <section aria-labelledby="summary" className="py-8 lg:py-0">
            <div className="lg:sticky lg:top-[calc(var(--spacing-header-lg)+2.5rem)]">
              <h2 id="summary" className="label font-sans">
                Summary
              </h2>
              <dl className="mt-4 space-y-3 border-t border-line pt-4 text-base">
                <div className="flex justify-between gap-4">
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(subtotal)}</dd>
                </div>
                <div className="flex justify-between gap-4 text-muted">
                  <dt>Shipping</dt>
                  <dd>Complimentary</dd>
                </div>
              </dl>
              <Link href="/#new-in" className="label link mt-8 inline-block">
                Continue shopping
              </Link>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
