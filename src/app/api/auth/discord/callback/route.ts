import { NextRequest, NextResponse } from "next/server";
import { session } from "@/lib/session";
export async function GET(req:NextRequest) {
 const code=req.nextUrl.searchParams.get("code");
 if(!code) return NextResponse.redirect(new URL("/?login=cancelled",req.url));
 const id=process.env.DISCORD_CLIENT_ID!, secret=process.env.DISCORD_CLIENT_SECRET!, redirect=process.env.DISCORD_REDIRECT_URI!;
 const form=new URLSearchParams({client_id:id,client_secret:secret,grant_type:"authorization_code",code,redirect_uri:redirect});
 const tokenRes=await fetch("https://discord.com/api/oauth2/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:form});
 if(!tokenRes.ok) return NextResponse.redirect(new URL("/?login=failed",req.url));
 const token=await tokenRes.json();
 const userRes=await fetch("https://discord.com/api/users/@me",{headers:{Authorization:`Bearer ${token.access_token}`}});
 if(!userRes.ok) return NextResponse.redirect(new URL("/?login=failed",req.url));
 const u=await userRes.json();
 const s=await session(); s.user={id:u.id,username:u.username,avatar:u.avatar}; await s.save();
 return NextResponse.redirect(new URL("/",req.url));
}