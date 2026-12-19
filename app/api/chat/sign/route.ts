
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

export async function POST(request: Request) {
  try {
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const token = authorization.slice(7);

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Invalid or expired session." },
        { status: 401 }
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
      return NextResponse.json(
        { error: "Invalid project ID." },
        { status: 400 }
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
      return NextResponse.json(
        { error: "Invalid attachment paths." },
        { status: 400 }
      );
    }

    if (paths.length === 0) {
      return NextResponse.json({ signedUrls: {} });
    }

    // Verify project access.
    const { data: project, error: projectError } = await supabase
      .from("project_submissions")
      .select("id, user_id")
      .eq("id", projectId)
      .maybeSingle();

    if (projectError || !project) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    const { data: admin } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (project.user_id !== user.id && !admin) {
      return NextResponse.json(
        { error: "You are not authorized to access this project." },
        { status: 403 }
      );
    }

    // Only sign files actually attached to messages in this project.
    const uniquePaths = [...new Set(paths)];

    const { data: messages, error: messagesError } = await supabase
      .from("project_messages")
      .select("attachment_path")
      .eq("project_id", projectId)
      .in("attachment_path", uniquePaths);

    if (messagesError) {
      return NextResponse.json(
        { error: "Could not verify attachments." },
        { status: 500 }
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

    return NextResponse.json({ signedUrls });
  } catch (error) {
    console.error("Chat signing API error:", error);

    return NextResponse.json(
      { error: "Could not load chat attachments." },
      { status: 500 }
    );
  }
}
