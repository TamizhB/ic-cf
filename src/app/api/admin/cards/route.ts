import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createCard, listCards } from "@/lib/repo";
import { cardSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req, "GET");
  if (denied) return denied;
  const includeDeleted = req.nextUrl.searchParams.get("deleted") === "1";
  const cards = await listCards({ includeDrafts: true, includeDeleted });
  return NextResponse.json({ cards });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req, "POST");
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  const parsed = cardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid card" },
      { status: 400 },
    );
  }
  const data = parsed.data;
  if (data.type_ids.length === 0) {
    return NextResponse.json(
      { error: "Choose at least one function type" },
      { status: 400 },
    );
  }
  if (data.status === "published" && data.images.length === 0) {
    return NextResponse.json(
      { error: "Add at least one image before publishing" },
      { status: 400 },
    );
  }
  const card = await createCard(data);
  return NextResponse.json({ card }, { status: 201 });
}
