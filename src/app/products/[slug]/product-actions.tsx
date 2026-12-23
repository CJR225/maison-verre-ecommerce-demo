"use client";

import { useActionState } from "react";
import { addToBag, setSaved } from "@/app/actions";

export function ProductActions({
  productId,
  soldOut,
  quantity,
  saved,
}: {
  productId: number;
  soldOut: boolean;
  quantity: number;
  saved: boolean;
}) {
  const [message, submit, pending] = useActionState(
    async (_: string | null, form: FormData) => {
      try {
        return form.get("intent") === "bag"
          ? await addToBag(productId)
          : await setSaved(productId, !saved);
      } catch {
        return "Something went wrong. Please try again.";
      }
    },
    null,
  );

  const status = [quantity > 0 && `${quantity} in your bag`, saved && "Saved for later"]
    .filter(Boolean)
    .join(" · ");

  return (
    <form action={submit} aria-busy={pending} className="mt-8 grid gap-2">
      <button name="intent" value="bag" disabled={soldOut} className="btn btn-primary">
        {soldOut ? "Sold out" : "Add to bag"}
      </button>
      <button name="intent" value="save" className="btn btn-secondary">
        {saved ? "Remove from saved" : "Save for later"}
      </button>
      <div role="status" className="min-h-5 text-center">
        {message ? <p className="text-sale">{message}</p> : <p className="text-muted">{status}</p>}
      </div>
    </form>
  );
}
