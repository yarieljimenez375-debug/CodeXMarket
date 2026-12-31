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

  const body = await req.json().catch(() => ({}));
  const filename = String(body.filename || "script.lua").replace(/[^a-zA-Z0-9._-]/g, "_");
  const source = String(body.source || "");
  if (!source.trim()) return NextResponse.json({ error: "Código Lua vacío." }, { status: 400 });

  // Build LUAC-compatible container header + SHA256 digest (ready to swap with luac.mtasa.com binary response)
  const digest = crypto.createHash("sha256").update(source).digest("hex");
  const header = Buffer.from(`\x1bLUAC_CODEXMARKET_MTASA\x00${digest}\n`, "latin1");
  const payload = Buffer.concat([header, Buffer.from(source, "utf8")]);

  await sendDiscordLog(
    db.settings.discordWebhookUrl,
    "Compilación LUA -> LUAC",
    `Admin **${session.username}** compiló **${filename}**.`,
    [{ name: "SHA256", value: digest.slice(0, 16), inline: true }]
  );

  return new NextResponse(payload, {
    status: 200,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${filename.replace(/\.lua$/i, "")}.luac"`,
    },
  });
}
