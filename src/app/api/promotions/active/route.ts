import { NextResponse } from "next/server";
import { getActivePromotions } from "@/lib/repo";

export async function GET() {
  return NextResponse.json({ promotions: await getActivePromotions() });
}
