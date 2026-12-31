import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb, writeDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  if ((dbUser?.role || session.role) !== "admin") return NextResponse.json({ error: "Solo admins." }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const code = String(body.code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const discountPct = Math.min(90, Math.max(1, Number(body.discountPct) || 10));
  if (!code) return NextResponse.json({ error: "Código de cupón inválido." }, { status: 400 });

  const existing = db.coupons.find((c) => c.code === code);
  if (existing) {
    existing.discountPct = discountPct;
    existing.active = true;
  } else {
    db.coupons.unshift({
      code,
      discountPct,
      active: true,
      uses: 0,
      createdAt: new Date().toISOString(),
    });
  }
  writeDb(db);
  return NextResponse.json({ ok: true, coupons: db.coupons });
}

export async function DELETE(req: NextRequest) {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  if ((dbUser?.role || session.role) !== "admin") return NextResponse.json({ error: "Solo admins." }, { status: 403 });

  const code = String(req.nextUrl.searchParams.get("code") || "").toUpperCase();
  db.coupons = db.coupons.filter((c) => c.code !== code);
  writeDb(db);
  return NextResponse.json({ ok: true, coupons: db.coupons });
}
