import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductListing } from "@/components/product-listing";
import { getCategories, getCategoryProducts } from "@/db/catalog";
import { BRAND } from "@/lib/catalog";

export async function generateStaticParams() {
  return (await getCategories()).map(({ slug }) => ({ slug }));
}

const getCategory = async (slug: string) => (await getCategories()).find((c) => c.slug === slug);

export async function generateMetadata({ params }: PageProps<"/collections/[slug]">): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return {};
  return { title: `${category.name} | ${BRAND}`, description: `Shop ${category.name.toLowerCase()} at ${BRAND}.` };
}

export default async function CategoryPage({ params }: PageProps<"/collections/[slug]">) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();

  const products = await getCategoryProducts(category.id);
  const count = products.length;

  return (
    <ProductListing
      title={category.name}
      intro={count === 0 ? "New pieces are on their way." : `${count} ${count === 1 ? "piece" : "pieces"}`}
      products={products}
    />
  );
}
