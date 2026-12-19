import { NextResponse } from "next/server";
import {
  clearLoginFails,
  ensureAdminHash,
  isIpAllowed,
  isLoginLocked,
  recordLoginFail,
  setSessionCookie,
  verifyPassphrase,
} from "@/lib/auth";

export async function POST(req: Request) {
  if (!isIpAllowed(req)) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }
  const locked = await isLoginLocked(req);
  if (locked.locked) {
    return NextResponse.json(
      {
        error: `Too many failed attempts. Please try again in ${Math.ceil(locked.retryAfter / 60)} minute(s).`,
      },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => null)) as { passphrase?: unknown } | null;
  const passphrase = body?.passphrase;
  if (typeof passphrase !== "string" || passphrase.length === 0) {
    return NextResponse.json({ error: "Passphrase is required" }, { status: 400 });
  }

  const hash = await ensureAdminHash();
  const ok = await verifyPassphrase(passphrase, hash);
  if (!ok) {
    const { locked: nowLocked } = await recordLoginFail(req);
    if (nowLocked) {
      return NextResponse.json(
        { error: "Too many failed attempts. Locked for 15 minutes." },
        { status: 429 },
      );
    }
    return NextResponse.json({ error: "Incorrect passphrase" }, { status: 401 });
  }

  await clearLoginFails(req);
  await setSessionCookie();
  return NextResponse.json({ ok: true });
}
