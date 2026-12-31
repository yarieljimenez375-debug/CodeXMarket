import { NextResponse } from "next/server";
import { session } from "@/lib/session";
export async function GET(req:Request) { const s=await session(); s.destroy(); return NextResponse.redirect(new URL("/",req.url)); }