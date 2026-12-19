import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ImageError, processImageUpload } from "@/lib/images";

export async function POST(req: NextRequest) {
  const denied = await requireAdmin(req, "POST");
  if (denied) return denied;
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }
  try {
    const buffer = await file.arrayBuffer();
    const image = await processImageUpload(buffer, file.type);
    return NextResponse.json({
      url: image.url,
      medium: image.medium,
      thumb: image.thumb,
      width: image.width,
      height: image.height,
    });
  } catch (error) {
    const message = error instanceof ImageError ? error.message : "Upload failed";
    const status = /smaller|too large|2 MB/i.test(message) ? 413 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
