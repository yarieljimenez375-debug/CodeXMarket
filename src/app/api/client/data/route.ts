import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb } from "@/lib/store";

export async function GET() {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  return NextResponse.json({
    user: { ...session, role: dbUser?.role || session.role },
    products: db.products,
    plans: db.plans,
    orders: db.orders.filter((o) => o.userId === session.id),
    licenses: db.licenses.filter((l) => l.userId === session.id),
    subscriptions: db.subscriptions.filter((s) => s.userId === session.id),
    reviews: db.reviews,
    settings: db.settings,
  });
}
