"use server";

import { refresh } from "next/cache";
import { addBagItem, decrementBagItem, removeBagItem, setSavedItem } from "@/db/bag";
import { ensureGuestId, getGuestId } from "@/lib/guest";

// These return a message to show the shopper, or null on success.

export async function addToBag(productId: number) {
  if (!Number.isInteger(productId)) throw new Error("Invalid product");
  const result = await addBagItem(await ensureGuestId(), productId);
  refresh();
  if (result === "sold-out") return "This piece has just sold out.";
  if (result === "limit") return "You have all we have in stock.";
  return null;
}

export async function takeFromBag(productId: number, all: boolean) {
  if (!Number.isInteger(productId)) throw new Error("Invalid product");
  const guestId = await getGuestId();
  if (guestId) await (all === true ? removeBagItem : decrementBagItem)(guestId, productId);
  refresh();
  return null;
}

export async function setSaved(productId: number, saved: boolean) {
  if (!Number.isInteger(productId)) throw new Error("Invalid product");
  await setSavedItem(await ensureGuestId(), productId, saved === true);
  refresh();
  return null;
}
