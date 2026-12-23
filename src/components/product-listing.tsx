import Link from "next/link";
import type { Product } from "@/db/catalog";
import { ProductCard } from "./product-card";

export function ProductListing({ title, intro, products }: { title: string; intro: string; products: Product[] }) {
  return (
    <main className="mx-auto w-full max-w-page py-10 lg:py-16">
      <div className="mb-8 page-x lg:mb-12">
        <nav aria-label="Breadcrumb">
          <ol className="label flex gap-2 text-muted">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
        <h1 className="mt-6 text-2xl lg:text-3xl">{title}</h1>
        <p className="mt-4 text-base text-muted">{intro}</p>
      </div>

      {products.length === 0 ? (
        <div className="min-h-[40svh] page-x">
          <Link href="/collections/new-in" className="btn btn-primary">
            Shop new in
          </Link>
        </div>
      ) : (
        <ProductGrid products={products} />
      )}
    </main>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <>
      {/* Product names are h3, as on the homepage. */}
      <h2 className="sr-only">Products</h2>
      <ul className="product-grid lg:page-x">
        {products.map((product, i) => (
          <li key={product.id}>
            <ProductCard product={product} eager={i < 4} />
          </li>
        ))}
      </ul>
    </>
  );
}
