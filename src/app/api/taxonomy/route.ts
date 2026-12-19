import { NextResponse } from "next/server";
import { listFunctionTypes, listTags } from "@/lib/repo";

export async function GET() {
  const [types, tags] = await Promise.all([listFunctionTypes(false), listTags(false)]);
  return NextResponse.json({ types, tags });
}
