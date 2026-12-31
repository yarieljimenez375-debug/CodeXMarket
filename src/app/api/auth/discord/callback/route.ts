import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, signSession } from "@/lib/session";
import { readDb, writeDb, sendDiscordLog } from "@/lib/store";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  if (!code) {
    return NextResponse.redirect(`${siteUrl}/?error=discord_code`);
  }
  const clientId = process.env.DISCORD_CLIENT_ID || "";
  const clientSecret = process.env.DISCORD_CLIENT_SECRET || "";
  const redirectUri = process.env.DISCORD_REDIRECT_URI || `${siteUrl}/api/auth/discord/callback`;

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
  if (!tokenRes.ok) {
    return NextResponse.redirect(`${siteUrl}/?error=discord_token`);
  }
  const tokenData = await tokenRes.json();
  const meRes = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  if (!meRes.ok) {
    return NextResponse.redirect(`${siteUrl}/?error=discord_user`);
  }
  const me = await meRes.json();
  const discordId = String(me.id);
  const username = String(me.global_name || me.username || "DiscordUser");
  const avatar = me.avatar ? `https://cdn.discordapp.com/avatars/${discordId}/${me.avatar}.png` : "";

  const db = readDb();
  const adminIds = (process.env.ADMIN_DISCORD_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
  let user = db.users.find((u) => u.discordId === discordId);
  if (!user) {
    user = {
      id: `usr_${discordId}`,
      discordId,
      username,
      avatar,
      role: adminIds.includes(discordId) ? "admin" : "user",
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    writeDb(db);
    await sendDiscordLog(db.settings.discordWebhookUrl, "Nuevo Usuario Discord", `**${username}** se registró en CodexMarket.`);
  } else {
    user.username = username;
    user.avatar = avatar;
    writeDb(db);
  }

  const sessionToken = signSession({
    id: user.id,
    discordId: user.discordId,
    username: user.username,
    avatar: user.avatar,
    role: user.role,
  });

  const res = NextResponse.redirect(`${siteUrl}/client`);
  res.cookies.set(COOKIE_NAME, sessionToken, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}
