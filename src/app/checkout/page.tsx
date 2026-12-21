"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, LockKeyhole, ShoppingBag } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useCart } from "@/components/cart-provider";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, formatPrice, getProduct } from "@/lib/products";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const lines = items.map((item) => ({ ...item, product: getProduct(item.productId) })).filter((item) => item.product != null);
  const subtotal = lines.reduce((total, line) => total + line.product!.price * line.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !lines.length) return;
    setSubmitting(true); setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, items: items.map(({ productId, quantity }) => ({ productId, quantity })) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");
      clearCart();
      router.push(`/order-confirmation?order=${data.orderId}`);
    } catch (err) { setError(err instanceof Error ? err.message : "Please try again."); setSubmitting(false); }
  }

  return <main className="checkout-page"><div className="checkout-heading section-container"><Link href="/shop" className="back-link"><ArrowLeft size={16} /> CONTINUE SHOPPING</Link><span className="eyebrow eyebrow-gold">A THOUGHTFUL FINAL STEP</span><h1>Checkout<span>.</span></h1><p>Almost yours. Let&apos;s get your fragrance on its way.</p></div>
    {lines.length === 0 ? <div className="checkout-empty"><ShoppingBag size={42} strokeWidth={1} /><h2>Your bag is empty.</h2><p>There&apos;s a fragrance waiting to find you.</p><Link href="/shop" className="button button-dark">EXPLORE THE COLLECTION <ArrowRight size={17} /></Link></div> : <div className="checkout-layout section-container"><form id="checkout-form" onSubmit={handleSubmit} className="checkout-form"><section><div className="form-section-heading"><span>01</span><h2>Contact information</h2></div><div className="form-grid"><label className="field full">Email address<input name="email" type="email" placeholder="you@example.com" required autoComplete="email" /></label><label className="field full">Phone number <span>(optional)</span><input name="phone" type="tel" placeholder="For delivery updates" autoComplete="tel" /></label></div></section><section><div className="form-section-heading"><span>02</span><h2>Shipping address</h2></div><div className="form-grid"><label className="field">First name<input name="firstName" placeholder="First name" required autoComplete="given-name" /></label><label className="field">Last name<input name="lastName" placeholder="Last name" required autoComplete="family-name" /></label><label className="field full">Street address<input name="address" placeholder="Street address" required autoComplete="street-address" /></label><label className="field full">Apartment, suite, etc. <span>(optional)</span><input name="apartment" placeholder="Apartment, suite, etc." /></label><label className="field">City<input name="city" placeholder="City" required autoComplete="address-level2" /></label><label className="field">State / Province<input name="state" placeholder="State or province" required autoComplete="address-level1" /></label><label className="field">ZIP / Postal code<input name="postalCode" placeholder="Postal code" required autoComplete="postal-code" /></label><label className="field">Country<input name="country" placeholder="Country" required autoComplete="country-name" /></label></div></section><section><div className="form-section-heading"><span>03</span><h2>Payment method</h2></div><div className="payment-option"><span className="payment-radio"><span /></span><div><strong>Cash on delivery</strong><p>Pay when your order arrives. We&apos;ll email you the details.</p></div><Check size={18} /></div></section>{error && <p className="form-error" role="alert">{error}</p>}<button type="submit" className="button button-dark button-full place-order" disabled={submitting}>{submitting ? "PLACING YOUR ORDER..." : `PLACE ORDER · ${formatPrice(subtotal + shipping)}`} {!submitting && <ArrowRight size={17} />}</button><p className="checkout-reassurance"><LockKeyhole size={14} /> Your details are used only to fulfill your order.</p></form><aside className="checkout-summary"><span className="eyebrow eyebrow-gold">YOUR ORDER</span><h2>The good things inside.</h2><div className="checkout-items">{lines.map((line) => <div className="checkout-item" key={line.productId}><div className="checkout-item-image"><Image src={line.product!.image} alt={line.product!.name} fill sizes="75px" style={{ objectFit: "cover" }} /><span>{line.quantity}</span></div><div><strong>{line.product!.name}</strong><small>EAU DE PARFUM · 100 ML</small></div><strong>{formatPrice(line.product!.price * line.quantity)}</strong></div>)}</div><div className="checkout-totals"><div><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div><div><span>Shipping</span><span>{shipping === 0 ? "Complimentary" : formatPrice(shipping)}</span></div><div className="grand-total"><strong>Total</strong><strong>{formatPrice(subtotal + shipping)}</strong></div></div><div className="checkout-gift">✦ &nbsp; BEAUTIFULLY PACKAGED, READY TO GIFT</div></aside></div>}
  </main>;
}
