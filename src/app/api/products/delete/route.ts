import { NextRequest, NextResponse } from "next/server";
import { isOwner } from "@/lib/session";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  if (!(await isOwner())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase no configurado" }, { status: 500 });
  }
  const f = await req.formData();
  const id = String(f.get("id") || "");
  await supabase.from("products").delete().eq("id", id);
  return NextResponse.redirect(new URL("/admin", req.url), 303);
}
