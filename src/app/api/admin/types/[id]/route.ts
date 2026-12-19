import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { deleteFunctionType, updateFunctionType } from "@/lib/repo";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(req, "PATCH");
  if (denied) return denied;
  const id = Number((await params).id);
  const body = (await req.json().catch(() => null)) as {
    name?: unknown;
    is_visible?: unknown;
    sort_order?: unknown;
  } | null;
  await updateFunctionType(id, {
    name: typeof body?.name === "string" ? body.name.trim() : undefined,
    is_visible:
      typeof body?.is_visible === "boolean" ? body.is_visible : undefined,
    sort_order:
      typeof body?.sort_order === "number" ? body.sort_order : undefined,
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(req, "DELETE");
  if (denied) return denied;
  const id = Number((await params).id);
  const force = req.nextUrl.searchParams.get("force") === "1";
  const result = await deleteFunctionType(id, force);
  if (!result.ok) {
    return NextResponse.json(
      { error: `This type is used by ${result.inUse} card(s).`, inUse: result.inUse },
      { status: 409 },
    );
  }
  return NextResponse.json({ ok: true });
}
