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
  notes?: { top: string; heart: string; base: string };
};

export const products: Product[] = [
  {
    id: "mishkat-signature",
    name: "Mishkat",
    subtitle: "The Signature Scent",
    price: 145,
    size: "100 ml / 3.4 fl oz",
    image: "/images/mishkat-product.jpeg",
    category: "Signature Fragrance",
    badge: "THE SIGNATURE",
    description: "Meet Mishkat, the signature fragrance from 3MEEM. Presented in a rich ruby-red bottle with a sculpted gold emblem and a matching gift box, it makes an unforgettable first impression and a beautiful gift. Discover the scent and make it part of your story.",
  },
];

export function getProduct(id: string) {
  return products.find((product) => product.id === id);
}

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}
