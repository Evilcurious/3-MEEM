"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "./cart-provider";
import { formatPrice, type Product } from "@/lib/products";

export function ProductCard({ product, index }: { product: Product; index?: number }) {
  const { addItem } = useCart();
  const images = product.images?.length ? product.images : [product.image];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-slide through the product images; pause on hover / reduced motion.
  useEffect(() => {
    if (images.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setActive((i) => (i + 1) % images.length),
      2200,
    );
    return () => window.clearInterval(id);
  }, [paused, images.length, active]);

  return <article className="product-card">
    <div
      className="product-image-wrap"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Link href={`/products/${product.id}`} className="product-image-link" aria-label={`View ${product.name}`}>
        {images.map((src, i) => (
          <span key={src} className={`card-slide${i === active ? " active" : ""}`} aria-hidden={i !== active}>
            <Image
              src={src}
              alt={i === 0 ? `${product.name} by 3MEEM` : ""}
              fill
              sizes="(max-width: 640px) 75vw, (max-width: 1024px) 45vw, 25vw"
              className="product-image"
              priority={i === 0}
            />
          </span>
        ))}
      </Link>
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <button className="quick-add" onClick={() => addItem(product)} aria-label={`Add ${product.name} to bag`}><Plus size={19} strokeWidth={1.5} /></button>
      {images.length > 1 && (
        <>
          <button
            type="button"
            className="card-arrow prev"
            onClick={() => setActive((i) => (i - 1 + images.length) % images.length)}
            aria-label="Previous photo"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="card-arrow next"
            onClick={() => setActive((i) => (i + 1) % images.length)}
            aria-label="Next photo"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}
      {images.length > 1 && (
        <span className="card-dots" aria-hidden="true">
          {images.map((src, i) => <span key={src} className={i === active ? "active" : ""} />)}
        </span>
      )}
    </div>
    <div className="product-meta"><span>0{(index ?? 0) + 1} / EAU DE PARFUM</span><span>{product.size.split(" / ")[0]}</span></div>
    <div className="product-title-row"><div><Link href={`/products/${product.id}`}><h3>{product.name}</h3></Link><p>{product.subtitle}</p></div><span className="product-price">{formatPrice(product.price)}</span></div>
    <Link href={`/products/${product.id}`} className="product-view">DISCOVER THE SCENT <ArrowUpRight size={14} /></Link>
  </article>;
}
