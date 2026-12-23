import { and, asc, eq, gt, lt, sql } from "drizzle-orm";
import { db } from ".";
import { bagItems, products, savedItems } from "./schema";

// Per-guest data and live stock: never cache these.

export async function getGuestItem(guestId: string, productId: number) {
  const [row] = await db
    .select({ quantity: bagItems.quantity, savedAt: savedItems.createdAt })
    .from(products)
    .leftJoin(bagItems, and(eq(bagItems.productId, products.id), eq(bagItems.guestId, guestId)))
    .leftJoin(savedItems, and(eq(savedItems.productId, products.id), eq(savedItems.guestId, guestId)))
    .where(eq(products.id, productId));
  return { quantity: row?.quantity ?? 0, saved: Boolean(row?.savedAt) };
}

export type BagLine = Awaited<ReturnType<typeof getBag>>[number];

export async function getBag(guestId: string) {
  return db
    .select({
      productId: products.id,
      slug: products.slug,
      name: products.name,
      priceCents: products.priceCents,
      image: products.image,
      alt: products.alt,
      stock: products.stock,
      quantity: bagItems.quantity,
    })
    .from(bagItems)
    .innerJoin(products, eq(bagItems.productId, products.id))
    .where(eq(bagItems.guestId, guestId))
    .orderBy(asc(bagItems.createdAt), asc(products.id));
}

/** Adds one unit, never past current stock. This doesn't reserve stock, so checkout must check again. */
export async function addBagItem(guestId: string, productId: number) {
  const [product] = await db
    .select({ stock: products.stock })
    .from(products)
    .where(eq(products.id, productId));
  if (!product || product.stock === 0) return "sold-out";

  const added = await db
    .insert(bagItems)
    .values({ guestId, productId })
    .onConflictDoUpdate({
      target: [bagItems.guestId, bagItems.productId],
      set: { quantity: sql`${bagItems.quantity} + 1` },
      setWhere: lt(bagItems.quantity, product.stock),
    })
    .returning({ quantity: bagItems.quantity });
  return added.length ? "added" : "limit";
}

const bagLine = (guestId: string, productId: number) =>
  and(eq(bagItems.guestId, guestId), eq(bagItems.productId, productId));

/** Takes one unit off, dropping straight to current stock if the line exceeds it. Never goes below 1. */
export async function decrementBagItem(guestId: string, productId: number) {
  await db
    .update(bagItems)
    .set({ quantity: sql`greatest(1, least(${bagItems.quantity} - 1, ${products.stock}))` })
    .from(products)
    .where(and(bagLine(guestId, productId), eq(products.id, bagItems.productId), gt(bagItems.quantity, 1)));
}

export async function removeBagItem(guestId: string, productId: number) {
  await db.delete(bagItems).where(bagLine(guestId, productId));
}

export async function setSavedItem(guestId: string, productId: number, saved: boolean) {
  if (saved) {
    await db.insert(savedItems).values({ guestId, productId }).onConflictDoNothing();
  } else {
    await db
      .delete(savedItems)
      .where(and(eq(savedItems.guestId, guestId), eq(savedItems.productId, productId)));
  }
}
