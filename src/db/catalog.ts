import { asc, desc, eq } from "drizzle-orm";
import { cacheLife } from "next/cache";
import { db } from ".";
import { categories, products } from "./schema";

export type Category = typeof categories.$inferSelect;
export type Product = typeof products.$inferSelect;

// Cached for display, so stock can be about a minute old. Checkout must read it uncached.

export async function getCategories() {
  "use cache";
  cacheLife("minutes");
  return db.select().from(categories);
}

export async function getNewArrivals() {
  "use cache";
  cacheLife("minutes");
  // id breaks ties between products inserted together.
  return db.select().from(products).orderBy(desc(products.createdAt), asc(products.id)).limit(8);
}

export async function getProduct(slug: string) {
  "use cache";
  cacheLife("minutes");
  const [row] = await db
    .select({ product: products, category: categories })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.slug, slug));
  return row as typeof row | undefined;
}

export async function getProductSlugs() {
  "use cache";
  cacheLife("minutes");
  return db.select({ slug: products.slug }).from(products);
}
