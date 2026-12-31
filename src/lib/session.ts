import { cookies } from "next/headers";
import { getIronSession, IronSession } from "iron-session";

export type UserSession = {
  user?: { id: string; username: string; avatar: string | null };
};
const options = {
  cookieName: "uw_store_session",
  password: process.env.SESSION_PASSWORD || "development-only-change-this-secret-123456",
  cookieOptions: { secure: process.env.NODE_ENV === "production", httpOnly: true, sameSite: "lax" as const, path: "/" }
};
export async function session() {
  return getIronSession<UserSession>(cookies(), options);
}
export async function currentUser() {
  const s = await session();
  return s.user || null;
}
export async function isOwner() {
  const u = await currentUser();
  return !!u && u.id === process.env.OWNER_DISCORD_ID;
}
