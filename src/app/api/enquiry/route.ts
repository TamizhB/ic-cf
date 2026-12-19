import { NextResponse } from "next/server";
import { getClientIp } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { createEnquiry } from "@/lib/repo";
import { enquirySchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = getClientIp(req);
  if (!rateLimit(`enquiry:${ip}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "Too many enquiries. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const raw = {
    name: String(form.get("name") || ""),
    phone: String(form.get("phone") || ""),
    function_type: String(form.get("function_type") || ""),
    message: String(form.get("message") || ""),
    company: String(form.get("company") || ""),
  };

  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid enquiry" },
      { status: 400 },
    );
  }
  // Honeypot filled => silently accept without storing.
  if (parsed.data.company) {
    return NextResponse.json({ ok: true });
  }

  const enquiry = await createEnquiry({
    name: parsed.data.name,
    phone: parsed.data.phone,
    function_type: parsed.data.function_type,
    message: parsed.data.message,
  });
  return NextResponse.json({ ok: true, id: enquiry.id });
}
