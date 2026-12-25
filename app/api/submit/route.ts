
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

const ALLOWED_ORIGINS = new Set([
  "https://localhost",
  "http://localhost",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://archi-pure.vercel.app",
]);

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

  if (ALLOWED_ORIGINS.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }

  return headers;
}

function corsJson(
  request: Request,
  body: unknown,
  init?: ResponseInit
) {
  return NextResponse.json(body, {
    ...init,
    headers: {
      ...Object.fromEntries(getCorsHeaders(request).entries()),
      ...(init?.headers
        ? Object.fromEntries(new Headers(init.headers).entries())
        : {}),
    },
  });
}

export async function OPTIONS(request: Request) {
  const origin = request.headers.get("origin") || "";

  if (!ALLOWED_ORIGINS.has(origin)) {
    return new NextResponse(null, { status: 403 });
  }

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}
export async function POST(request: Request) {
  let submissionSaved = false;
  let uploadedPaths: string[] = [];

  try {
    const authorization = request.headers.get("Authorization");

    if (!authorization || !/^Bearer\s+\S+$/i.test(authorization)) {
      return corsJson(request,
        { error: "You must be logged in to submit a project." },
        { status: 401 }
      );
    }

    const token = authorization.replace(/^Bearer\s+/i, "").trim();

    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData.user) {
      return corsJson(request,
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
      return corsJson(request,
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
      return corsJson(request,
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
      return corsJson(request,
        { error: "One or more selected services are invalid." },
        { status: 400 }
      );
    }

    if (new Set(body.services).size !== body.services.length) {
      return corsJson(request,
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
      return corsJson(request,
        {
          error:
            "Name, email, phone, and project name are required.",
        },
        { status: 400 }
      );
    }

    if (!projectDetails.projectType || !projectDetails.description) {
      return corsJson(request,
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
        return corsJson(request,
          {
            error: `${label} must be ${maxLength} characters or fewer.`,
          },
          { status: 400 }
        );
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return corsJson(request,
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(body.files) ||
      body.files.length > MAX_FILES
    ) {
      return corsJson(request,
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
        return corsJson(request,
          { error: "Invalid file information." },
          { status: 400 }
        );
      }

      const extension = getExtension(file.path);

      if (!ALLOWED_EXTENSIONS[file.category].includes(extension)) {
        return corsJson(request,
          { error: "File type not allowed." },
          { status: 400 }
        );
      }

      if (
        !file.path.startsWith(`${userId}/`) ||
        file.path.length > 500 ||
        paths.has(file.path)
      ) {
        return corsJson(request,
          { error: "Invalid or duplicate file path." },
          { status: 400 }
        );
      }

      paths.add(file.path);
      totalSize += file.size;
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      return corsJson(request,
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
        return corsJson(request,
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
        return corsJson(request,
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

      const escapeHtml = (value: unknown) =>
        String(value ?? "—").replace(/[&<>"']/g, (character) => {
          const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          };
          return entities[character] ?? character;
        });

      const selectedServiceLabels = services
        .map((service) => SERVICE_LABELS[service])
        .join("\n- ");

      const serviceItems = services
        .map(
          (service) =>
            `<li style="margin:0 0 8px;color:#44443f;">${escapeHtml(SERVICE_LABELS[service])}</li>`
        )
        .join("");

      const dashboardUrl = "https://archi-pure.vercel.app/admin";

      const safeProjectName = escapeHtml(projectName);
      const safeName = escapeHtml(name);
      const safeEmail = escapeHtml(email);
      const safePhone = escapeHtml(phone);
      const safeProjectType = escapeHtml(projectDetails.projectType);
      const safeLocation = escapeHtml(projectDetails.location);
      const safeBudget = escapeHtml(projectDetails.budget);
      const safeDescription = escapeHtml(projectDetails.description);

      const { error: emailError } = await resend.emails.send({
        from: "Archi Pure <onboarding@resend.dev>",
        to: process.env.NOTIFICATION_EMAIL!,
        subject: `New Project: ${projectName} - Archi Pure`,
        text: `
A new project has been submitted to Archi Pure.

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

Open your admin dashboard:
${dashboardUrl}
        `,
        html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Project - Archi Pure</title>
</head>
<body style="margin:0;padding:0;background-color:#eeede8;font-family:Arial,Helvetica,sans-serif;color:#242521;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eeede8;padding:32px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background-color:#f5f4f0;border:1px solid #dedbd3;">

          <tr>
            <td align="center" style="background-color:#242521;padding:36px 24px 30px;">
              <img
                src="https://archi-pure.vercel.app/archi-pure-logo.jpg.png"
                alt="Archi Pure"
                width="150"
                style="display:block;width:150px;max-width:100%;height:auto;margin:0 auto;border:0;"
              />
              <div style="margin-top:10px;font-size:10px;letter-spacing:3px;color:#b69b70;">
                ARCHITECTURE &amp; 3D VISUALIZATION
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:36px 32px 18px;">
              <div style="display:inline-block;background-color:#e9e4d9;color:#8c744e;padding:8px 12px;font-size:10px;font-weight:bold;letter-spacing:1.5px;">
                NEW PROJECT REQUEST
              </div>
              <h1 style="margin:22px 0 12px;font-size:29px;line-height:1.25;font-weight:500;color:#242521;">
                A new project has arrived.
              </h1>
              <p style="margin:0;color:#77766f;font-size:14px;line-height:1.8;">
                A new client submission has been received. Here is a summary of the project.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:12px 32px 8px;">
              <div style="border-top:1px solid #dedbd3;padding-top:24px;">
                <div style="font-size:10px;font-weight:bold;letter-spacing:2px;color:#b69b70;margin-bottom:14px;">
                  PROJECT INFORMATION
                </div>
                <div style="font-size:21px;font-weight:600;color:#242521;line-height:1.4;">
                  ${safeProjectName}
                </div>
              </div>
            </td>
          </tr>

          <tr>
            <td style="padding:18px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#ffffff;border:1px solid #dedbd3;">
                <tr>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#77766f;font-size:12px;width:38%;">Client name</td>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#242521;font-size:13px;font-weight:bold;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#77766f;font-size:12px;">Email</td>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;font-size:13px;">
                    <a href="mailto:${safeEmail}" style="color:#92794f;text-decoration:none;">${safeEmail}</a>
                  </td>
                </tr>
                <tr>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#77766f;font-size:12px;">Phone</td>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#242521;font-size:13px;">${safePhone}</td>
                </tr>
                <tr>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#77766f;font-size:12px;">Project type</td>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#242521;font-size:13px;">${safeProjectType}</td>
                </tr>
                <tr>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#77766f;font-size:12px;">Location</td>
                  <td style="padding:15px 16px;border-bottom:1px solid #eeeae2;color:#242521;font-size:13px;">${safeLocation}</td>
                </tr>
                <tr>
                  <td style="padding:15px 16px;color:#77766f;font-size:12px;">Budget</td>
                  <td style="padding:15px 16px;color:#242521;font-size:13px;">${safeBudget}</td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:8px 32px 20px;">
              <div style="font-size:10px;font-weight:bold;letter-spacing:2px;color:#b69b70;margin-bottom:14px;">
                REQUESTED SERVICES
              </div>
              <ul style="margin:0;padding:0 0 0 20px;font-size:13px;line-height:1.7;">
                ${serviceItems}
              </ul>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px 22px;">
              <div style="font-size:10px;font-weight:bold;letter-spacing:2px;color:#b69b70;margin-bottom:12px;">
                PROJECT DESCRIPTION
              </div>
              <div style="background-color:#ffffff;border:1px solid #dedbd3;padding:18px;color:#44443f;font-size:13px;line-height:1.8;white-space:pre-wrap;">${safeDescription}</div>
            </td>
          </tr>

          <tr>
            <td style="padding:0 32px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#eae7df;">
                <tr>
                  <td style="padding:16px;font-size:12px;color:#77766f;">
                    <strong style="color:#242521;">${uploadedPaths.length}</strong> uploaded file(s)
                    <br>
                    <span style="font-size:10px;">Submission ID: ${escapeHtml(data.id)}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:0 32px 38px;">
              <a href="${dashboardUrl}" style="display:inline-block;background-color:#242521;color:#f5f4f0;text-decoration:none;padding:17px 28px;font-size:11px;font-weight:bold;letter-spacing:1.5px;">
                VIEW PROJECT IN DASHBOARD
              </a>
              <p style="margin:16px 0 0;font-size:11px;color:#77766f;">
                Review the submission and contact your client from your dashboard.
              </p>
            </td>
          </tr>

          <tr>
            <td align="center" style="background-color:#242521;padding:25px 20px;">
              <div style="font-size:11px;letter-spacing:2px;color:#b69b70;">ARCHI PURE</div>
              <div style="margin-top:9px;font-size:10px;line-height:1.7;color:#c4c0b7;">
                Designed for spaces. Created with vision.
                <br>
                Architecture &amp; 3D Visualization
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
        `,
      });

      if (emailError) {
        console.error("RESEND EMAIL ERROR:", emailError);
      }
    } catch (error) {
      console.error("EMAIL NOTIFICATION FAILED:", error);
    }

    return corsJson(request,{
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

    return corsJson(request,
      {
        error: error instanceof Error ? error.message : "Unknown server error",
      },
      { status: 500 }
    );
  }
}
