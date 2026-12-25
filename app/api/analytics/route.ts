import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

const ALLOWED_ORIGINS = new Set([
  "https://archi-pure.vercel.app",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function getDevice(userAgent: string) {
  if (/ipad|tablet/i.test(userAgent)) return "tablet";
  if (/mobile|android|iphone|ipod/i.test(userAgent)) return "mobile";
  return "desktop";
}

function getBrowser(userAgent: string) {
  if (/edg\//i.test(userAgent)) return "Edge";
  if (/opr\//i.test(userAgent)) return "Opera";
  if (/firefox\//i.test(userAgent)) return "Firefox";
  if (/chrome\//i.test(userAgent) && !/edg\//i.test(userAgent)) return "Chrome";
  if (/safari\//i.test(userAgent) && !/chrome\//i.test(userAgent)) return "Safari";
  return "Other";
}

function getTrafficSource(referer: string | null) {
  if (!referer) return "direct";

  try {
    const host = new URL(referer).hostname.toLowerCase();

    if (host.includes("instagram")) return "instagram";
    if (host.includes("tiktok")) return "tiktok";
    if (host.includes("facebook") || host.includes("fb.com")) return "facebook";
    if (host.includes("google")) return "google";
    if (host.includes("bing")) return "bing";
    if (host.includes("youtube")) return "youtube";
    if (host.includes("archi-pure")) return "direct";

    return host.replace(/^www\./, "");
  } catch {
    return "direct";
  }
}

export async function POST(request: Request) {
  try {
    const origin = request.headers.get("origin");

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return NextResponse.json(
        { success: false },
        { status: 403 }
      );
    }

    const body = await request.json();
    const visitorId = body?.visitorId;

    if (
      typeof visitorId !== "string" ||
      !/^[a-zA-Z0-9-]{16,80}$/.test(visitorId)
    ) {
      return NextResponse.json(
        { success: false },
        { status: 400 }
      );
    }

    const userAgent = request.headers.get("user-agent") ?? "";

    const country = request.headers.get("x-vercel-ip-country");
    const city = request.headers.get("x-vercel-ip-city");
    const region = request.headers.get("x-vercel-ip-country-region");

    const { error } = await supabase
      .from("analytics_events")
      .insert({
        event_type: "website_visit",
        visitor_id: visitorId,
        country,
        city: city ? decodeURIComponent(city) : null,
        region,
        traffic_source: getTrafficSource(request.headers.get("referer")),
        device_type: getDevice(userAgent),
        browser: getBrowser(userAgent),
      });

    if (error) {
      console.error("Analytics event error:", error);
      return NextResponse.json(
        { success: false },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Analytics request error:", error);
    return NextResponse.json(
      { success: false },
      { status: 400 }
    );
  }
}
