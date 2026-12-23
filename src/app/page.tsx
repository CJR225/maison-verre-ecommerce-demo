import Image from "next/image";
import Link from "next/link";
import { getCategories, getNewArrivals, type Category, type Product } from "@/db/catalog";
import { campaign, formatPrice, resort } from "@/lib/catalog";

// Bottom-up scrim so white type stays legible on any photograph.
const scrim = "pointer-events-none absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-transparent";

export default async function Home() {
  const [categories, newArrivals] = await Promise.all([getCategories(), getNewArrivals()]);
  // Keeps the given order and skips categories missing from the database.
  const pick = (...slugs: string[]) =>
    slugs.flatMap((slug) => categories.find((c) => c.slug === slug) ?? []);

  return (
    <main>
      <Hero />

      <section aria-label="Shop by department" className="grid gap-0.5 md:grid-cols-2">
        {pick("women", "men").map((c) => (
          <DepartmentTile key={c.slug} category={c} />
        ))}
      </section>

      <section aria-labelledby="new-in" className="mx-auto max-w-page py-16 lg:py-28">
        <div className="mb-8 flex items-end justify-between gap-6 page-x lg:mb-12">
          <div>
            <p className="label text-muted">This week</p>
            <h2 id="new-in" className="mt-3 text-2xl lg:text-3xl">
              New In
            </h2>
          </div>
          <Link href="/collections/new-in" className="label link shrink-0">
            View all
          </Link>
        </div>
        <ul className="product-grid lg:page-x">
          {newArrivals.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </section>

      <Editorial />

      <section aria-labelledby="explore" className="mx-auto max-w-page py-16 lg:py-28">
        <h2 id="explore" className="mb-8 text-center text-2xl page-x lg:mb-12 lg:text-3xl">
          Explore the House
        </h2>
        <ul className="grid gap-x-0.5 gap-y-10 md:grid-cols-3 lg:page-x">
          {pick("outerwear", "shoes", "jewelry").map((c) => (
            <li key={c.slug}>
              <Link href={`/collections/${c.slug}`} className="group block">
                <div className="overflow-hidden">
                  <Image
                    src={c.image}
                    alt={c.alt}
                    width={900}
                    height={1125}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="product-media transition-transform duration-700 ease-luxe group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-4 text-center page-x lg:px-0">
                  <h3 className="text-xl">{c.name}</h3>
                  <span className="label link mt-2 inline-block">Shop now</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative grid h-[calc(100svh-var(--spacing-header))] min-h-[34rem] md:grid-cols-2 lg:h-[calc(100svh-var(--spacing-header-lg))]"
    >
      {campaign.images.map((img, i) => (
        <div key={img.src} className={i === 0 ? "relative" : "relative hidden md:block"}>
          <Image
            src={img.src}
            alt={img.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            preload={i === 0}
            fetchPriority={i === 0 ? "high" : undefined}
            className="object-cover"
          />
        </div>
      ))}
      <div className={scrim} />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-12 text-center text-white lg:pb-20">
        <p className="label">{campaign.eyebrow}</p>
        <h1 id="hero-title" className="mt-4 text-3xl lg:text-4xl">
          {campaign.title}
        </h1>
        <Link
          href="/collections/new-in"
          className="btn mt-8 border-white text-white hover:bg-white hover:text-ink"
        >
          Discover the collection
        </Link>
      </div>
    </section>
  );
}

function DepartmentTile({ category }: { category: Category }) {
  return (
    <Link
      href={`/collections/${category.slug}`}
      className="group relative block aspect-4/5 overflow-hidden lg:aspect-auto lg:h-[90svh]"
    >
      <Image
        src={category.image}
        alt={category.alt}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.03]"
      />
      <div className={scrim} />
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-10 text-white lg:pb-14">
        <h2 className="text-2xl lg:text-3xl">{category.name}</h2>
        <span className="label link mt-4">Shop {category.name}</span>
      </div>
    </Link>
  );
}

function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="overflow-hidden bg-surface">
        <Image
          src={product.image}
          alt={product.alt}
          width={800}
          height={1000}
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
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

function Editorial() {
  return (
    <section aria-labelledby="resort" className="relative h-[85svh] min-h-[30rem]">
      <Image src={resort.image} alt={resort.alt} fill sizes="100vw" className="object-cover" />
      <div className={scrim} />
      <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-page flex-col items-start page-x pb-12 text-white md:items-end md:text-right lg:pb-20">
        <p className="label">{resort.eyebrow}</p>
        <h2 id="resort" className="mt-4 text-3xl lg:text-4xl">
          {resort.title}
        </h2>
        <p className="mt-4 max-w-sm text-base text-white/85">
          Linen, raffia and printed silks for long days by the water. Arriving in stores this January.
        </p>
        <Link href="/collections/resort" className="label link mt-6 inline-block">
          Preview the collection
        </Link>
      </div>
    </section>
  );
}
