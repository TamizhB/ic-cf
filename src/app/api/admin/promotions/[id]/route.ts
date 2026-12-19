import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { deletePromotion, updatePromotion } from "@/lib/repo";
import { promotionSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(req, "PATCH");
  if (denied) return denied;
  const id = Number((await params).id);
  const body = await req.json().catch(() => null);
  const parsed = promotionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid promotion" },
      { status: 400 },
    );
  }
  await updatePromotion(id, {
    text: parsed.data.text,
    link_type: parsed.data.link_type,
    link_target: parsed.data.link_target,
    starts_at: parsed.data.starts_at ?? null,
    ends_at: parsed.data.ends_at ?? null,
    is_active: parsed.data.is_active,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(req, "DELETE");
  if (denied) return denied;
  await deletePromotion(Number((await params).id));
  return NextResponse.json({ ok: true });
}
