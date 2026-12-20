import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, MoveUpRight, Quote, Sparkles } from "lucide-react";
import { HeroSection } from "@/components/hero-section";
import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/products";

export default function HomePage() {
  return <main>
    <HeroSection />

    <div className="marquee-strip"><span>AN INVITATION TO FEEL MORE</span><span className="marquee-star">✦</span><span>THE ART OF FRAGRANCE</span><span className="marquee-star">✦</span><span>CRAFTED TO LINGER</span><span className="marquee-star">✦</span><span>AN INVITATION TO FEEL MORE</span></div>

    <section className="collection-section section-container" id="collection"><div className="section-heading"><div><span className="eyebrow eyebrow-gold">01 / THE SIGNATURE</span><h2>One scent.<br /><em>All yours.</em></h2><p>Meet the fragrance that started the 3MEEM story.</p></div><Link href="/shop" className="text-link">DISCOVER MISHKAT <ArrowUpRight size={17} /></Link></div><div className="product-grid single-product-grid">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div></section>

    <section className="story-section" id="story"><div className="story-image"><Image src="/images/mishkat-product.jpeg" alt="The ruby-red Mishkat perfume and presentation box" fill sizes="(max-width: 800px) 100vw, 50vw" style={{ objectFit: "cover" }} /><span className="story-image-caption">MISHKAT — THE 3MEEM SIGNATURE</span></div><div className="story-copy"><div className="story-copy-inner"><span className="eyebrow eyebrow-gold">02 / THE STORY</span><span className="story-ornament">✦</span><h2>More than<br />a fragrance.<br /><em>A feeling.</em></h2><p>Some moments stay with us forever. A familiar embrace. A place we long to return to. A feeling we can&apos;t quite put into words.</p><p>At 3MEEM, we believe scent has the power to bring them back. Each fragrance is thoughtfully composed to be as unique and unforgettable as the person wearing it.</p><Link href="/shop" className="text-link">DISCOVER OUR SCENTS <ArrowRight size={17} /></Link></div></div></section>

    <section className="experience-section" id="experience"><span className="eyebrow">03 / THE 3MEEM EXPERIENCE</span><h2>Beautifully made.<br /><em>Meaningfully worn.</em></h2><div className="experience-grid"><div><span className="experience-icon">✧</span><h3>Thoughtful by nature</h3><p>Every note is chosen to create a fragrance that feels personal, layered, and alive.</p></div><div><span className="experience-icon">◈</span><h3>A lasting impression</h3><p>Rich, beautifully balanced compositions designed to stay close, all day long.</p></div><div><span className="experience-icon">✦</span><h3>Made to be gifted</h3><p>Elegantly presented, because the most memorable gifts are the ones you can feel.</p></div></div></section>

    <section className="reviews-section" id="reviews">
      <div className="reviews-copy">
        <span className="eyebrow eyebrow-gold">04 / THE LOVE NOTES</span>
        <h2>Every scent leaves<br /><em>a story behind.</em></h2>
        <p>We&apos;re gathering the first impressions of Mishkat. Tried the signature scent? Your honest words can help someone find a fragrance that feels like theirs.</p>
      </div>
      <div className="review-invite">
        <Quote className="review-quote-mark" size={35} strokeWidth={1} aria-hidden="true" />
        <span className="review-status">A NOTE FROM YOU</span>
        <h3>Your Mishkat moment<br />belongs here.</h3>
        <p>No reviews published just yet. Be the first to share what you think.</p>
        <a className="button button-dark" href="mailto:hello@3meem.com?subject=My%20Mishkat%20review">WRITE A REVIEW <ArrowUpRight size={17} /></a>
      </div>
    </section>

    <section className="final-banner"><div className="final-banner-image"><Image src="/images/mishkat-product.jpeg" alt="Mishkat by 3MEEM" fill sizes="100vw" style={{ objectFit: "cover" }} /></div><div className="final-banner-shade" /><div className="final-banner-content"><Sparkles size={22} strokeWidth={1} /><span>YOUR STORY STARTS HERE</span><h2>Make every moment<br /><em>unforgettable.</em></h2><Link href="/shop" className="button button-cream">SHOP THE COLLECTION <MoveUpRight size={17} /></Link></div></section>
  </main>;
}
