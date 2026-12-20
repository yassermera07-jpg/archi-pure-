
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

const BUCKET = "Project Files";
const MAX_FILE_SIZE = 20 * 1024 * 1024;

const allowedStatuses = [
  "new",
  "approved",
  "in_progress",
  "design_review",
  "revisions",
  "completed",
  "delivered",
];

const statusLabels: Record<string, string> = {
  new: "New request",
  approved: "Request approved",
  in_progress: "In progress",
  design_review: "Design review",
  revisions: "Revisions",
  completed: "Project completed",
  delivered: "Project delivered",
};

async function createNotification({
  userId,
  projectId,
  title,
  message,
  type,
  link,
}: {
  userId: string;
  projectId: string;
  title: string;
  message: string;
  type: string;
  link: string;
}) {
  const { error } = await supabase.from("notifications").insert({
    user_id: userId,
    project_id: projectId,
    title,
    message,
    type,
    link,
  });

  if (error) {
    console.error("Notification creation error:", error);
  }
}

async function createActivity({
  projectId,
  actorId,
  eventType,
  details,
}: {
  projectId: string;
  actorId: string;
  eventType: string;
  details: Record<string, unknown>;
}) {
  const { error } = await supabase.from("project_activity").insert({
    project_id: projectId,
    actor_id: actorId,
    event_type: eventType,
    details,
  });

  if (error) {
    console.error("Project activity creation error:", error);
  }
}

async function getAuthenticatedUser(request: Request) {
  const authorization = request.headers.get("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice(7);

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

// GET: LOAD ALL CLIENT PROJECTS
export async function GET(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user || !(await verifyAdmin(user.id))) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { data: projects, error } = await supabase
      .from("project_submissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: "Could not load projects" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      projects,
    });
  } catch (error) {
    console.error("Admin GET error:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

// PATCH: UPDATE PROJECT STATUS AND RECORD ACTIVITY
export async function PATCH(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user || !(await verifyAdmin(user.id))) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { projectId, status } = body;

    if (
      typeof projectId !== "string" ||
      typeof status !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid project ID or status" },
        { status: 400 }
      );
    }

    const { data: existingProject, error: existingError } =
      await supabase
        .from("project_submissions")
        .select("id, user_id, project_name, status")
        .eq("id", projectId)
        .maybeSingle();

    if (existingError || !existingProject) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    const previousStatus = existingProject.status;

    const { data, error } = await supabase
      .from("project_submissions")
      .update({ status })
      .eq("id", projectId)
      .select("id, status")
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json(
        { error: "Could not update project status" },
        { status: 500 }
      );
    }

    // RECORD STATUS CHANGE IN PROJECT TIMELINE
    if (previousStatus !== status) {
      await createActivity({
        projectId,
        actorId: user.id,
        eventType: "status_changed",
        details: {
          previousStatus: previousStatus || null,
          newStatus: status,
          label: statusLabels[status],
        },
      });

      if (existingProject.user_id) {
        const projectName =
          existingProject.project_name?.trim() || "Your project";

        await createNotification({
          userId: existingProject.user_id,
          projectId,
          title: "Project status updated",
          message: `${projectName}: ${statusLabels[status]}.`,
          type: "status",
          link: `/dashboard?openProject=${projectId}`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      project: data,
    });
  } catch (error) {
    console.error("Admin PATCH error:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

// POST: UPLOAD DELIVERABLES OR GENERATE SECURE FILE LINKS
export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const isAdmin = await verifyAdmin(user.id);
    const contentType = request.headers.get("content-type") || "";

    // ADMIN ONLY: UPLOAD DELIVERABLES
    if (contentType.includes("multipart/form-data")) {
      if (!isAdmin) {
        return NextResponse.json(
          { error: "Only administrators can upload deliverables" },
          { status: 403 }
        );
      }

      const formData = await request.formData();

      const projectId = formData.get("projectId");
      const file = formData.get("file");

      if (
        typeof projectId !== "string" ||
        !projectId ||
        !(file instanceof File)
      ) {
        return NextResponse.json(
          { error: "Project and file are required" },
          { status: 400 }
        );
      }

      if (file.size === 0 || file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "File must be between 1 byte and 20 MB" },
          { status: 400 }
        );
      }

      const { data: project, error: projectError } =
        await supabase
          .from("project_submissions")
          .select("id, user_id, project_name, deliverable_paths")
          .eq("id", projectId)
          .maybeSingle();

      if (projectError || !project) {
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 }
        );
      }

      const safeFileName = file.name
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(-150);

      const filePath =
        `${projectId}/deliverables/` +
        `${crypto.randomUUID()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, file, {
          contentType: file.type || "application/octet-stream",
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: "Could not upload deliverable" },
          { status: 500 }
        );
      }

      const existingPaths = Array.isArray(project.deliverable_paths)
        ? project.deliverable_paths
        : [];

      const updatedPaths = [...existingPaths, filePath];

      const { error: updateError } = await supabase
        .from("project_submissions")
        .update({ deliverable_paths: updatedPaths })
        .eq("id", projectId);

      if (updateError) {
        await supabase.storage
          .from(BUCKET)
          .remove([filePath]);

        return NextResponse.json(
          { error: "File uploaded but could not be saved to the project" },
          { status: 500 }
        );
      }

      // RECORD DELIVERABLE UPLOAD IN PROJECT TIMELINE
      await createActivity({
        projectId,
        actorId: user.id,
        eventType: "deliverable_uploaded",
        details: {
          fileName: file.name,
          filePath,
        },
      });

      if (project.user_id) {
        const projectName =
          project.project_name?.trim() || "Your project";

        await createNotification({
          userId: project.user_id,
          projectId,
          title: "New project file available",
          message: `A new file has been uploaded for ${projectName}.`,
          type: "deliverable",
          link: `/dashboard?openProject=${projectId}`,
        });
      }

      return NextResponse.json({
        success: true,
        message: "Deliverable uploaded successfully",
        filePath,
        deliverable_paths: updatedPaths,
      });
    }

    // GENERATE A TEMPORARY FILE LINK
    const body = await request.json();

    const { projectId, filePath, download } = body;

    if (
      typeof projectId !== "string" ||
      typeof filePath !== "string" ||
      (download !== undefined && typeof download !== "boolean")
    ) {
      return NextResponse.json(
        { error: "Invalid project or file" },
        { status: 400 }
      );
    }

    const { data: project, error: projectError } = await supabase
      .from("project_submissions")
      .select("user_id, file_paths, deliverable_paths")
      .eq("id", projectId)
      .maybeSingle();

    if (projectError || !project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    if (!isAdmin && project.user_id !== user.id) {
      return NextResponse.json(
        { error: "You do not have access to this project" },
        { status: 403 }
      );
    }

    const clientFiles = Array.isArray(project.file_paths)
      ? project.file_paths
      : [];

    const deliverableFiles = Array.isArray(project.deliverable_paths)
      ? project.deliverable_paths
      : [];

    if (
      !clientFiles.includes(filePath) &&
      !deliverableFiles.includes(filePath)
    ) {
      return NextResponse.json(
        { error: "File does not belong to this project" },
        { status: 403 }
      );
    }

    const fileName = filePath.split("/").pop() || "download";

    const { data, error } = await supabase.storage
      .from(BUCKET)
      .createSignedUrl(filePath, 300, {
        download: download ? fileName : false,
      });

    if (error || !data?.signedUrl) {
      return NextResponse.json(
        { error: "Could not generate file link" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      signedUrl: data.signedUrl,
    });
  } catch (error) {
    console.error("Admin POST error:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
