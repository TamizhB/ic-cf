import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, LOCKOUT_MINUTES, MAX_LOGIN_FAILS, SESSION_HOURS } from "./constants";
import { getDb } from "./db";
import { getAdminHash, setAdminHash } from "./settings";

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) return new TextEncoder().encode(secret);
  return new TextEncoder().encode("invitation-shop-dev-secret-change-me");
}

export async function hashPassphrase(passphrase: string): Promise<string> {
  return bcrypt.hash(passphrase, 10);
}

export async function verifyPassphrase(passphrase: string, hash: string): Promise<boolean> {
  return bcrypt.compare(passphrase, hash);
}

export async function ensureAdminHash(): Promise<string> {
  const existing = await getAdminHash();
  if (existing) return existing;
  const passphrase = process.env.ADMIN_PASSPHRASE || "admin123";
  const hash = await hashPassphrase(passphrase);
  await setAdminHash(hash);
  return hash;
}

export async function createSessionToken(): Promise<string> {
  return new SignJWT({ sub: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(secretKey());
}

export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload.sub === "admin";
  } catch {
    return false;
  }
}

export async function isAuthed(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return verifySessionToken(token);
}

export async function setSessionCookie(): Promise<void> {
  const store = await cookies();
  const token = await createSessionToken();
  const secure = process.env.SECURE_COOKIES !== "false";
  store.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_HOURS * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

function attemptKey(ip: string): string {
  return `ip:${ip}`;
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export function isIpAllowed(req: Request): boolean {
  const allow = process.env.ADMIN_IP_ALLOWLIST;
  if (!allow) return true;
  const list = allow.split(",").map((s) => s.trim()).filter(Boolean);
  if (list.length === 0) return true;
  return list.includes(getClientIp(req));
}

export async function isLoginLocked(req: Request): Promise<{ locked: boolean; retryAfter: number }> {
  const db = await getDb();
  const key = attemptKey(getClientIp(req));
  const row = await db
    .prepare("SELECT fails, locked_until FROM login_attempts WHERE key = ?")
    .get<{ fails: number; locked_until: string | null }>(key);
  if (!row?.locked_until) return { locked: false, retryAfter: 0 };
  const until = new Date(row.locked_until).getTime();
  if (Number.isNaN(until) || until <= Date.now()) return { locked: false, retryAfter: 0 };
  return { locked: true, retryAfter: Math.ceil((until - Date.now()) / 1000) };
}

export async function recordLoginFail(req: Request): Promise<{ locked: boolean; fails: number }> {
  const db = await getDb();
  const key = attemptKey(getClientIp(req));
  const row = await db
    .prepare("SELECT fails FROM login_attempts WHERE key = ?")
    .get<{ fails: number }>(key);
  const fails = Number(row?.fails || 0) + 1;
  const locked = fails >= MAX_LOGIN_FAILS;
  const lockedUntil = locked
    ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000).toISOString()
    : null;
  await db
    .prepare(
      "INSERT INTO login_attempts (key, fails, locked_until) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET fails = excluded.fails, locked_until = excluded.locked_until",
    )
    .run(key, fails, lockedUntil);
  return { locked, fails };
}

export async function clearLoginFails(req: Request): Promise<void> {
  const db = await getDb();
  await db.prepare("DELETE FROM login_attempts WHERE key = ?").run(attemptKey(getClientIp(req)));
}
