export type Product = {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  size: string;
  image: string;
  category: string;
  badge?: string;
  description: string;
  notes: { top: string; heart: string; base: string };
};

export const products: Product[] = [
  {
    id: "mishkat-signature",
    name: "Mishkat",
    subtitle: "The Signature Scent",
    price: 145,
    size: "100 ml / 3.4 fl oz",
    image: "/images/product-signature.png",
    category: "Floral Amber",
    badge: "BESTSELLER",
    description: "A luminous expression of warmth and wonder. Mishkat opens with a gentle spark of citrus, blooms into velvety florals, and settles into an unforgettable embrace of amber and musk. Made to feel like a memory worth keeping.",
    notes: { top: "Bergamot, Saffron", heart: "Jasmine, Rose", base: "Amber, White Musk" },
  },
  {
    id: "oud-no-03",
    name: "Oud No. 03",
    subtitle: "The Art of Depth",
    price: 165,
    size: "100 ml / 3.4 fl oz",
    image: "/images/product-oud.png",
    category: "Woody Oriental",
    badge: "NEW ARRIVAL",
    description: "A captivating study in contrast. Precious oud meets the soft glow of spice and a whisper of rose, creating a rich, enveloping scent that lingers long after you leave the room.",
    notes: { top: "Pink Pepper, Cardamom", heart: "Oud, Damask Rose", base: "Sandalwood, Patchouli" },
  },
  {
    id: "amber-dusk",
    name: "Amber Dusk",
    subtitle: "A Golden Hour Ritual",
    price: 155,
    size: "100 ml / 3.4 fl oz",
    image: "/images/product-amber.png",
    category: "Warm Amber",
    description: "The last light of day, bottled. Golden amber and creamy vanilla unfold over a comforting heart of spice, leaving a radiant trail that is entirely your own.",
    notes: { top: "Mandarin, Clove", heart: "Labdanum, Vanilla Orchid", base: "Amber, Tonka Bean" },
  },
  {
    id: "rose-of-dawn",
    name: "Rose of Dawn",
    subtitle: "Softness in Bloom",
    price: 145,
    size: "100 ml / 3.4 fl oz",
    image: "/images/product-rose.png",
    category: "Soft Floral",
    description: "An intimate ode to new beginnings. Fresh rose petals and delicate peony meet a soft veil of musk, creating an effortlessly graceful fragrance for every day.",
    notes: { top: "Pear, Pink Pepper", heart: "Rose, Peony", base: "Cashmere Musk, Cedar" },
  },
];

export function getProduct(id: string) {
  return products.find((product) => product.id === id);
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}
