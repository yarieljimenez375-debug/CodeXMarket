import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET() {
  const db = readDb();
  return NextResponse.json({
    products: db.products,
    coupons: db.coupons.filter((c) => c.active),
    plans: db.plans.filter((p) => p.active),
    reviews: db.reviews,
    settings: db.settings,
  });
}
