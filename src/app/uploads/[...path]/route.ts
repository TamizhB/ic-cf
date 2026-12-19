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

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  if (!headers.get("Cache-Control")) headers.set("Cache-Control", "public, max-age=31536000, immutable");
  return new NextResponse(obj.body, { headers });
}
