import { NextRequest, NextResponse } from "next/server";
import { listCards } from "@/lib/repo";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  let list = await listCards();

  const types = (sp.get("type") || "").split(",").map((s) => s.trim()).filter(Boolean);
  const tags = (sp.get("tag") || "").split(",").map((s) => s.trim()).filter(Boolean);
  const q = (sp.get("q") || "").trim().toLowerCase();

  if (types.length) {
    list = list.filter((c) => c.types.some((t) => types.includes(t.slug)));
  }
  if (tags.length) {
    list = list.filter((c) => c.tags.some((t) => tags.includes(t.slug)));
  }
  if (q) {
    list = list.filter((c) => `${c.title} ${c.description}`.toLowerCase().includes(q));
  }

  const sort = sp.get("sort") || "newest";
  list = [...list].sort((a, b) => {
    if (sort === "az") return a.title.localeCompare(b.title);
    if (sort === "trending") {
      const at = a.tags.some((t) => t.slug === "trending") ? 1 : 0;
      const bt = b.tags.some((t) => t.slug === "trending") ? 1 : 0;
      if (at !== bt) return bt - at;
    }
    if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    return b.created_at.localeCompare(a.created_at);
  });

  const page = Math.max(1, Number(sp.get("page") || 1));
  const per = Math.min(50, Math.max(1, Number(sp.get("per") || 24)));
  const start = (page - 1) * per;
  return NextResponse.json({
    total: list.length,
    page,
    per,
    cards: list.slice(start, start + per),
  });
}
