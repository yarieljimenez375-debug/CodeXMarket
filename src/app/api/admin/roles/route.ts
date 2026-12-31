import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb, writeDb, sendDiscordLog } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  if ((dbUser?.role || session.role) !== "admin") return NextResponse.json({ error: "Solo admins." }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const discordId = String(body.discordId || "").trim();
  const username = String(body.username || "").trim();
  const role = body.role === "admin" ? "admin" : "user";
  if (!discordId) return NextResponse.json({ error: "Discord ID requerido." }, { status: 400 });

  let target = db.users.find((u) => u.discordId === discordId);
  if (target) {
    target.role = role;
    if (username) target.username = username;
  } else {
    target = {
      id: `usr_${discordId}`,
      discordId,
      username: username || `User_${discordId.slice(-4)}`,
      avatar: "",
      role,
      createdAt: new Date().toISOString(),
    };
    db.users.push(target);
  }
  writeDb(db);

  await sendDiscordLog(
    db.settings.discordWebhookUrl,
    "Cambio de Rol Admin",
    `**${session.username}** asignó el rol **${role}** a **${target.username}** (${discordId}).`
  );

  return NextResponse.json({ ok: true, users: db.users });
}
