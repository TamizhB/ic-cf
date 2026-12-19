import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { ImageError, processImageUpload } from "@/lib/images";
import { getCardById, setCardImages } from "@/lib/repo";
import type { CardImage } from "@/lib/types";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(req, "POST");
  if (denied) return denied;
  const cardId = Number((await params).id);
  const card = await getCardById(cardId);
  if (!card) return NextResponse.json({ error: "Card not found" }, { status: 404 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: "No files uploaded" }, { status: 400 });
  }
  if (card.images.length + files.length > 6) {
    return NextResponse.json(
      { error: "A card can have at most 6 images." },
      { status: 400 },
    );
  }

  const added: CardImage[] = [];
  try {
    for (const file of files) {
      const buffer = await file.arrayBuffer();
      const image = await processImageUpload(buffer, file.type);
      image.alt = card.title;
      image.order = card.images.length + added.length;
      added.push(image);
    }
  } catch (error) {
    const message = error instanceof ImageError ? error.message : "Upload failed";
    const status = /smaller|too large|2 MB/i.test(message) ? 413 : 400;
    return NextResponse.json({ error: message }, { status });
  }

  await setCardImages(cardId, [...card.images, ...added]);
  return NextResponse.json({ card: await getCardById(cardId) });
}
