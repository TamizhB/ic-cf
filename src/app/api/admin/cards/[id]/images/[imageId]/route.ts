import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { deleteImageFiles } from "@/lib/images";
import { getCardById, setCardImages } from "@/lib/repo";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  const denied = await requireAdmin(req, "DELETE");
  if (denied) return denied;
  const { id, imageId } = await params;
  const card = await getCardById(Number(id));
  if (!card) return NextResponse.json({ error: "Card not found" }, { status: 404 });
  const image = card.images.find((img) => img.id === imageId);
  if (!image) return NextResponse.json({ error: "Image not found" }, { status: 404 });

  deleteImageFiles(image);
  const images = card.images
    .filter((img) => img.id !== imageId)
    .map((img, index) => ({ ...img, order: index }));
  await setCardImages(card.id, images);
  return NextResponse.json({ card: await getCardById(card.id) });
}
