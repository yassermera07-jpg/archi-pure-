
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

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://archi-pure.vercel.app",
];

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
  let uploadedPath: string | null = null;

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

    const formData = await request.formData();

    const projectId = String(formData.get("projectId") || "").trim();
    const file = formData.get("file");
    const message = String(formData.get("message") || "").trim();

    const replyToMessageId = formData.get("replyToMessageId")
      ? String(formData.get("replyToMessageId")).trim()
      : null;

    if (!UUID_REGEX.test(projectId)) {
      return jsonResponse(
        request,
        { error: "Invalid project ID." },
        400
      );
    }

    if (replyToMessageId && !UUID_REGEX.test(replyToMessageId)) {
      return jsonResponse(
        request,
        { error: "Invalid reply message ID." },
        400
      );
    }

    if (!(file instanceof File)) {
      return jsonResponse(
        request,
        { error: "Please select a file." },
        400
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return jsonResponse(
        request,
        { error: "Files must be smaller than 50 MB." },
        400
      );
    }

    const attachmentType = allowedTypes[file.type];

    if (!attachmentType) {
      return jsonResponse(
        request,
        { error: "This file type is not supported." },
        400
      );
    }

    if (message.length > 5000) {
      return jsonResponse(
        request,
        { error: "Messages cannot exceed 5000 characters." },
        400
      );
    }

    const { data: project, error: projectError } = await supabase
      .from("project_submissions")
      .select("id, user_id, project_name")
      .eq("id", projectId)
      .maybeSingle();

    if (projectError || !project) {
      return jsonResponse(
        request,
        { error: "Project not found." },
        404
      );
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError) {
      console.error("Admin verification error:", adminError);

      return jsonResponse(
        request,
        { error: "Could not verify your account permissions." },
        500
      );
    }

    const isOwner = project.user_id === user.id;
    const isAdmin = Boolean(admin);

    if (!isOwner && !isAdmin) {
      return jsonResponse(
        request,
        { error: "You are not authorized to access this project." },
        403
      );
    }

    if (replyToMessageId) {
      const { data: originalMessage, error: replyError } =
        await supabase
          .from("project_messages")
          .select("id")
          .eq("id", replyToMessageId)
          .eq("project_id", projectId)
          .maybeSingle();

      if (replyError || !originalMessage) {
        return jsonResponse(
          request,
          {
            error: "The message you are replying to was not found.",
          },
          404
        );
      }
    }

    const originalName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(-100);

    const extension = originalName.includes(".")
      ? originalName.split(".").pop()
      : "file";

    const fileName = `${crypto.randomUUID()}.${extension}`;

    uploadedPath = `${projectId}/${user.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(uploadedPath, Buffer.from(await file.arrayBuffer()), {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Chat attachment upload error:", uploadError);

      return jsonResponse(
        request,
        { error: "Could not upload the attachment." },
        500
      );
    }

    const fallbackMessage =
      attachmentType === "image"
        ? "[Photo]"
        : attachmentType === "video"
          ? "[Video]"
          : "[Voice message]";

    const { data: savedMessage, error: insertError } =
      await supabase
        .from("project_messages")
        .insert({
          project_id: projectId,
          sender_id: user.id,
          message: message || fallbackMessage,
          attachment_path: uploadedPath,
          attachment_type: attachmentType,
          attachment_name: originalName,
          reply_to_message_id: replyToMessageId,
        })
        .select(
          "id, project_id, sender_id, message, created_at, read_at, attachment_path, attachment_type, attachment_name, edited_at, reply_to_message_id"
        )
        .single();

    if (insertError) {
      console.error("Chat message insert error:", insertError);

      await supabase.storage.from(BUCKET).remove([uploadedPath]);
      uploadedPath = null;

      return jsonResponse(
        request,
        {
          error:
            "The attachment uploaded, but the message could not be saved.",
        },
        500
      );
    }

    const projectName = project.project_name || "Your project";
    const notificationText =
      savedMessage.message || "You received a new attachment.";

    try {
      if (isAdmin) {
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
        const {
          data: administrators,
          error: administratorsError,
        } = await supabase
          .from("admin_users")
          .select("user_id");

        if (administratorsError) {
          console.error(
            "Could not retrieve administrators for notification:",
            administratorsError
          );
        } else if (administrators?.length) {
          const notifications = administrators.map(
            (administrator) => ({
              user_id: administrator.user_id,
              project_id: projectId,
              title: "New project message",
              message: `${projectName}: ${notificationText}`,
              type: "message",
              link: `/admin?openChat=${projectId}`,
            })
          );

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
      console.error(
        "Notification creation failed:",
        notificationError
      );
    }

    uploadedPath = null;

    return jsonResponse(request, {
      success: true,
      message: savedMessage,
    });
  } catch (error) {
    console.error("Chat upload API error:", error);

    if (uploadedPath) {
      await supabase.storage.from(BUCKET).remove([uploadedPath]);
    }

    return jsonResponse(
      request,
      { error: "Something went wrong while sending the attachment." },
      500
    );
  }
}
