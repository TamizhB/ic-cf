import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { getOffer, upsertOffer } from "@/lib/repo";
import { offerSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req, "GET");
  if (denied) return denied;
  return NextResponse.json({ offer: await getOffer() });
}

export async function PUT(req: NextRequest) {
  const denied = await requireAdmin(req, "PUT");
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  const parsed = offerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid offer" },
      { status: 400 },
    );
  }
  const offer = await upsertOffer({
    title: parsed.data.title,
    description: parsed.data.description,
    image: parsed.data.image,
    button_label: parsed.data.button_label,
    link: parsed.data.link,
    starts_at: parsed.data.starts_at ?? null,
    ends_at: parsed.data.ends_at ?? null,
    is_active: parsed.data.is_active,
  });
  return NextResponse.json({ offer });
}
