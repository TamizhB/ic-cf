import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { bulkAction } from "@/lib/repo";

const ACTIONS = new Set(["publish", "unpublish", "delete", "restore", "add_tag"]);

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req, "POST");
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as {
    ids?: unknown;
    action?: unknown;
    tag_id?: unknown;
  } | null;
  if (!Array.isArray(body?.ids) || !ACTIONS.has(String(body?.action))) {
    return NextResponse.json({ error: "Invalid bulk action" }, { status: 400 });
  }
  await bulkAction(
    body.ids.map(Number),
    body.action as "publish" | "unpublish" | "delete" | "restore" | "add_tag",
    body.tag_id === undefined ? undefined : Number(body.tag_id),
  );
  return NextResponse.json({ ok: true });
}
