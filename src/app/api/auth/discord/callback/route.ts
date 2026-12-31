import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, signSession } from "@/lib/session";

async function exchangeCode(code: string) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const redirectUri =
    process.env.DISCORD_REDIRECT_URI ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://codexmarket.vercel.app";

  if (!clientId || !clientSecret) return null;

  const tokenRes = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });
  if (!tokenRes.ok) return null;
  const tokenData = await tokenRes.json();

  const meRes = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!meRes.ok) return null;
  const me = await meRes.json();

  const isAdmin =
    Boolean(process.env.OWNER_DISCORD_ID) &&
    String(me.id) === String(process.env.OWNER_DISCORD_ID);

  const avatar = me.avatar
    ? `https://cdn.discordapp.com/avatars/${me.id}/${me.avatar}.png`
    : "/logo.png";

  return {
    id: String(me.id),
    discordId: String(me.id),
    username: String(me.global_name || me.username || "Usuario"),
    avatar,
    role: isAdmin ? "admin" : "client",
    balance: 0,
  };
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/", req.url));

  const user = await exchangeCode(code);
  const res = NextResponse.redirect(new URL("/", req.url));
  if (user) {
    res.cookies.set(COOKIE_NAME, signSession(user as never), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
  }
  return res;
}

export async function POST(req: NextRequest) {
  const { code } = await req.json().catch(() => ({}));
  if (!code) return NextResponse.json({ error: "code faltante" }, { status: 400 });

  const user = await exchangeCode(String(code));
  if (!user) return NextResponse.json({ error: "OAuth fallido" }, { status: 401 });

  const res = NextResponse.json({ user });
  res.cookies.set(COOKIE_NAME, signSession(user as never), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return res;
}
