import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid } from "@/components/product-listing";
import { searchProducts } from "@/db/catalog";
import { BRAND } from "@/lib/catalog";

export const metadata: Metadata = { title: `Search | ${BRAND}` };

const searching = <p className="mt-4 page-x text-base text-muted">Searching…</p>;

// The search field itself is the popup in the site header.
export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <main className="mx-auto min-h-[50svh] w-full max-w-page py-10 lg:py-16">
      <h1 className="page-x text-2xl lg:text-3xl">Search</h1>
      <Suspense fallback={searching}>
        <Search searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Search({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const { q } = await searchParams;
  // Postgres rejects null characters.
  const term = typeof q === "string" ? q.replaceAll("\0", "").trim().slice(0, 100) : "";

  // The key shows the fallback again for each new term.
  return (
    <Suspense key={term} fallback={searching}>
      <Results term={term} />
    </Suspense>
  );
}

async function Results({ term }: { term: string }) {
  const products = term ? await searchProducts(term) : [];
  const count = products.length;
  const found = count === 0 ? "No results" : `${count} ${count === 1 ? "result" : "results"}`;

  return (
    <>
      <p role="status" className="mt-4 mb-8 page-x text-base break-words text-muted lg:mb-12">
        {term ? `${found} for “${term}”` : "Use the search icon above to find a piece."}
      </p>
      {count === 0 ? (
        <div className="page-x">
          <Link href="/collections/new-in" className="btn btn-primary">
            Shop new in
          </Link>
        </div>
      ) : (
        <ProductGrid products={products} />
      )}
    </>
  );
}
