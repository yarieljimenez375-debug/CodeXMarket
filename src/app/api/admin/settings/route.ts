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
  if (typeof body.discordWebhookUrl === "string") {
    db.settings.discordWebhookUrl = body.discordWebhookUrl.trim();
  }
  if (typeof body.paypalEmail === "string" && body.paypalEmail.trim()) {
    db.settings.paypalEmail = body.paypalEmail.trim();
  }
  writeDb(db);

  await sendDiscordLog(db.settings.discordWebhookUrl, "Webhook Configurado", `Admin **${session.username}** actualizó los logs de Discord.`);
  return NextResponse.json({ ok: true, settings: db.settings });
}
