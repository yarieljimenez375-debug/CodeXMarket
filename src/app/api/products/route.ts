import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, isAdminSession } from "@/lib/session";
import { readDb, writeDb } from "@/lib/store";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && Array.isArray(data)) {
      return NextResponse.json({ products: data });
    }
  }
  const db = readDb();
  return NextResponse.json({ products: db.products || [] });
}

export async function POST(req: NextRequest) {
  const user = getSessionUser();
  if (!isAdminSession(user)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const title = String(body.title || "").trim();
  const category = String(body.category || "MTA:SA").trim();
  const price = Number(body.price ?? 0);
  const description = String(body.description || "").trim();
  const image = String(body.image || "/logo.png").trim();
  const fileUrl = String(body.fileUrl || "").trim();

  if (!title) {
    return NextResponse.json({ error: "El título es obligatorio" }, { status: 400 });
  }

  const product = {
    id: `prod_${Date.now()}`,
    title,
    category,
    price: Number.isFinite(price) ? price : 0,
    description,
    image: image || "/logo.png",
    fileUrl,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseAdmin();
  if (supabase) {
    await supabase.from("products").insert({
      id: product.id,
      title: product.title,
      category: product.category,
      price: product.price,
      description: product.description,
      image: product.image,
      file_url: product.fileUrl,
    });
  }

  const db = readDb();
  db.products = [product, ...(db.products || [])];
  writeDb(db);

  return NextResponse.json({ product }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = getSessionUser();
  if (!isAdminSession(user)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    await supabase.from("products").delete().eq("id", id);
  }

  const db = readDb();
  db.products = (db.products || []).filter((p) => p.id !== id);
  writeDb(db);

  return NextResponse.json({ ok: true, products: db.products });
}
