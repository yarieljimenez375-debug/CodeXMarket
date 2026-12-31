import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const db = readDb();
  let products = db.products || [];

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && Array.isArray(data) && data.length > 0) {
      products = data.map((row: Record<string, unknown>) => ({
        id: String(row.id || ""),
        title: String(row.title || ""),
        category: String(row.category || "MTA:SA"),
        price: Number(row.price || 0),
        description: String(row.description || ""),
        image: String(row.image || "/logo.png"),
        fileUrl: String(row.file_url || ""),
        createdAt: String(row.created_at || ""),
      }));
    }
  }

  return NextResponse.json({
    products,
    plans: db.plans || [],
    reviews: db.reviews || [],
    settings: db.settings,
  });
}
