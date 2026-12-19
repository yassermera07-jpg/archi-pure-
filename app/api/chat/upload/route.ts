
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
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const allowedTypes: Record<string, "image" | "video" | "audio"> = {
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "image/gif": "image",
  "video/mp4": "video",
  "video/webm": "video",
  "video/quicktime": "video",
  "audio/webm": "audio",
  "audio/mp4": "audio",
  "audio/mpeg": "audio",
  "audio/ogg": "audio",
  "audio/wav": "audio",
};

export async function POST(request: Request) {
  let uploadedPath: string | null = null;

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

    const formData = await request.formData();

    const projectId = String(formData.get("projectId") || "").trim();
    const file = formData.get("file");
    const message = String(formData.get("message") || "").trim();

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required." },
        { status: 400 }
      );
    }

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

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a file." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Files must be smaller than 50 MB." },
        { status: 400 }
      );
    }

    const attachmentType = allowedTypes[file.type];

    if (!attachmentType) {
      return NextResponse.json(
        { error: "This file type is not supported." },
        { status: 400 }
      );
    }

    if (message.length > 5000) {
      return NextResponse.json(
        { error: "Messages cannot exceed 5000 characters." },
        { status: 400 }
      );
    }

    // Get project information.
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

    // Check whether the sender is an administrator.
    const { data: admin } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    const isOwner = project.user_id === user.id;
    const isAdmin = Boolean(admin);

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: "You are not authorized to access this project." },
        { status: 403 }
      );
    }

    // Generate a safe storage path.
    const originalName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(-100);

    const extension = originalName.includes(".")
      ? originalName.split(".").pop()
      : "file";

    const fileName = `${crypto.randomUUID()}.${extension}`;

    uploadedPath = `${projectId}/${user.id}/${fileName}`;

    // Upload to the private bucket.
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(uploadedPath, Buffer.from(await file.arrayBuffer()), {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Chat attachment upload error:", uploadError);

      return NextResponse.json(
        { error: "Could not upload the attachment." },
        { status: 500 }
      );
    }

    // Keep the existing database message constraint satisfied.
    const fallbackMessage =
      attachmentType === "image"
        ? "[Photo]"
        : attachmentType === "video"
          ? "[Video]"
          : "[Voice message]";

    const { data: savedMessage, error: insertError } = await supabase
      .from("project_messages")
      .insert({
        project_id: projectId,
        sender_id: user.id,
        message: message || fallbackMessage,
        attachment_path: uploadedPath,
        attachment_type: attachmentType,
        attachment_name: originalName,
      })
      .select(
        "id, project_id, sender_id, message, created_at, read_at, attachment_path, attachment_type, attachment_name"
      )
      .single();

    if (insertError) {
      console.error("Chat message insert error:", insertError);

      await supabase.storage.from(BUCKET).remove([uploadedPath]);

      uploadedPath = null;

      return NextResponse.json(
        {
          error:
            "The attachment uploaded, but the message could not be saved.",
        },
        { status: 500 }
      );
    }

    // Create a notification for the other side of the conversation.
    const projectName = project.project_name || "Your project";
    const notificationText =
      savedMessage.message || "You received a new attachment.";

    try {
      if (isAdmin) {
        // Administrator sent a message: notify the project owner.
        const { error: notificationError } = await supabase
          .from("notifications")
          .insert({
            user_id: project.user_id,
            project_id: projectId,
            title: "New message from Archi Pure",
            message: `${projectName}: ${notificationText}`,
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
        // Client sent a message: notify all administrators.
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
            message: `${projectName}: ${notificationText}`,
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
      // Notification failure must not prevent the message from being sent.
      console.error("Notification creation failed:", notificationError);
    }

    return NextResponse.json({
      success: true,
      message: savedMessage,
    });
  } catch (error) {
    console.error("Chat upload API error:", error);

    if (uploadedPath) {
      await supabase.storage.from(BUCKET).remove([uploadedPath]);
    }

    return NextResponse.json(
      { error: "Something went wrong while sending the attachment." },
      { status: 500 }
    );
  }
}
