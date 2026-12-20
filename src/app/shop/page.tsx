import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/products";

export const metadata: Metadata = { title: "Mishkat Eau de Parfum | 3MEEM", description: "Discover Mishkat, the signature fragrance by 3MEEM." };

export default function ShopPage() {
  return <main className="shop-page"><div className="interior-hero"><span className="eyebrow eyebrow-gold">THE 3MEEM SIGNATURE</span><h1>Meet <em>Mishkat.</em></h1><p>One signature fragrance, beautifully presented.</p><span className="interior-hero-ornament">✦</span></div><div className="shop-content section-container"><div className="shop-toolbar"><span>THE SIGNATURE FRAGRANCE <span className="toolbar-count">({products.length})</span></span><span>EAU DE PARFUM · 100 ML</span></div><div className="product-grid shop-grid single-product-grid">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div><div className="shop-message"><span>✧</span><p>Not just a fragrance. <em>Your signature.</em></p><Link href="/#story">DISCOVER OUR STORY →</Link></div></div></main>;
}
