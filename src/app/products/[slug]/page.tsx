import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getGuestItem } from "@/db/bag";
import { getProduct, getProductSlugs } from "@/db/catalog";
import { BRAND, formatPrice, stockLabel } from "@/lib/catalog";
import { getGuestId } from "@/lib/guest";
import { ProductActions } from "./product-actions";

// The build fails if this is empty, so migrate (which seeds the catalog) before building.
export function generateStaticParams() {
  return getProductSlugs();
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const row = await getProduct((await params).slug);
  if (!row) return {};
  const { product } = row;
  return { title: `${product.name} | ${BRAND}`, description: product.description };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const row = await getProduct((await params).slug);
  if (!row) notFound();

  const { product, category } = row;

  return (
    <main className="mx-auto w-full max-w-page lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16 lg:page-x lg:pt-10 xl:gap-24">
      <div className="bg-surface">
        <Image
          src={product.image}
          alt={product.alt}
          width={1200}
          height={1500}
          sizes="(min-width: 1024px) 60vw, 100vw"
          preload
          fetchPriority="high"
          className="product-media"
        />
      </div>

      <div className="page-x py-10 lg:px-0 lg:py-16">
        <div className="max-w-prose lg:sticky lg:top-[calc(var(--spacing-header-lg)+2.5rem)]">
          <nav aria-label="Breadcrumb">
            <ol className="label flex gap-2 text-muted">
              <li>
                <Link href="/" className="hover:text-ink">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href={`/collections/${category.slug}`} className="hover:text-ink">
                  {category.name}
                </Link>
              </li>
            </ol>
          </nav>

          <h1 className="mt-6 text-2xl lg:text-3xl">{product.name}</h1>
          <p className="mt-4 text-base">{formatPrice(product.priceCents)}</p>

          <p className="label mt-8 flex items-center gap-2">
            <span
              aria-hidden
              className={`size-1.5 rounded-full border border-ink ${product.stock > 0 ? "bg-ink" : ""}`}
            />
            <span className={product.stock > 0 ? undefined : "text-muted"}>{stockLabel(product.stock)}</span>
          </p>

          <Suspense
            fallback={
              // Inert because it doesn't know the guest's bag or saved state yet.
              <div inert>
                <ProductActions productId={product.id} soldOut={product.stock === 0} quantity={0} saved={false} />
              </div>
            }
          >
            <GuestProductActions productId={product.id} soldOut={product.stock === 0} />
          </Suspense>

          <hr className="my-8" />

          <p className="text-base">{product.description}</p>

          <div className="mt-8 border-b border-line">
            <Disclosure title="Details" items={product.details} open />
            <Disclosure title="Care" items={product.care} />
          </div>

          <Link href={`/collections/${category.slug}`} className="label link mt-10 inline-block">
            More {category.name}
          </Link>
        </div>
      </div>
    </main>
  );
}

// Reads the guest cookie, so it streams in after the prerendered page.
async function GuestProductActions({ productId, soldOut }: { productId: number; soldOut: boolean }) {
  const guestId = await getGuestId();
  const item = guestId ? await getGuestItem(guestId, productId) : { quantity: 0, saved: false };
  return <ProductActions productId={productId} soldOut={soldOut} {...item} />;
}

function Disclosure({ title, items, open }: { title: string; items: string[]; open?: boolean }) {
  if (items.length === 0) return null;
  return (
    <details open={open} className="group border-t border-line">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
        <h2 className="label font-sans">{title}</h2>
        <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25">
          <path d="M5 10h10" />
          <path className="group-open:hidden" d="M10 5v10" />
        </svg>
      </summary>
      <ul className="space-y-2 pb-6 text-base text-muted">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </details>
  );
}
