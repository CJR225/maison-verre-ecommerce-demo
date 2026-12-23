"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { addToBag, takeFromBag } from "@/app/actions";
import type { BagLine } from "@/db/bag";
import { formatPrice } from "@/lib/catalog";

const stepButton =
  "flex size-11 items-center justify-center hover:bg-surface disabled:cursor-not-allowed disabled:bg-transparent disabled:text-subtle";

export function BagItem({ line }: { line: BagLine }) {
  const { productId, slug, name, priceCents, image, alt, stock, quantity } = line;
  const soldOut = stock === 0;

  const [message, submit, pending] = useActionState(async (_: string | null, form: FormData) => {
    const intent = form.get("intent");
    try {
      if (intent === "add") return await addToBag(productId);
      await takeFromBag(productId, intent === "remove");
      // The focused button is about to disappear with its line.
      if (intent === "remove") document.getElementById("bag-title")?.focus();
      return null;
    } catch {
      return "Something went wrong. Please try again.";
    }
  }, null);

  const problem =
    message ??
    (soldOut
      ? "Sold out. Not included in your subtotal."
      : quantity > stock
        ? `Only ${stock} left. Please reduce the quantity.`
        : null);

  return (
    <li className="flex gap-4 border-t border-line py-6 lg:gap-8">
      {/* The name links to the same page, so this one is hidden from assistive tech and tabbing. */}
      <Link href={`/products/${slug}`} aria-hidden tabIndex={-1} className="w-24 shrink-0 sm:w-32">
        <Image src={image} alt={alt} width={256} height={320} sizes="8rem" className="product-media" />
      </Link>

      <form action={submit} aria-busy={pending} className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-4">
          <h2 className="font-sans text-sm tracking-normal">
            <Link href={`/products/${slug}`}>{name}</Link>
          </h2>
          {!soldOut && <p>{formatPrice(priceCents * quantity)}</p>}
        </div>
        <p className="mt-0.5 text-muted">{formatPrice(priceCents)}</p>
        <p role="status" className="mt-2 text-sale">
          {problem}
        </p>

        <div className="mt-auto flex items-center justify-between gap-4 pt-4">
          {!soldOut && (
            <div role="group" aria-label={`Quantity of ${name}`} className="flex items-center border border-line">
              <button name="intent" value="decrease" disabled={quantity === 1} aria-label="Decrease quantity" className={stepButton}>
                <StepIcon d="M5 10h10" />
              </button>
              <output className="min-w-6 text-center">{quantity}</output>
              <button name="intent" value="add" disabled={quantity >= stock} aria-label="Increase quantity" className={stepButton}>
                <StepIcon d="M5 10h10M10 5v10" />
              </button>
            </div>
          )}
          <button name="intent" value="remove" aria-label={`Remove ${name}`} className="link min-h-11 cursor-pointer text-muted hover:text-ink">
            Remove
          </button>
        </div>
      </form>
    </li>
  );
}

function StepIcon({ d }: { d: string }) {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25">
      <path d={d} />
    </svg>
  );
}
