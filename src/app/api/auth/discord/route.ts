import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    return NextResponse.redirect(new URL("/?authError=discord_not_configured", req.url));
  }

  const redirectUri =
    process.env.DISCORD_REDIRECT_URI ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://codexmarket.vercel.app";

  const params = new URLSearchParams({
    client_id: clientId,
    response_type: "code",
    scope: "identify",
    redirect_uri: redirectUri,
  });

  return NextResponse.redirect(`https://discord.com/oauth2/authorize?${params.toString()}`);
}
