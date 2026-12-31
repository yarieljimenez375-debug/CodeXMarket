import { NextRequest,NextResponse } from "next/server";
import { isOwner } from "@/lib/session";
import { db } from "@/lib/supabase";
export async function POST(req:NextRequest) {
 if(!(await isOwner())) return NextResponse.json({error:"No autorizado"},{status:403});
 const f=await req.formData(); const id=String(f.get("id")||"");
 await db.from("products").delete().eq("id",id);
 return NextResponse.redirect(new URL("/admin",req.url),303);
}