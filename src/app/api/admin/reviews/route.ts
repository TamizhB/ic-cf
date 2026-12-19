import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { deleteReview, listAllReviews, setReviewFeatured, updateReview } from "@/lib/repo";

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req, "GET");
  if (denied) return denied;
  const reviews = await listAllReviews();
  return NextResponse.json({ reviews });
}

export async function PUT(req: NextRequest) {
  const denied = await requireAdmin(req, "PUT");
  if (denied) return denied;
  const body = await req.json().catch(() => ({})) as any;
  const id = Number(body.id);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const updated = await updateReview(id, {
    name: body.name,
    location: body.location,
    rating: body.rating,
    text: body.text,
    status: body.status,
    is_featured: body.is_featured,
  });
  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ review: updated });
}

export async function DELETE(req: NextRequest) {
  const denied = await requireAdmin(req, "DELETE");
  if (denied) return denied;
  const body = await req.json().catch(() => ({})) as any;
  const id = Number(body.id);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  await deleteReview(id);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest) {
  const denied = await requireAdmin(req, "PATCH");
  if (denied) return denied;
  const body = await req.json().catch(() => ({})) as any;
  const id = Number(body.id);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  if (body.is_featured !== undefined) {
    await setReviewFeatured(id, Boolean(body.is_featured));
  }
  const updated = await updateReview(id, {
    name: body.name,
    location: body.location,
    rating: body.rating,
    text: body.text,
    status: body.status,
  });
  return NextResponse.json({ review: updated });
}
