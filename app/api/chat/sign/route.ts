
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

const BUCKET = "chat-attachments";

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://archi-pure.vercel.app",
];

function getCorsHeaders(request: Request) {
  const origin = request.headers.get("origin") || "";
  const headers = new Headers();

  headers.set("Vary", "Origin");
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set(
    "Access-Control-Allow-Headers",
    "Authorization, Content-Type"
  );
  headers.set("Access-Control-Max-Age", "86400");

  if (ALLOWED_ORIGINS.includes(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return headers;
}

function jsonResponse(
  request: Request,
  body: unknown,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: getCorsHeaders(request),
  });
}

export async function OPTIONS(request: Request) {
  const origin = request.headers.get("origin") || "";

  if (!ALLOWED_ORIGINS.includes(origin)) {
    return new NextResponse(null, { status: 403 });
  }

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return jsonResponse(
        request,
        { error: "You must be logged in." },
        401
      );
    }

    const token = authorization.slice(7);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return jsonResponse(
        request,
        { error: "Invalid or expired session." },
        401
      );
    }

    const body = await request.json();

    const projectId = String(body.projectId || "").trim();
    const paths = body.paths;

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        projectId
      )
    ) {
      return jsonResponse(
        request,
        { error: "Invalid project ID." },
        400
      );
    }

    if (
      !Array.isArray(paths) ||
      paths.length > 100 ||
      !paths.every(
        (path) =>
          typeof path === "string" &&
          path.startsWith(`${projectId}/`)
      )
    ) {
      return jsonResponse(
        request,
        { error: "Invalid attachment paths." },
        400
      );
    }

    if (paths.length === 0) {
      return jsonResponse(request, { signedUrls: {} });
    }

    const { data: project, error: projectError } = await supabase
      .from("project_submissions")
      .select("id, user_id")
      .eq("id", projectId)
      .maybeSingle();

    if (projectError || !project) {
      return jsonResponse(
        request,
        { error: "Project not found." },
        404
      );
    }

    const { data: admin } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (project.user_id !== user.id && !admin) {
      return jsonResponse(
        request,
        { error: "You are not authorized to access this project." },
        403
      );
    }

    const uniquePaths = [...new Set(paths)];

    const { data: messages, error: messagesError } = await supabase
      .from("project_messages")
      .select("attachment_path")
      .eq("project_id", projectId)
      .in("attachment_path", uniquePaths);

    if (messagesError) {
      return jsonResponse(
        request,
        { error: "Could not verify attachments." },
        500
      );
    }

    const validPaths = new Set(
      (messages || [])
        .map((item) => item.attachment_path)
        .filter(Boolean)
    );

    const signedUrls: Record<string, string> = {};

    await Promise.all(
      uniquePaths.map(async (path) => {
        if (!validPaths.has(path)) return;

        const { data, error } = await supabase.storage
          .from(BUCKET)
          .createSignedUrl(path, 3600);

        if (!error && data?.signedUrl) {
          signedUrls[path] = data.signedUrl;
        }
      })
    );

    return jsonResponse(request, { signedUrls });
  } catch (error) {
    console.error("Chat signing API error:", error);

    return jsonResponse(
      request,
      { error: "Could not load chat attachments." },
      500
    );
  }
}
