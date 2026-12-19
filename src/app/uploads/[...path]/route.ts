import { NextResponse } from "next/server";
import { getPublicFile } from "@/lib/images";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const key = segments.join("/");
  if (!key || key.includes("..")) {
    return new NextResponse("Not found", { status: 404 });
  }
  const obj = await getPublicFile(key);
  if (!obj) return new NextResponse("Not found", { status: 404 });

  return new NextResponse(obj.body, {
    headers: {
      "Content-Type": obj.contentType || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Length": String(obj.size || obj.body.byteLength || 0),
    },
  });
}
