import { asc, desc, eq, getTableColumns, sql } from "drizzle-orm";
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

export async function getNewArrivals(limit = 8) {
  "use cache";
  cacheLife("minutes");
  // id breaks ties between products inserted together.
  return db.select().from(products).orderBy(desc(products.createdAt), asc(products.id)).limit(limit);
}

// shortcut: returns the whole category, paginate when one outgrows a single page.
export async function getCategoryProducts(categoryId: number) {
  "use cache";
  cacheLife("minutes");
  return db
    .select()
    .from(products)
    .where(eq(products.categoryId, categoryId))
    .orderBy(desc(products.createdAt), asc(products.id));
}

// Full-text, so "jackets" finds "jacket" and every word must match; name matches rank first.
// shortcut: whole words only and no index, add a tsvector column with a GIN index when the catalog reaches thousands.
export async function searchProducts(term: string) {
  "use cache";
  cacheLife("minutes");
  const document = sql`(setweight(to_tsvector('english', ${products.name}), 'A') || to_tsvector('english', ${categories.name} || ' ' || ${products.description}))`;
  const query = sql`websearch_to_tsquery('english', ${term})`;
  return db
    .select(getTableColumns(products))
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(sql`${document} @@ ${query}`)
    .orderBy(desc(sql`ts_rank(${document}, ${query})`), desc(products.createdAt), asc(products.id))
    .limit(24);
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
