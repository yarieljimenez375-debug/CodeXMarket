import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, isAdminSession } from "@/lib/session";
import { readDb, writeDb } from "@/lib/store";

export async function GET() {
  const db = readDb();
  return NextResponse.json({ plans: db.plans || [] });
}

export async function POST(req: NextRequest) {
  const user = getSessionUser();
  if (!isAdminSession(user)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  const price = Number(body.price || 0);
  if (!name) {
    return NextResponse.json({ error: "Nombre requerido" }, { status: 400 });
  }
  const db = readDb();
  db.plans = db.plans || [];
  const plan = {
    id: `plan_${Date.now()}`,
    name,
    price: Number.isFinite(price) ? price : 0,
    interval: String(body.interval || "mensual"),
    description: String(body.description || ""),
    features: Array.isArray(body.features) ? body.features : [],
    active: true,
  };
  db.plans.push(plan);
  writeDb(db);
  return NextResponse.json({ plan });
}

export async function DELETE(req: NextRequest) {
  const user = getSessionUser();
  if (!isAdminSession(user)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id") || "";
  const db = readDb();
  db.plans = (db.plans || []).filter((p: { id?: string }) => p.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true, plans: db.plans });
}
