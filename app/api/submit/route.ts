
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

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

const MAX_FILES = 10;
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_TOTAL_SIZE = 100 * 1024 * 1024;

const MAX_LENGTHS = {
  name: 120,
  email: 254,
  phone: 40,
  projectName: 120,
  projectType: 80,
  location: 200,
  budget: 100,
  description: 10000,
};

const ALLOWED_SERVICES = [
  "3d_modelling",
  "interior_rendering",
  "exterior_rendering",
  "animation",
] as const;

type Service = (typeof ALLOWED_SERVICES)[number];

const SERVICE_LABELS: Record<Service, string> = {
  "3d_modelling": "3D Modelling",
  interior_rendering: "Interior Rendering",
  exterior_rendering: "Exterior Rendering",
  animation: "Architectural Animation",
};

const ALLOWED_EXTENSIONS: Record<string, string[]> = {
  plans: ["pdf", "dwg", "dxf"],
  images: ["jpg", "jpeg", "png", "webp"],
};

function getText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function getExtension(path: string): string {
  return path.split("/").pop()?.split(".").pop()?.toLowerCase() || "";
}

async function createSubmissionActivity({
  projectId,
  userId,
  projectName,
}: {
  projectId: string;
  userId: string;
  projectName: string;
}) {
  const { error } = await supabase.from("project_activity").insert({
    project_id: projectId,
    actor_id: userId,
    event_type: "project_submitted",
    details: {
      projectName,
      label: "Project submitted",
    },
  });

  if (error) {
    console.error("Initial project activity error:", error);
  }
}

export async function POST(request: Request) {
  let submissionSaved = false;
  let uploadedPaths: string[] = [];

  try {
    const authorization = request.headers.get("Authorization");

    if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
      return NextResponse.json(
        { error: "You must be logged in to submit a project." },
        { status: 401 }
      );
    }

    const token = authorization.replace(/^Bearer\s+/i, "").trim();

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return NextResponse.json(
        {
          error:
            "Your login session is invalid or expired. Please log in again.",
        },
        { status: 401 }
      );
    }

    const userId = authData.user.id;
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid submission data." },
        { status: 400 }
      );
    }

    const name = getText(body.name);
    const email = getText(body.email).toLowerCase();
    const phone = getText(body.phone);
    const projectName = getText(body.projectName);

    const projectDetails = {
      projectType: getText(body.projectType),
      location: getText(body.location),
      budget: getText(body.budget),
      description: getText(body.description),
    };

    // Validate required services.
    if (
      !Array.isArray(body.services) ||
      body.services.length === 0
    ) {
      return NextResponse.json(
        { error: "Please select at least one service." },
        { status: 400 }
      );
    }

    if (
      body.services.some(
        (service: unknown) =>
          typeof service !== "string" ||
          !ALLOWED_SERVICES.includes(service as Service)
      )
    ) {
      return NextResponse.json(
        { error: "One or more selected services are invalid." },
        { status: 400 }
      );
    }

    if (new Set(body.services).size !== body.services.length) {
      return NextResponse.json(
        { error: "Duplicate services are not allowed." },
        { status: 400 }
      );
    }

    const services = body.services as Service[];

    // Save services inside the existing project_details JSON field.
    const completeProjectDetails = {
      ...projectDetails,
      services,
    };

    if (!name || !email || !phone || !projectName) {
      return NextResponse.json(
        {
          error:
            "Name, email, phone, and project name are required.",
        },
        { status: 400 }
      );
    }

    if (!projectDetails.projectType || !projectDetails.description) {
      return NextResponse.json(
        { error: "Project type and description are required." },
        { status: 400 }
      );
    }

    const fields = [
      [name, MAX_LENGTHS.name, "Name"],
      [email, MAX_LENGTHS.email, "Email"],
      [phone, MAX_LENGTHS.phone, "Phone"],
      [projectName, MAX_LENGTHS.projectName, "Project name"],
      [
        projectDetails.projectType,
        MAX_LENGTHS.projectType,
        "Project type",
      ],
      [projectDetails.location, MAX_LENGTHS.location, "Location"],
      [projectDetails.budget, MAX_LENGTHS.budget, "Budget"],
      [
        projectDetails.description,
        MAX_LENGTHS.description,
        "Description",
      ],
    ] as const;

    for (const [value, maxLength, label] of fields) {
      if (value.length > maxLength) {
        return NextResponse.json(
          {
            error: `${label} must be ${maxLength} characters or fewer.`,
          },
          { status: 400 }
        );
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(body.files) ||
      body.files.length > MAX_FILES
    ) {
      return NextResponse.json(
        {
          error: `You can upload a maximum of ${MAX_FILES} files.`,
        },
        { status: 400 }
      );
    }

    const files: {
      path: string;
      category: "plans" | "images";
      size: number;
    }[] = body.files;

    let totalSize = 0;
    const paths = new Set<string>();

    for (const file of files) {
      if (
        !file ||
        typeof file.path !== "string" ||
        !["plans", "images"].includes(file.category) ||
        !Number.isSafeInteger(file.size) ||
        file.size <= 0 ||
        file.size > MAX_FILE_SIZE
      ) {
        return NextResponse.json(
          { error: "Invalid file information." },
          { status: 400 }
        );
      }

      const extension = getExtension(file.path);

      if (!ALLOWED_EXTENSIONS[file.category].includes(extension)) {
        return NextResponse.json(
          { error: "File type not allowed." },
          { status: 400 }
        );
      }

      if (
        !file.path.startsWith(`${userId}/`) ||
        file.path.length > 500 ||
        paths.has(file.path)
      ) {
        return NextResponse.json(
          { error: "Invalid or duplicate file path." },
          { status: 400 }
        );
      }

      paths.add(file.path);
      totalSize += file.size;
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      return NextResponse.json(
        {
          error: "The total upload size cannot exceed 100 MB.",
        },
        { status: 400 }
      );
    }

    uploadedPaths = files.map((file) => file.path);

    // Verify every uploaded object exists.
    for (const file of files) {
      const { data: objects, error: listError } =
        await supabase.storage
          .from("Project Files")
          .list(
            file.path.substring(0, file.path.lastIndexOf("/")),
            {
              search: file.path.split("/").pop(),
            }
          );

      if (listError) {
        throw listError;
      }

      const object = objects?.find(
        (item) => item.name === file.path.split("/").pop()
      );

      if (!object) {
        return NextResponse.json(
          {
            error:
              "One or more uploaded files could not be found.",
          },
          { status: 400 }
        );
      }

      if (
        object.metadata?.size &&
        object.metadata.size !== file.size
      ) {
        return NextResponse.json(
          { error: "Uploaded file size does not match." },
          { status: 400 }
        );
      }
    }

    // Save the project and selected services.
    const { data, error } = await supabase
      .from("project_submissions")
      .insert({
        user_id: userId,
        full_name: name,
        email,
        phone,
        project_name: projectName,
        project_details: completeProjectDetails,
        file_paths: uploadedPaths,
      })
      .select("id, project_name")
      .single();

    if (error) {
      throw error;
    }

    submissionSaved = true;

    // Record initial project timeline event.
    await createSubmissionActivity({
      projectId: data.id,
      userId,
      projectName: data.project_name || projectName,
    });

    // Notify administrators.
    try {
      const { data: administrators, error: adminsError } =
        await supabase
          .from("admin_users")
          .select("user_id");

      if (adminsError) {
        console.error("ADMIN LOOKUP ERROR:", adminsError);
      } else if (administrators?.length) {
        const notifications = administrators.map((admin) => ({
          user_id: admin.user_id,
          project_id: data.id,
          title: "New project submission",
          message: `${name} submitted a new project: ${projectName}`,
          type: "new_project",
          link: `/admin?openProject=${data.id}`,
        }));

        const { error: notificationError } = await supabase
          .from("notifications")
          .insert(notifications);

        if (notificationError) {
          console.error(
            "PROJECT NOTIFICATION ERROR:",
            notificationError
          );
        }
      }
    } catch (error) {
      console.error("PROJECT NOTIFICATION FAILED:", error);
    }

    // Send email notification.
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);

      const selectedServiceLabels = services
        .map((service) => SERVICE_LABELS[service])
        .join("\n- ");

      const { error: emailError } = await resend.emails.send({
        from: "Archi Pure <onboarding@resend.dev>",
        to: process.env.NOTIFICATION_EMAIL!,
        subject: `New Project: ${projectName} - Archi Pure`,
        text: `
A new project has been submitted.

PROJECT NAME
${projectName}

CLIENT DETAILS
Name: ${name}
Email: ${email}
Phone: ${phone}

PROJECT DETAILS
Project type: ${projectDetails.projectType}
Location: ${projectDetails.location}
Budget: ${projectDetails.budget}

REQUESTED SERVICES
- ${selectedServiceLabels}

Description:
${projectDetails.description}

Uploaded files: ${uploadedPaths.length}

Submission ID: ${data.id}
Client account ID: ${userId}
        `,
      });

      if (emailError) {
        console.error("RESEND EMAIL ERROR:", emailError);
      }
    } catch (error) {
      console.error("EMAIL NOTIFICATION FAILED:", error);
    }

    return NextResponse.json({
      success: true,
      submissionId: data.id,
      projectName: data.project_name,
      services,
      message: "Your project has been submitted successfully.",
    });
  } catch (error) {
    console.error("SUPABASE SUBMISSION ERROR:", error);

    if (!submissionSaved && uploadedPaths.length > 0) {
      const { error: cleanupError } = await supabase.storage
        .from("Project Files")
        .remove(uploadedPaths);

      if (cleanupError) {
        console.error("FILE CLEANUP ERROR:", cleanupError);
      }
    }

    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.message
              : "Unknown server error"
            : "Something went wrong while submitting your project.",
      },
      { status: 500 }
    );
  }
}
