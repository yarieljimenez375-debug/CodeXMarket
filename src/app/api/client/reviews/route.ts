import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb, writeDb } from "@/lib/store";

export async function POST(req: NextRequest) {
  const session = getSessionUser();
  if (!session) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
  const comment = String(body.comment || "").trim().slice(0, 500);
  if (!comment) return NextResponse.json({ error: "Escribe una reseña." }, { status: 400 });

  const db = readDb();
  const review = {
    id: `rev_${Date.now()}`,
    userId: session.id,
    username: session.username,
    rating,
    comment,
    createdAt: new Date().toISOString(),
  };
  db.reviews.unshift(review);
  writeDb(db);
  return NextResponse.json({ ok: true, review });
}
