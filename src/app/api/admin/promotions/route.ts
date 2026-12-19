import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createPromotion, listPromotions } from "@/lib/repo";
import { promotionSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req, "GET");
  if (denied) return denied;
  return NextResponse.json({ promotions: await listPromotions() });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req, "POST");
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  const parsed = promotionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid promotion" },
      { status: 400 },
    );
  }
  const promotion = await createPromotion({
    text: parsed.data.text,
    link_type: parsed.data.link_type,
    link_target: parsed.data.link_target,
    starts_at: parsed.data.starts_at ?? null,
    ends_at: parsed.data.ends_at ?? null,
    is_active: parsed.data.is_active,
  });
  return NextResponse.json({ promotion }, { status: 201 });
}
