
import crypto from "crypto";
import { cookies } from "next/headers";
import type { SessionUser } from "./types";

const COOKIE_NAME = "codexmarket_session";

function getSecret(): string {
  return process.env.SESSION_PASSWORD || process.env.SESSION_SECRET || "codexmarket_dev_secret_change_in_production_2026";
}

export function signSession(user: SessionUser): string {
  const payload = Buffer.from(JSON.stringify(user), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token?: string | null): SessionUser | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionUser;
    if (!parsed?.id || !parsed?.username) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function getSessionUser(): SessionUser | null {
  try {
    const raw = cookies().get(COOKIE_NAME)?.value;
    return verifySession(raw);
  } catch {
    return null;
  }
}

export function isOwner(): boolean {
  const user = getSessionUser();
  return !!user && user.id === process.env.OWNER_DISCORD_ID;
}

export function isAdminSession(user: SessionUser | null, dbRole?: string): boolean {
  if (!user) return false;
  return (dbRole || user.role) === "admin";
}

export { COOKIE_NAME };
