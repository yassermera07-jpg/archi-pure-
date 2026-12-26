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

function respond(request: Request, body: unknown, status = 200) {
  const response = status === 204 ? new NextResponse(null, { status }) : NextResponse.json(body, { status });
  const origin = request.headers.get("origin");

  response.headers.set("Vary", "Origin");

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Access-Control-Allow-Methods", "POST, DELETE, OPTIONS");
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Authorization, Content-Type, apikey, x-client-info"
    );
    response.headers.set("Access-Control-Max-Age", "86400");
  }

  return response;
}

async function authenticate(request: Request) {
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) return null;

  const authClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const { data: { user }, error } =
    await authClient.auth.getUser(authHeader.slice(7));

  if (error || !user) return null;

  return user;
}

function getAdminClient() {
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function OPTIONS(request: Request) {
  return respond(request, null, 204);
}

export async function POST(request: Request) {
  try {
    const user = await authenticate(request);

    if (!user) {
      return respond(request, { error: "Unauthorized" }, 401);
    }

    const body = await request.json().catch(() => null);
    const token = body?.token;

    if (
      typeof token !== "string" ||
      token.length < 20 ||
      token.length > 4096
    ) {
      return respond(request, { error: "Invalid device token" }, 400);
    }

    const adminClient = getAdminClient();

    const { error } = await adminClient
      .from("device_push_tokens")
      .upsert(
        {
          user_id: user.id,
          token,
          platform: "android",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "token" }
      );

    if (error) {
      console.error("Push token registration error:", error);
      return respond(request, { error: "Could not register device" }, 500);
    }

    return respond(request, { success: true });
  } catch (error) {
    console.error("Push registration error:", error);
    return respond(request, { error: "Server error" }, 500);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await authenticate(request);

    if (!user) {
      return respond(request, { error: "Unauthorized" }, 401);
    }

    const body = await request.json().catch(() => null);
    const token = body?.token;

    if (
      typeof token !== "string" ||
      token.length < 20 ||
      token.length > 4096
    ) {
      return respond(request, { error: "Invalid device token" }, 400);
    }

    const adminClient = getAdminClient();

    const { error } = await adminClient
      .from("device_push_tokens")
      .delete()
      .eq("user_id", user.id)
      .eq("token", token);

    if (error) {
      console.error("Push token removal error:", error);
      return respond(request, { error: "Could not remove device" }, 500);
    }

    return respond(request, { success: true });
  } catch (error) {
    console.error("Push token removal error:", error);
    return respond(request, { error: "Server error" }, 500);
  }
}
