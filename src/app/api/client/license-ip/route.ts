import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb, writeDb, sendDiscordLog } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const licenseId = String(body.licenseId || "");
  const serverIp = String(body.serverIp || "").trim();
  const serverPort = String(body.serverPort || "22003").trim();

  if (!/^(?:\d{1,3}\.){3}\d{1,3}$/.test(serverIp)) {
    return NextResponse.json({ error: "IP inválida. Usa formato numérico sin mtasa:// ni puerto." }, { status: 400 });
  }

  const db = readDb();
  const lic = db.licenses.find((l) => l.id === licenseId && l.userId === session.id);
  if (!lic) return NextResponse.json({ error: "Licencia no encontrada." }, { status: 404 });

  lic.serverIp = serverIp;
  lic.serverPort = serverPort;
  lic.updatedAt = new Date().toISOString();
  writeDb(db);

  await sendDiscordLog(
    db.settings.discordWebhookUrl,
    "Cambio de IP de Licencia",
    `**${session.username}** actualizó la IP de **${lic.productName}**.`,
    [{ name: "Nueva IP", value: `${serverIp}:${serverPort}`, inline: true }]
  );

  return NextResponse.json({ ok: true, license: lic });
}
