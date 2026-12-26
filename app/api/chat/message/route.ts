
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendPushToUser } from "../../../../lib/push-notifications";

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

const TEN_MINUTES = 10 * 60 * 1000;

const MESSAGE_FIELDS =
  "id, project_id, sender_id, message, original_message, created_at, read_at, attachment_path, attachment_type, attachment_name, edited_at, reply_to_message_id, deleted_at";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isAllowedOrigin(origin: string) {
  return (
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin) ||
    origin === "capacitor://localhost"
  );
}

function addCorsHeaders(response: Response, request: Request) {
  const origin = request.headers.get("origin");

  if (origin && isAllowedOrigin(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set(
      "Access-Control-Allow-Methods",
      "POST, PATCH, DELETE, OPTIONS"
    );
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );

    const existingVary = response.headers.get("Vary");
    response.headers.set(
      "Vary",
      existingVary ? `${existingVary}, Origin` : "Origin"
    );
  }

  return response;
}

export async function OPTIONS(request: Request) {
  return addCorsHeaders(new Response(null, { status: 204 }), request);
}

type RouteHandler = (request: Request) => Promise<Response>;

async function withCors(
  request: Request,
  handler: RouteHandler
): Promise<Response> {
  const response = await handler(request);
  return addCorsHeaders(response, request);
}

async function authenticate(request: Request) {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      ),
    };
  }

  const token = authorization.slice(7);

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  if (error || !user) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Invalid or expired session." },
        { status: 401 }
      ),
    };
  }

  return { user, error: null };
}

async function verifyProjectAccess(
  projectId: string,
  userId: string
) {
  const { data: project, error: projectError } = await supabase
    .from("project_submissions")
    .select("id, user_id, project_name")
    .eq("id", projectId)
    .maybeSingle();

  if (projectError || !project) {
    return {
      project: null,
      isAdmin: false,
      error: NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      ),
    };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (adminError) {
    console.error("Admin verification error:", adminError);

    return {
      project: null,
      isAdmin: false,
      error: NextResponse.json(
        { error: "Could not verify your account permissions." },
        { status: 500 }
      ),
    };
  }

  const isAdmin = Boolean(admin);
  const isOwner = project.user_id === userId;

  if (!isAdmin && !isOwner) {
    return {
      project: null,
      isAdmin: false,
      error: NextResponse.json(
        { error: "You are not authorized to access this project." },
        { status: 403 }
      ),
    };
  }

  return {
    project,
    isAdmin,
    error: null,
  };
}

async function getEditableMessage(
  messageId: string,
  userId: string
) {
  const { data: message, error } = await supabase
    .from("project_messages")
    .select("*")
    .eq("id", messageId)
    .maybeSingle();

  if (error || !message) {
    return {
      message: null,
      error: NextResponse.json(
        { error: "Message not found." },
        { status: 404 }
      ),
    };
  }

  if (message.sender_id !== userId) {
    return {
      message: null,
      error: NextResponse.json(
        { error: "You can only modify your own messages." },
        { status: 403 }
      ),
    };
  }

  if (message.deleted_at) {
    return {
      message: null,
      error: NextResponse.json(
        { error: "This message has already been deleted." },
        { status: 409 }
      ),
    };
  }

  const createdAt = new Date(message.created_at).getTime();
  const elapsed = Date.now() - createdAt;

  if (
    !Number.isFinite(createdAt) ||
    elapsed < 0 ||
    elapsed > TEN_MINUTES
  ) {
    return {
      message: null,
      error: NextResponse.json(
        {
          error:
            "Messages can only be edited or deleted within 10 minutes.",
        },
        { status: 403 }
      ),
    };
  }

  return { message, error: null };
}

function getTimeWindow() {
  const now = new Date();

  return {
    now: now.toISOString(),
    cutoff: new Date(
      now.getTime() - TEN_MINUTES
    ).toISOString(),
  };
}

// SEND A MESSAGE OR REPLY
async function handlePOST(request: Request): Promise<Response> {
  try {
    const { user, error: authResponse } =
      await authenticate(request);

    if (authResponse) return authResponse;

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const projectId = String(body?.projectId || "").trim();
    const message = String(body?.message || "").trim();

    const replyToMessageId = body?.replyToMessageId
      ? String(body.replyToMessageId).trim()
      : null;

    if (!UUID_REGEX.test(projectId)) {
      return NextResponse.json(
        { error: "Invalid project ID." },
        { status: 400 }
      );
    }

    if (!message || message.length > 5000) {
      return NextResponse.json(
        {
          error:
            "Messages must contain between 1 and 5000 characters.",
        },
        { status: 400 }
      );
    }

    const {
      project,
      isAdmin,
      error: accessError,
    } = await verifyProjectAccess(projectId, user.id);

    if (accessError) return accessError;

    if (!project) {
      return NextResponse.json(
        { error: "Project not found." },
        { status: 404 }
      );
    }

    if (replyToMessageId) {
      if (!UUID_REGEX.test(replyToMessageId)) {
        return NextResponse.json(
          { error: "Invalid reply message ID." },
          { status: 400 }
        );
      }

      const { data: originalMessage, error: replyError } =
        await supabase
          .from("project_messages")
          .select("id, project_id")
          .eq("id", replyToMessageId)
          .eq("project_id", projectId)
          .maybeSingle();

      if (replyError || !originalMessage) {
        return NextResponse.json(
          {
            error:
              "The message you are replying to was not found.",
          },
          { status: 404 }
        );
      }
    }

    const { data: savedMessage, error: insertError } =
      await supabase
        .from("project_messages")
        .insert({
          project_id: projectId,
          sender_id: user.id,
          message,
          reply_to_message_id: replyToMessageId,
        })
        .select(MESSAGE_FIELDS)
        .single();

    if (insertError) {
      console.error("Chat message insert error:", insertError);

      return NextResponse.json(
        { error: "Your message could not be sent." },
        { status: 500 }
      );
    }

    const projectName = project.project_name || "Your project";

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
          console.error("Client message notification error:", notificationError);
        } else if (project.user_id) {
          try {
            await sendPushToUser({
              userId: project.user_id,
              title: "New message from Archi Pure",
              body: `${projectName}: ${message}`,
              link: `/dashboard?openChat=${projectId}`,
            });
          } catch (pushError) {
            console.error("Client chat push error:", pushError);
          }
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
              message: `${projectName}: ${message}`,
              type: "message",
              link: `/admin?openChat=${projectId}`,
            })
          );

          const { error: notificationError } = await supabase
            .from("notifications")
            .insert(notifications);

          if (notificationError) {
            console.error("Admin message notification error:", notificationError);
          } else {
            for (const administrator of administrators) {
              try {
                await sendPushToUser({
                  userId: administrator.user_id,
                  title: "New project message",
                  body: `${projectName}: ${message}`,
                  link: `/admin?openChat=${projectId}`,
                });
              } catch (pushError) {
                console.error("Admin chat push error:", pushError);
              }
            }
          }
        }
      }
    } catch (notificationError) {
      console.error(
        "Notification creation failed:",
        notificationError
      );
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

// EDIT YOUR OWN MESSAGE AND PRESERVE ITS FIRST VERSION
async function handlePATCH(request: Request): Promise<Response> {
  try {
    const { user, error: authResponse } =
      await authenticate(request);

    if (authResponse) return authResponse;

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const messageId = String(body?.messageId || "").trim();
    const newMessage = String(body?.message || "").trim();

    if (!UUID_REGEX.test(messageId)) {
      return NextResponse.json(
        { error: "Invalid message ID." },
        { status: 400 }
      );
    }

    if (!newMessage || newMessage.length > 5000) {
      return NextResponse.json(
        {
          error:
            "Messages must contain between 1 and 5000 characters.",
        },
        { status: 400 }
      );
    }

    const {
      message: existingMessage,
      error: messageError,
    } = await getEditableMessage(messageId, user.id);

    if (messageError) return messageError;

    if (!existingMessage) {
      return NextResponse.json(
        { error: "Message not found." },
        { status: 404 }
      );
    }

    const { error: accessError } = await verifyProjectAccess(
      existingMessage.project_id,
      user.id
    );

    if (accessError) return accessError;

    const { now, cutoff } = getTimeWindow();

    const { data: updatedMessage, error: updateError } =
      await supabase
        .from("project_messages")
        .update({
          message: newMessage,
          original_message:
            existingMessage.original_message ?? existingMessage.message,
          edited_at: now,
        })
        .eq("id", messageId)
        .eq("sender_id", user.id)
        .is("deleted_at", null)
        .gte("created_at", cutoff)
        .lte("created_at", now)
        .select(MESSAGE_FIELDS)
        .maybeSingle();

    if (updateError) {
      console.error("Message edit error:", updateError);

      return NextResponse.json(
        { error: "Your message could not be edited." },
        { status: 500 }
      );
    }

    if (!updatedMessage) {
      return NextResponse.json(
        {
          error:
            "The message can no longer be edited. The 10-minute editing window may have expired.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      message: updatedMessage,
    });
  } catch (error) {
    console.error("Message edit API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while editing your message." },
      { status: 500 }
    );
  }
}

// SOFT DELETE YOUR OWN MESSAGE
async function handleDELETE(request: Request): Promise<Response> {
  try {
    const { user, error: authResponse } =
      await authenticate(request);

    if (authResponse) return authResponse;

    if (!user) {
      return NextResponse.json(
        { error: "You must be logged in." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const messageId = String(body?.messageId || "").trim();

    if (!UUID_REGEX.test(messageId)) {
      return NextResponse.json(
        { error: "Invalid message ID." },
        { status: 400 }
      );
    }

    const {
      message: existingMessage,
      error: messageError,
    } = await getEditableMessage(messageId, user.id);

    if (messageError) return messageError;

    if (!existingMessage) {
      return NextResponse.json(
        { error: "Message not found." },
        { status: 404 }
      );
    }

    const { error: accessError } = await verifyProjectAccess(
      existingMessage.project_id,
      user.id
    );

    if (accessError) return accessError;

    const { now, cutoff } = getTimeWindow();
    const attachmentPath = existingMessage.attachment_path;

    const { data: deletedMessage, error: deleteError } =
      await supabase
        .from("project_messages")
        .update({
          message: "[deleted]",
          deleted_at: now,
          attachment_path: null,
          attachment_type: null,
          attachment_name: null,
        })
        .eq("id", messageId)
        .eq("sender_id", user.id)
        .is("deleted_at", null)
        .gte("created_at", cutoff)
        .lte("created_at", now)
        .select(MESSAGE_FIELDS)
        .maybeSingle();

    if (deleteError) {
      console.error("Message soft delete error:", deleteError);

      return NextResponse.json(
        { error: "Your message could not be deleted." },
        { status: 500 }
      );
    }

    if (!deletedMessage) {
      return NextResponse.json(
        {
          error:
            "The message can no longer be deleted. The 10-minute deletion window may have expired.",
        },
        { status: 403 }
      );
    }

    if (attachmentPath) {
      const { error: storageError } = await supabase.storage
        .from("chat-attachments")
        .remove([attachmentPath]);

      if (storageError) {
        console.error(
          "Deleted message attachment cleanup error:",
          storageError
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: deletedMessage,
    });
  } catch (error) {
    console.error("Message delete API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while deleting your message." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  return withCors(request, handlePOST);
}

export async function PATCH(request: Request): Promise<Response> {
  return withCors(request, handlePATCH);
}

export async function DELETE(request: Request): Promise<Response> {
  return withCors(request, handleDELETE);
}
