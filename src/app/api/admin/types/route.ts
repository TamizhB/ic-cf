import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { createFunctionType, listFunctionTypes } from "@/lib/repo";

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req, "GET");
  if (denied) return denied;
  return NextResponse.json({ types: await listFunctionTypes(true) });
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
  const type = await createFunctionType(name);
  return NextResponse.json({ type }, { status: 201 });
}
