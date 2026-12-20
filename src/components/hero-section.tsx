"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";

function blendColor(from: number[], to: number[], amount: number, alpha?: number) {
  const channels = from.map((value, index) => Math.round(value + (to[index] - value) * amount));
  return alpha == null ? `rgb(${channels.join(",")})` : `rgba(${channels.join(",")},${alpha})`;
}

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const productRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const product = productRef.current;
    if (!hero || !product || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const documentTop = hero.getBoundingClientRect().top + window.scrollY;
    const ivory = [247, 239, 226];
    const burgundy = [57, 14, 28];
    const wine = [83, 24, 36];
    const cream = [249, 238, 219];
    const warmCopy = [97, 84, 74];
    const lightCopy = [231, 215, 201];
    const warmGold = [110, 87, 69];
    const paleGold = [224, 187, 126];

    let frame = 0;
    const updateScrollProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        const progress = Math.min(1, Math.max(0, (window.scrollY - documentTop) / (bounds.height * 0.8)));
        const mobile = window.innerWidth <= 800;

        const topTheme = Math.min(1, progress * 1.55);
        const middleTheme = Math.min(1, Math.max(0, (progress - 0.12) / 0.88));
        const bottomTheme = Math.min(1, Math.max(0, (progress - 0.36) / 0.64));
        hero.style.setProperty("--hero-theme-top", blendColor(ivory, burgundy, topTheme));
        hero.style.setProperty("--hero-theme-mid", blendColor(ivory, burgundy, middleTheme));
        hero.style.setProperty("--hero-theme-bottom", blendColor(ivory, burgundy, bottomTheme));
        hero.style.setProperty("--hero-title", blendColor(wine, cream, topTheme));
        hero.style.setProperty("--hero-copy", blendColor(warmCopy, lightCopy, middleTheme));
        hero.style.setProperty("--hero-gold", blendColor(warmGold, paleGold, topTheme));
        hero.style.setProperty("--hero-bottom", blendColor(wine, cream, bottomTheme));
        hero.style.setProperty("--hero-cta-bg", blendColor(wine, cream, middleTheme));
        hero.style.setProperty("--hero-cta-text", blendColor([255, 255, 255], wine, middleTheme));
        hero.style.setProperty("--hero-overlay-start", blendColor(ivory, burgundy, topTheme, 0.32));
        hero.style.setProperty("--hero-overlay-mid", blendColor(ivory, burgundy, middleTheme, 0.12));
        hero.style.setProperty("--hero-glow-opacity", String(1 - progress * 0.68));
        hero.style.setProperty("--hero-image-opacity", String(0.1 * (1 - progress * 0.7)));

        const translateX = progress * (mobile ? 14 : 26);
        const translateY = progress * (mobile ? 122 : 210);
        const translateZ = progress * (mobile ? -26 : -58);
        const rotateX = progress * (mobile ? 5 : 8);
        const rotateY = -7 + progress * (mobile ? 17 : 24);
        const scale = 1 - progress * (mobile ? 0.055 : 0.08);
        product.style.transform = `perspective(1300px) translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scale})`;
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
