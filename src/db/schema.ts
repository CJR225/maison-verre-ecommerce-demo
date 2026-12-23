import { sql } from "drizzle-orm";
import { check, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Better Auth tables belong in a separate file re-exported from here: its CLI can overwrite its output.

export const categories = pgTable("categories", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  image: text().notNull(),
  alt: text().notNull(),
});

export const products = pgTable(
  "products",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    slug: text().notNull().unique(),
    name: text().notNull(),
    description: text().notNull(),
    details: text().array().notNull().default([]), // one entry per bullet
    care: text().array().notNull().default([]),
    priceCents: integer("price_cents").notNull(), // USD
    image: text().notNull(),
    alt: text().notNull(),
    stock: integer().notNull().default(0), // units available
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("products_price_cents_check", sql`${t.priceCents} >= 0`),
    check("products_stock_check", sql`${t.stock} >= 0`),
  ],
);

// Guests are identified by an anonymous cookie (src/lib/guest.ts) until accounts exist.
export const bagItems = pgTable(
  "bag_items",
  {
    guestId: uuid("guest_id").notNull(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: integer().notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.guestId, t.productId] }),
    check("bag_items_quantity_check", sql`${t.quantity} > 0`),
  ],
);

export const savedItems = pgTable(
  "saved_items",
  {
    guestId: uuid("guest_id").notNull(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.guestId, t.productId] })],
);
