import { desc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { productReviews } from "@/db/schema";

export const dynamic = "force-dynamic";

async function ensureReviewsTable() {
  const db = getDb();
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS product_reviews (
      id SERIAL PRIMARY KEY,
      product_id VARCHAR(120) NOT NULL DEFAULT 'mishkat-signature',
      email VARCHAR(254) NOT NULL,
      title VARCHAR(120) NOT NULL,
      description TEXT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'published',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  return db;
}

export async function GET() {
  try {
    const db = await ensureReviewsTable();
    const reviews = await db
      .select({ id: productReviews.id, title: productReviews.title, description: productReviews.description, createdAt: productReviews.createdAt })
      .from(productReviews)
      .where(eq(productReviews.status, "published"))
      .orderBy(desc(productReviews.createdAt))
      .limit(30);

    return NextResponse.json({ reviews }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Review list failed:", error);
    return NextResponse.json({ error: "Reviews are temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 10_000) {
      return NextResponse.json({ error: "Your review is too long." }, { status: 413 });
    }

    const value: unknown = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return NextResponse.json({ error: "Please complete the review form." }, { status: 400 });
    }

    const body = value as Record<string, unknown>;
    // A quiet honeypot keeps the no-login form simple for people and less attractive to bots.
    if (typeof body.website === "string" && body.website.trim()) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const title = typeof body.title === "string" ? body.title.trim().replace(/\s+/g, " ") : "";
    const description = typeof body.description === "string" ? body.description.replace(/\u0000/g, "").trim() : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    if (title.length < 3 || title.length > 120) {
      return NextResponse.json({ error: "Your review title must be 3–120 characters." }, { status: 400 });
    }
    if (description.length < 10 || description.length > 3000) {
      return NextResponse.json({ error: "Your review must be 10–3,000 characters." }, { status: 400 });
    }

    const db = await ensureReviewsTable();
    const [review] = await db
      .insert(productReviews)
      .values({ email, title, description })
      .returning({ id: productReviews.id, title: productReviews.title, description: productReviews.description, createdAt: productReviews.createdAt });

    return NextResponse.json({ review }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Review submission failed:", error);
    return NextResponse.json({ error: "We couldn't save your review right now. Please try again." }, { status: 500 });
  }
}
