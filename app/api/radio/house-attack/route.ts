import { NextResponse } from "next/server";

export const runtime = "nodejs";

const UPSTREAM_URL = "https://virtualtronics.net/proxy/houseattack?mp=/stream";

export async function GET() {
  try {
    const upstreamRes = await fetch(UPSTREAM_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; GrokSightRadio/1.0)",
        Referer: "https://radio.garden/",
        Accept: "*/*",
      },
      cache: "no-store",
    });

    if (!upstreamRes.ok || !upstreamRes.body) {
      return new NextResponse("House Attack Radio stream is currently unavailable", {
        status: 502,
        headers: { "Content-Type": "text/plain" },
      });
    }

    const contentType = upstreamRes.headers.get("content-type") || "audio/mpeg";

    return new NextResponse(upstreamRes.body, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
        "Accept-Ranges": "bytes",
      },
    });
  } catch {
    return new NextResponse("Radio proxy error", {
      status: 500,
      headers: { "Content-Type": "text/plain" },
    });
  }
}