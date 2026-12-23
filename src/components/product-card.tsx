import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/db/catalog";
import { formatPrice } from "@/lib/catalog";

export function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="overflow-hidden bg-surface">
        <Image
          src={product.image}
          alt={product.alt}
          width={800}
          height={1000}
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
          loading={eager ? "eager" : undefined}
          className="product-media transition-transform duration-700 ease-luxe group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-3 px-3 lg:px-0">
        <h3 className="font-sans text-sm tracking-normal">{product.name}</h3>
        <p className="mt-0.5 text-muted">{formatPrice(product.priceCents)}</p>
      </div>
    </Link>
  );
}
