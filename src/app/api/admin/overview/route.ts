import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb } from "@/lib/store";

export async function GET() {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const db = readDb();
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  const role = dbUser?.role || session.role;
  if (role !== "admin") return NextResponse.json({ error: "Acceso denegado: solo admins." }, { status: 403 });

  return NextResponse.json({
    users: db.users,
    coupons: db.coupons,
    plans: db.plans,
    products: db.products,
    settings: db.settings,
    stats: {
      totalUsers: db.users.length,
      totalOrders: db.orders.length,
      revenue: db.orders.reduce((acc, o) => acc + o.total, 0),
      activeSubscriptions: db.subscriptions.filter((s) => s.status === "ACTIVE").length,
    },
  });
}
