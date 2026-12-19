import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { createReview, listReviews } from "@/lib/repo";
import { reviewSchema } from "@/lib/validation";

export async function GET() {
  const reviews = await listReviews();
  const featured = reviews.filter((r) => r.is_featured).slice(0, 5);
  const latest = reviews.slice(0, 20);
  return NextResponse.json({ reviews: { featured, latest } });
}

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!rateLimit(`review:${ip}`, 3, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many reviews. Please try again in a few minutes." },
      { status: 429 },
    );
  }
  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = reviewSchema.safeParse({
    name: String(form.get("name") || ""),
    location: String(form.get("location") || ""),
    rating: Number(form.get("rating") || 5),
    text: String(form.get("text") || ""),
    honeypot: String(form.get("company") || ""),
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review" },
      { status: 400 },
    );
  }
  if (parsed.data.honeypot) {
    return NextResponse.json({ ok: true });
  }
  const review = await createReview({
    name: parsed.data.name,
    location: parsed.data.location,
    rating: parsed.data.rating,
    text: parsed.data.text,
  });
  return NextResponse.json({ ok: true, id: review.id });
}
