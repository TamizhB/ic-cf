import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { getCardById, hardDeleteCard, softDeleteCard, updateCard } from "@/lib/repo";
import { cardSchema } from "@/lib/validation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(req, "GET");
  if (denied) return denied;
  const card = await getCardById(Number((await params).id));
  if (!card) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ card });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(req, "PATCH");
  if (denied) return denied;
  const id = Number((await params).id);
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
  const card = await updateCard(id, data);
  if (!card) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ card });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(req, "DELETE");
  if (denied) return denied;
  const id = Number((await params).id);
  if (req.nextUrl.searchParams.get("hard") === "1") {
    await hardDeleteCard(id);
  } else {
    await softDeleteCard(id);
  }
  return NextResponse.json({ ok: true });
}
