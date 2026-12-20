"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const productRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const product = productRef.current;
    if (!hero || !product || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const updateScrollProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, -bounds.top / (bounds.height * 0.82)));
        const mobile = window.innerWidth <= 800;
        const translateX = progress * (mobile ? 18 : 34);
        const translateY = progress * (mobile ? -46 : -82);
        const translateZ = progress * (mobile ? 42 : 96);
        const rotateX = progress * (mobile ? 8 : 12);
        const rotateY = -6 - progress * (mobile ? 22 : 32);
        const scale = 1 + progress * (mobile ? 0.045 : 0.085);
        product.style.transform = `perspective(1400px) translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;
      });
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, []);

  return <section className="hero" id="top" ref={heroRef}>
    <Image src="/images/mishkat-product.jpeg" alt="Mishkat by 3MEEM, ruby-red perfume and gold gift box" fill priority className="hero-image" sizes="100vw" />
    <div className="hero-overlay" />
    <div className="hero-product-wrap" ref={productRef} aria-hidden="true">
      <Image src="/images/mishkat-cutout.png" alt="" fill priority className="hero-product" sizes="(max-width: 800px) 90vw, 60vw" />
    </div>
    <div className="hero-content">
      <div className="hero-kicker"><span className="kicker-line" /> INTRODUCING THE 3MEEM SIGNATURE</div>
      <h1>Meet your<br /><em>Mishkat.</em></h1>
      <p>A signature fragrance in a keepsake-worthy ruby bottle. Thoughtfully presented, made to be remembered.</p>
      <Link href="/shop" className="button button-dark hero-cta">DISCOVER MISHKAT <ArrowUpRight size={18} strokeWidth={1.5} /></Link>
      <div className="hero-subline"><span className="tiny-star">✧</span> ONE SIGNATURE. YOUR STORY.</div>
    </div>
    <div className="hero-bottom"><span>01 / 01 &nbsp; THE SIGNATURE FRAGRANCE</span><a href="#collection" aria-label="Scroll to collection"><ArrowDown size={20} strokeWidth={1.4} /></a><span>CRAFTED TO BE REMEMBERED</span></div>
  </section>;
}
