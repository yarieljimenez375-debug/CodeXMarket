import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getSessionUser } from "@/lib/session";
import { readDb, sendDiscordLog } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  if ((dbUser?.role || session.role) !== "admin") return NextResponse.json({ error: "Solo admins." }, { status: 403 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const key = String(formData.get("key") || "CODEX_MTA_KEY_2026");
  if (!file) return NextResponse.json({ error: "Adjunta un archivo .dff o .txd" }, { status: 400 });

  const arrayBuffer = await file.arrayBuffer();
  const raw = Buffer.from(arrayBuffer);
  const cipherKey = crypto.createHash("sha256").update(key).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", cipherKey, iv);
  const encrypted = Buffer.concat([cipher.update(raw), cipher.final()]);
  const tag = cipher.getAuthTag();

  const magic = Buffer.from("CMX1", "utf8");
  const out = Buffer.concat([magic, iv, tag, encrypted]);

  await sendDiscordLog(
    db.settings.discordWebhookUrl,
    "Modelo MTA Encriptado",
    `Admin **${session.username}** encriptó **${file.name}** (${raw.length} bytes).`
  );

  return new NextResponse(out, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${file.name}.cmx"`,
    },
  });
}
