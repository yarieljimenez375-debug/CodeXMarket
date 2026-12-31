import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, signSession } from "@/lib/session";
import { readDb, writeDb, sendDiscordLog } from "@/lib/store";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const username = String(body.username || "ClienteCodex").trim().slice(0, 32) || "ClienteCodex";
  const discordId = String(body.discordId || "900000000000000001").trim() || "900000000000000001";

  const db = readDb();
  const adminIds = (process.env.ADMIN_DISCORD_IDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  let existing = db.users.find((u) => u.discordId === discordId);
  if (!existing) {
    existing = {
      id: `usr_${Date.now()}`,
      discordId,
      username,
      avatar: "",
      role: adminIds.includes(discordId) ? "admin" : "user",
      createdAt: new Date().toISOString(),
    };
    db.users.push(existing);
    writeDb(db);
    await sendDiscordLog(
      db.settings.discordWebhookUrl,
      "Nuevo Usuario Registrado",
      `Usuario **${existing.username}** conectado a CodexMarket.`,
      [{ name: "Discord ID", value: existing.discordId, inline: true }, { name: "Rol", value: existing.role, inline: true }]
    );
  }

  const token = signSession({
    id: existing.id,
    discordId: existing.discordId,
    username: existing.username,
    avatar: existing.avatar,
    role: existing.role,
  });

  const res = NextResponse.json({ ok: true, user: existing });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
