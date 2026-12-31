export type Product = {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  size: string;
  image: string;
  images?: string[];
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
    price: 3000,
    size: "50 ml / 1.7 fl oz",
    image: "/images/showcase-cover.jpg",
    images: [
      "/images/showcase-cover.jpg",
      "/images/mishkat-photo.jpg",
      "/images/showcase-real.jpg",
      "/images/showcase-hand.jpg",
      "/images/showcase-pump.jpg",
    ],
    category: "Floral Amber",
    badge: "BESTSELLER",
    description: "A luminous expression of warmth and wonder. Mishkat opens with a gentle spark of citrus, blooms into velvety florals, and settles into an unforgettable embrace of amber and musk. Made to feel like a memory worth keeping.",
    notes: { top: "Bergamot, Saffron", heart: "Jasmine, Rose", base: "Amber, White Musk" },
  },
];

/* Prices are in Pakistani Rupees (PKR). */
export const FREE_SHIPPING_THRESHOLD = 3000;
export const SHIPPING_FEE = 250;

export function getProduct(id: string) {
  return products.find((product) => product.id === id);
}

export function formatPrice(amount: number) {
  return `PKR ${Math.round(amount).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

/* Orders are confirmed on WhatsApp. wa.me needs the international
   format without the leading 0: 03055155901 -> 923055155901. */
export const WHATSAPP_NUMBER = "923055155901";
export const STORE_PHONE = "03055155901";
export const STORE_PHONE_DISPLAY = "0305 5155901";

/* JazzCash / Easypaisa account customers pay into (local format). */
export const JAZZCASH_NUMBER = "03055155901";
export const JAZZCASH_ACCOUNT_TITLE = "Abdul Salam";

/* Meezan Bank account customers transfer into. */
export const MEEZAN_BANK = {
  name: "Meezan Bank",
  accountTitle: "ABDUL SALAM",
  accountNumber: "02460105651084",
  iban: "PK57MEZN0002460105651084",
};

/* Social profiles (footer + homepage final screen). */
export const SOCIAL_LINKS: { label: string; network: "youtube" | "facebook" | "tiktok"; href: string }[] = [
  { label: "YouTube", network: "youtube", href: "https://youtube.com/@abdulsalam3meem?si=q1qBp8LtjDjbzCKh" },
  { label: "Facebook", network: "facebook", href: "https://www.facebook.com/share/1ATX8ETzyz/?mibextid=wwXIfr" },
  { label: "TikTok", network: "tiktok", href: "https://www.tiktok.com/@abdulsalam3meem?_r=1&_t=ZS-9CbTeEog1xt" },
];

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
