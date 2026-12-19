import { NextResponse } from "next/server";
import { isAuthed } from "./auth";

function csrfAllowed(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return true; // same-origin clients may omit Origin
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Returns a NextResponse to send back when the request must be rejected. */
export async function requireAdmin(
  req: Request,
  method: string,
): Promise<NextResponse | null> {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (method !== "GET" && method !== "HEAD" && !csrfAllowed(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}
