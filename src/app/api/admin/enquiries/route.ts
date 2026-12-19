import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { listEnquiries } from "@/lib/repo";

export async function GET(req: NextRequest) {
  const denied = await requireAdmin(req, "GET");
  if (denied) return denied;
  return NextResponse.json({ enquiries: await listEnquiries() });
}
