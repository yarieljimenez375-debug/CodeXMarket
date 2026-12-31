import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  if ((dbUser?.role || session.role) !== "admin") {
    return NextResponse.json({ error: "Acceso denegado: herramientas exclusivas para admin." }, { status: 403 });
  }

  const f = await req.formData();
  const source = String(f.get("source") || "");
  if (source.length > 500000) return new Response("Archivo demasiado grande", { status: 413 });

  let out = "", i = 0, quote = "", longEq = -1;
  while (i < source.length) {
    if (quote) {
      const c = source[i];
      out += c;
      if (c === "\\") { if (i + 1 < source.length) out += source[++i]; }
      else if (c === quote) quote = "";
      i++;
      continue;
    }
    if (longEq >= 0) {
      const close = "]" + "=".repeat(longEq) + "]";
      if (source.startsWith(close, i)) { out += close; i += close.length; longEq = -1; }
      else out += source[i++];
      continue;
    }
    if (source[i] === "'" || source[i] === '"') { quote = source[i]; out += source[i++]; continue; }
    if (source.startsWith("--", i)) {
      const m = source.slice(i).match(/^--\[(=*)\[/);
      if (m) {
        longEq = m[1].length;
        i += m[0].length;
        const close = "]" + "=".repeat(longEq) + "]";
        const end = source.indexOf(close, i);
        if (end < 0) { out += source.slice(i - m[0].length); break; }
        i = end + close.length;
      } else {
        const end = source.indexOf("\n", i);
        i = end < 0 ? source.length : end + 1;
        out += "\n";
      }
      continue;
    }
    if (/\s/.test(source[i])) {
      if (out && !/\s$/.test(out)) out += " ";
      i++;
      while (i < source.length && /\s/.test(source[i])) i++;
      continue;
    }
    out += source[i++];
  }
  out = out.replace(/\s*([=+\-*\/<>;,{}()])\s*/g, "$1").trim();
  return new Response(out, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="script.min.lua"',
    },
  });
}
