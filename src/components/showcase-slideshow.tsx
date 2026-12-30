"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    src: "/images/showcase-spray.jpg",
    alt: "3MEEM Mishkat bottle spraying a fine mist",
    title: "The First Mist",
    sub: "3MEEM · Mishkat",
    pos: "50% 32%",
  },
  {
    src: "/images/showcase-hand.jpg",
    alt: "3MEEM Mishkat bottle held in hand",
    title: "Made To Be Held",
    sub: "50 ml · PKR 3,000",
    pos: "50% 42%",
  },
  {
    src: "/images/showcase-oud.jpg",
    alt: "3MEEM Mishkat bottle with oud wood and incense smoke",
    title: "Oud, Smoke & Gold",
    sub: "The signature scent",
    pos: "50% 45%",
  },
];

export function ShowcaseSlideshow() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-slide every 4.2s unless hovered/focused or reduced motion is on.
  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % SLIDES.length),
      4200,
    );
    return () => window.clearInterval(id);
  }, [paused]);

  const prev = () => setIndex((i) => (i - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % SLIDES.length);

  return (
    <section
      className="showcase"
      aria-roledescription="carousel"
      aria-label="3MEEM product photos"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="showcase-frame">
        {SLIDES.map((slide, i) => (
          <div
            key={slide.src}
            className={`showcase-slide${i === index ? " active" : ""}`}
            aria-hidden={i !== index}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(max-width: 800px) 100vw, 1200px"
              style={{ objectFit: "cover", objectPosition: slide.pos }}
              priority={i === 0}
            />
            <span className="showcase-caption">
              {slide.title}
              <small>{slide.sub}</small>
            </span>
          </div>
        ))}
        <button
          type="button"
          className="showcase-btn prev"
          onClick={prev}
          aria-label="Previous photo"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          className="showcase-btn next"
          onClick={next}
          aria-label="Next photo"
        >
          <ChevronRight size={20} />
        </button>
        <div className="showcase-dots">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              className={i === index ? "active" : ""}
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}: ${slide.title}`}
              aria-current={i === index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
