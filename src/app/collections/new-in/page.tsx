import type { Metadata } from "next";
import { ProductListing } from "@/components/product-listing";
import { getNewArrivals } from "@/db/catalog";
import { BRAND } from "@/lib/catalog";

export const metadata: Metadata = {
  title: `New In | ${BRAND}`,
  description: `The latest pieces to arrive at ${BRAND}.`,
};

export default async function NewInPage() {
  // shortcut: newest 24 only, add pagination when older arrivals should be browsable here.
  const products = await getNewArrivals(24);

  return <ProductListing title="New In" intro="The latest arrivals, newest first." products={products} />;
}
