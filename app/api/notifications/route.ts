
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const ALLOWED_ORIGINS = new Set([
  "https://archi-pure.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
]);

function addCorsHeaders(response: NextResponse, request: Request) {
  const origin = request.headers.get("origin");

  response.headers.set("Vary", "Origin");

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Methods", "GET, PATCH, OPTIONS");
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Authorization, Content-Type, apikey, x-client-info"
    );
    response.headers.set("Access-Control-Max-Age", "86400");
  }

  return response;
}

function corsJson(request: Request, body: unknown, init?: ResponseInit) {
  return addCorsHeaders(NextResponse.json(body, init), request);
}


async function authenticate(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.slice(7);

  const authClient = createClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );

  const {
    data: { user },
    error,
  } = await authClient.auth.getUser(token);

  if (error || !user) {
    return null;
  }

  return user;
}

function getAdminClient() {
  return createClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}

export async function OPTIONS(request: Request) {
  return addCorsHeaders(new NextResponse(null, { status: 204 }), request);
}

// GET: LOAD ONLY THE AUTHENTICATED USER'S NOTIFICATIONS
export async function GET(request: Request) {
  try {
    const user = await authenticate(request);

    if (!user) {
      return corsJson(request, 
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const adminClient = getAdminClient();

    const { data, error } = await adminClient
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Notifications GET error:", error);

      return corsJson(request, 
        { error: "Could not load notifications" },
        { status: 500 }
      );
    }

    return corsJson(request, {
      notifications: data || [],
    });
  } catch (error) {
    console.error("Notifications GET error:", error);

    return corsJson(request, 
      { error: "Server error" },
      { status: 500 }
    );
  }
}

// PATCH: MARK ONE NOTIFICATION AS READ
export async function PATCH(request: Request) {
  try {
    const user = await authenticate(request);

    if (!user) {
      return corsJson(request, 
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    let body: { notificationId?: unknown };

    try {
      body = await request.json();
    } catch {
      return corsJson(request, 
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    const notificationId = body?.notificationId;

    if (
      typeof notificationId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        notificationId
      )
    ) {
      return corsJson(request, 
        { error: "Invalid notification ID" },
        { status: 400 }
      );
    }

    const adminClient = getAdminClient();

    const { data, error } = await adminClient
      .from("notifications")
      .update({
        read_at: new Date().toISOString(),
      })
      .eq("id", notificationId)
      .eq("user_id", user.id)
      .select("id, read_at")
      .maybeSingle();

    if (error) {
      console.error("Notifications PATCH error:", error);

      return corsJson(request, 
        { error: "Could not update notification" },
        { status: 500 }
      );
    }

    if (!data) {
      return corsJson(request, 
        { error: "Notification not found" },
        { status: 404 }
      );
    }

    return corsJson(request, {
      success: true,
      notification: data,
    });
  } catch (error) {
    console.error("Notifications PATCH error:", error);

    return corsJson(request, 
      { error: "Server error" },
      { status: 500 }
    );
  }
}
