import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDb } from "@/lib/store";

export async function GET() {
  const session = getSessionUser();
  const db = readDb();
  if (!session) {
    return NextResponse.json({
      user: null,
      settings: db.settings,
    });
  }
  const dbUser = db.users.find((u) => u.id === session.id || u.discordId === session.discordId);
  const role = dbUser?.role || session.role || "user";
  return NextResponse.json({
    user: { ...session, role },
    settings: db.settings,
  });
}
