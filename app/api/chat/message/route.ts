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
    const message = String(body.message || "").trim();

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

    if (!message || message.length > 5000) {
      return NextResponse.json(
        { error: "Messages must contain between 1 and 5000 characters." },
        { status: 400 }
      );
    }

    const { data: project, error: projectError } = await supabase
      .from("project_submissions")
      .select("id, user_id, project_name")
      .eq("id", projectId)
      .maybeSingle();

    if (projectError || !project) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) {
      console.error("Admin verification error:", adminError);
      return NextResponse.json(
        { error: "Could not verify your account permissions." },
        { status: 500 }
      );
    }

    const isAdmin = Boolean(admin);
    const isOwner = project.user_id === user.id;

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "You are not authorized to access this project." },
        { status: 403 }
      );
    }

    const { data: savedMessage, error: insertError } = await supabase
      .from("project_messages")
      .insert({
        project_id: projectId,
        sender_id: user.id,
        message,
      })
      .select(
        "id, project_id, sender_id, message, created_at, read_at, attachment_path, attachment_type, attachment_name"
      )
      .single();

    if (insertError) {
      console.error("Chat message insert error:", insertError);
      return NextResponse.json(
        { error: "Your message could not be sent." },
        { status: 500 }
      );
    }

    const projectName = project.project_name || "Your project";

    // Notify the other side. A notification failure must not undo the message.
    try {
      if (isAdmin) {
        const { error: notificationError } = await supabase
          .from("notifications")
          .insert({
            user_id: project.user_id,
            project_id: projectId,
            title: "New message from Archi Pure",
            message: `${projectName}: ${message}`,
            type: "message",
            link: `/dashboard?openChat=${projectId}`,
          });

        if (notificationError) {
          console.error(
            "Client message notification error:",
            notificationError
          );
        }
      } else {
        const { data: administrators, error: administratorsError } =
          await supabase
            .from("admin_users")
            .select("user_id");

        if (administratorsError) {
          console.error(
            "Could not retrieve administrators for notification:",
            administratorsError
          );
        } else if (administrators?.length) {
          const notifications = administrators.map((administrator) => ({
            user_id: administrator.user_id,
            project_id: projectId,
            title: "New project message",
            message: `${projectName}: ${message}`,
            type: "message",
            link: `/admin?openChat=${projectId}`,
          }));

          const { error: notificationError } = await supabase
            .from("notifications")
            .insert(notifications);

          if (notificationError) {
            console.error(
              "Admin message notification error:",
              notificationError
            );
          }
        }
      }
    } catch (notificationError) {
      console.error("Notification creation failed:", notificationError);
    }

    return NextResponse.json({
      success: true,
      message: savedMessage,
    });
  } catch (error) {
    console.error("Chat message API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while sending your message." },
      { status: 500 }
    );
  }
}
