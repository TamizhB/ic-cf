import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createTag, listTags } from "@/lib/repo";

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req, "GET");
  if (denied) return denied;
  return NextResponse.json({ tags: await listTags(true) });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req, "POST");
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { name?: unknown } | null;
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!name || name.length > 60) {
    return NextResponse.json(
      { error: "Name is required (max 60 characters)" },
      { status: 400 },
    );
  }
  const tag = await createTag(name);
  return NextResponse.json({ tag }, { status: 201 });
}
