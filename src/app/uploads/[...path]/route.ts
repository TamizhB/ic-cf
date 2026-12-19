import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
import { getPublicFile } from "@/lib/images";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const key = segments.join("/");
  if (!key || key.includes("..")) {
    return new NextResponse("Not found", { status: 404 });
  }
  const obj = await getPublicFile(key);
  if (!obj) return new NextResponse("Not found", { status: 404 });

  const etag = `W/"${key.replace(/[^a-zA-Z0-9._-]/g, "_")}-${obj.size}"`;
  const ifNoneMatch = req.headers.get("if-none-match");
  const headers = {
    "Content-Type": obj.contentType || "application/octet-stream",
    "Cache-Control": "public, max-age=31536000, immutable",
    "Content-Length": String(obj.size || obj.body.byteLength || 0),
    "ETag": etag,
  };

  if (ifNoneMatch === etag) {
    return new NextResponse(null, { status: 304, headers });
  }

  return new NextResponse(obj.body, { headers });
}
