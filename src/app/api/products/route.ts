import { NextRequest, NextResponse } from "next/server";
import { isOwner } from "@/lib/session";
import { put } from "@vercel/blob";
import { db } from "@/lib/supabase";
export const runtime="nodejs";
export async function POST(req:NextRequest) {
 if(!(await isOwner())) return NextResponse.json({error:"No autorizado"},{status:403});
 const f=await req.formData(); const name=String(f.get("name")||"").trim();
 const file=f.get("file"), image=f.get("image");
 if(!name || !(file instanceof File) || file.size===0) return NextResponse.json({error:"Nombre y archivo son obligatorios"},{status:400});
 if(file.size>100*1024*1024) return NextResponse.json({error:"Máximo 100 MB por archivo"},{status:400});
 const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
 const uploaded=await put(`products/${Date.now()}-${safe}`,file,{access:"public"});
 let image_url=null;
 if(image instanceof File && image.size>0) {
  if(image.size>8*1024*1024) return NextResponse.json({error:"Imagen máxima 8 MB"},{status:400});
  const im=await put(`product-images/${Date.now()}-${image.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`,image,{access:"public"}); image_url=im.url;
 }
 const download=String(f.get("download_url")||"").trim() || uploaded.url;
 const {error}=await db.from("products").insert({name,category:String(f.get("category")||"FiveM"),description:String(f.get("description")||""),price:Number(f.get("price")||0),download_url:download,file_url:uploaded.url,image_url,published:f.get("published")==="on"});
 if(error) return NextResponse.json({error:error.message},{status:500});
 return NextResponse.redirect(new URL("/admin?uploaded=1",req.url),303);
}