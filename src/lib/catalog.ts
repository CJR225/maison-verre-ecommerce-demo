export const BRAND = "Maison Verre";

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const campaign = {
  eyebrow: "Autumn-Winter 2026",
  title: "The Long Shadow",
  images: [
    {
      src: unsplash("1554412933-514a83d2f3c8"),
      alt: "Model in a black ruffled coat and wide-brim hat against a red diagonal",
    },
    {
      src: unsplash("1539109136881-3be0616acf4b"),
      alt: "Model in a powder-blue wool coat and white boots in a cathedral square",
    },
  ],
};

export const resort = {
  eyebrow: "Pre-collection",
  title: "Resort 2027",
  image: unsplash("1496747611176-843222e1e57c"),
  alt: "Floral wrap dress and woven basket bag on a seaside promenade",
};

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  trailingZeroDisplay: "stripIfInteger",
});

export const formatPrice = (cents: number) => usd.format(cents / 100);

export const stockLabel = (stock: number) =>
  stock === 0 ? "Sold out" : stock <= 3 ? `Only ${stock} left` : "In stock";
