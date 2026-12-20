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

async function getAuthenticatedUser(authorization: string | null) {
  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7).trim();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return null;
  }

  return user;
}

async function verifyAdmin(userId: string) {
  const { data, error } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  return !error && !!data;
}

export async function GET(request: Request) {
  // Keep request-specific access outside try/catch
  // so Next.js can handle its prerendering interruption.
  const authorization = request.headers.get("Authorization");
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");

  try {
    const user = await getAuthenticatedUser(authorization);

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!projectId || !uuidPattern.test(projectId)) {
      return NextResponse.json(
        { error: "A valid project ID is required." },
        { status: 400 }
      );
    }

    const isAdmin = await verifyAdmin(user.id);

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

    if (!isAdmin && project.user_id !== user.id) {
      return NextResponse.json(
        { error: "You do not have access to this project." },
        { status: 403 }
      );
    }

    const { data: activities, error: activityError } = await supabase
      .from("project_activity")
      .select(
        "id, project_id, actor_id, event_type, details, created_at"
      )
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    if (activityError) {
      console.error("Project activity loading error:", activityError);

      return NextResponse.json(
        { error: "Could not load project activity." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      activities: activities || [],
    });
  } catch (error) {
    console.error("Project activity API error:", error);

    return NextResponse.json(
      { error: "Server error." },
      { status: 500 }
    );
  }
}