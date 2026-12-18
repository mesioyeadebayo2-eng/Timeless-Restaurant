import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "timeless_admin_session";

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    ""
  );
}

export function createAdminSessionToken(): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const issuedAt = String(Date.now());
  const sig = crypto
    .createHmac("sha256", secret)
    .update(issuedAt)
    .digest("hex");
  return `${issuedAt}.${sig}`;
}

const MAX_SESSION_AGE_MS = 2 * 60 * 60 * 1000; // 2 hours strict server-side expiry

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getSigningSecret();
  if (!secret) return false;

  const [issuedAt, sig] = token.split(".");
  if (!issuedAt || !sig) return false;

  const issuedMs = Number(issuedAt);
  if (!Number.isFinite(issuedMs) || Date.now() - issuedMs > MAX_SESSION_AGE_MS || issuedMs > Date.now() + 60_000) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(issuedAt)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function verifyAdminPassword(candidate: string): boolean {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (!configured) return false;

  const a = Buffer.from(candidate);
  const b = Buffer.from(configured);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function isAuthenticatedAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
