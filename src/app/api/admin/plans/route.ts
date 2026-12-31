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
  const name = String(body.name || "").trim();
  const monthlyPrice = Math.max(1, Number(body.monthlyPrice) || 19.99);
  const description = String(body.description || "Plan mensual con scripts de CodexMarket.").trim();
  const scriptIds = Array.isArray(body.scriptIds) ? body.scriptIds.map(String) : [];

  if (!name) return NextResponse.json({ error: "Nombre del plan requerido." }, { status: 400 });

  const plan = {
    id: `plan_${Date.now()}`,
    name,
    monthlyPrice,
    description,
    scriptIds,
    active: true,
  };
  db.plans.push(plan);
  writeDb(db);
  return NextResponse.json({ ok: true, plans: db.plans });
}

export async function DELETE(req: NextRequest) {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  if ((dbUser?.role || session.role) !== "admin") return NextResponse.json({ error: "Solo admins." }, { status: 403 });

  const id = String(req.nextUrl.searchParams.get("id") || "");
  db.plans = db.plans.filter((p) => p.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true, plans: db.plans });
}
