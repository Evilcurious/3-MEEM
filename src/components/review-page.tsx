"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Quote, Send } from "lucide-react";

type Review = {
  id: number;
  title: string;
  description: string;
  createdAt: string;
};

export function ReviewPageContent() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewError, setReviewError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/reviews", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Reviews could not be loaded right now.");
        return response.json() as Promise<{ reviews?: Review[] }>;
      })
      .then((data) => setReviews(Array.isArray(data.reviews) ? data.reviews : []))
      .catch((error: unknown) => {
        if (error instanceof Error && error.name !== "AbortError") setReviewError(error.message);
      })
      .finally(() => setLoadingReviews(false));
    return () => controller.abort();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    setSubmitted(false);

    const form = event.currentTarget;
    const formData = new FormData(form);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          title: formData.get("title"),
          description: formData.get("description"),
          website: formData.get("website"),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "We couldn't submit your review.");
      if (data.review) setReviews((current) => [data.review as Review, ...current].slice(0, 30));
      form.reset();
      setSubmitted(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "We couldn't submit your review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="review-page">
    <div className="review-page-top section-container">
      <Link href="/" className="review-back"><ArrowLeft size={15} /> BACK TO 3MEEM</Link>
      <span className="eyebrow eyebrow-gold">THE MISHKAT REVIEW JOURNAL</span>
      <h1>Your words.<br /><em>Your Mishkat story.</em></h1>
      <p>No account needed. Share your honest experience with the signature scent—your email stays private.</p>
    </div>

    <div className="review-page-layout section-container">
      <section className="review-form-panel" aria-labelledby="review-form-title">
        <div className="review-form-heading">
          <Quote size={25} strokeWidth={1.2} aria-hidden="true" />
          <span className="eyebrow eyebrow-gold">SHARE YOUR EXPERIENCE</span>
          <h2 id="review-form-title">Leave a review</h2>
          <p>Tell us what stood out, how it wears, or who you would gift it to.</p>
        </div>
        <form className="review-form" onSubmit={handleSubmit}>
          <label className="review-field">Email address
            <input name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required />
            <span>Your email is stored privately and never shown with your review.</span>
          </label>
          <label className="review-field">Review title
            <input name="title" type="text" placeholder="A few words about Mishkat" minLength={3} maxLength={120} required />
          </label>
          <label className="review-field">Your review
            <textarea name="description" placeholder="What was your first impression? How did the fragrance feel through the day?" rows={6} minLength={10} maxLength={3000} required />
            <span>10–3,000 characters</span>
          </label>
          <div className="review-honeypot" aria-hidden="true">
            <label>Leave this field empty<input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
          </div>
          {submitError && <p className="review-form-error" role="alert">{submitError}</p>}
          {submitted && <p className="review-form-success" role="status">Thank you—your review has been shared.</p>}
          <button className="button button-dark review-submit" type="submit" disabled={submitting}>
            {submitting ? "SENDING YOUR REVIEW..." : "SUBMIT REVIEW"} <Send size={16} strokeWidth={1.5} />
          </button>
          <p className="review-no-login">No login or account required.</p>
        </form>
      </section>

      <section className="review-list-panel" aria-labelledby="review-list-title">
        <div className="review-list-heading">
          <span className="eyebrow eyebrow-gold">COMMUNITY NOTES</span>
          <h2 id="review-list-title">From the people<br /><em>who wear it.</em></h2>
          <p>{reviews.length} {reviews.length === 1 ? "review" : "reviews"} shared</p>
        </div>
        {loadingReviews ? <p className="review-list-message">Gathering the latest notes…</p> : reviewError ? <p className="review-list-message">{reviewError}</p> : reviews.length === 0 ? (
          <div className="review-empty-state"><span className="review-empty-star">✧</span><h3>Be the first to share.</h3><p>There are no reviews yet. If you&apos;ve tried Mishkat, your note can start the conversation.</p></div>
        ) : (
          <div className="review-list">{reviews.map((review) => <article className="review-card" key={review.id}>
            <Quote size={20} strokeWidth={1.2} aria-hidden="true" />
            <h3>{review.title}</h3>
            <p>{review.description}</p>
            <div className="review-card-meta"><span>ANONYMOUS REVIEW</span><time dateTime={review.createdAt}>{new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(review.createdAt))}</time></div>
          </article>)}</div>
        )}
        <Link className="review-shop-link" href="/products/mishkat-signature">DISCOVER MISHKAT <ArrowUpRight size={15} /></Link>
      </section>
    </div>
  </main>;
}
