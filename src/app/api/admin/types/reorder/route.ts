import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { reorderTaxonomy } from "@/lib/repo";

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req, "POST");
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { ids?: unknown } | null;
  if (!Array.isArray(body?.ids)) {
    return NextResponse.json({ error: "ids must be an array" }, { status: 400 });
  }
  await reorderTaxonomy("types", body.ids.map(Number));
  return NextResponse.json({ ok: true });
}
