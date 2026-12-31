import { NextResponse } from "next/server";
export async function GET() {
 const id=process.env.DISCORD_CLIENT_ID, redirect=process.env.DISCORD_REDIRECT_URI;
 if(!id || !redirect) return NextResponse.json({error:"Faltan DISCORD_CLIENT_ID o DISCORD_REDIRECT_URI"}, {status:500});
 const url=new URL("https://discord.com/oauth2/authorize");
 url.searchParams.set("client_id",id); url.searchParams.set("redirect_uri",redirect);
 url.searchParams.set("response_type","code"); url.searchParams.set("scope","identify");
 return NextResponse.redirect(url);
}