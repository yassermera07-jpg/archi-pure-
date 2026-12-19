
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

const BUCKET = "Project Files";
const MAX_SIZE = 20 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    // Require a valid logged-in client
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
    const formData = await request.formData();

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const projectName = String(formData.get("projectName") || "").trim();

    const projectDetails = {
      projectType: String(formData.get("projectType") || ""),
      location: String(formData.get("location") || ""),
      budget: String(formData.get("budget") || ""),
      description: String(formData.get("description") || ""),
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

    if (projectName.length > 120) {
      return NextResponse.json(
        { error: "Project name must be 120 characters or fewer." },
        { status: 400 }
      );
    }

    if (!projectDetails.projectType || !projectDetails.description.trim()) {
      return NextResponse.json(
        { error: "Project type and description are required." },
        { status: 400 }
      );
    }

    const plans = formData
      .getAll("plans")
      .filter(
        (file): file is File => file instanceof File && file.size > 0
      );

    const images = formData
      .getAll("images")
      .filter(
        (file): file is File => file instanceof File && file.size > 0
      );

    const allFiles = [
      ...plans.map((file) => ({ file, category: "plans" })),
      ...images.map((file) => ({ file, category: "images" })),
    ];

    const uploadedPaths: string[] = [];

    for (const { file, category } of allFiles) {
      if (file.size > MAX_SIZE) {
        return NextResponse.json(
          { error: `${file.name} exceeds the 20 MB limit.` },
          { status: 400 }
        );
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "";

      const allowedExtensions =
        category === "plans"
          ? ["pdf", "dwg", "dxf"]
          : ["jpg", "jpeg", "png", "webp"];

      if (!allowedExtensions.includes(extension)) {
        return NextResponse.json(
          { error: `File type not allowed: ${file.name}` },
          { status: 400 }
        );
      }

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${crypto.randomUUID()}/${category}/${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type || "application/octet-stream",
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      uploadedPaths.push(path);
    }

    // Save project in database
    const { data, error } = await supabase
      .from("project_submissions")
      .insert({
        user_id: userId,
        full_name: name,
        email,
        phone,
        project_name: projectName,
        project_details: projectDetails,
        file_paths: uploadedPaths,
      })
      .select("id, project_name")
      .single();

    if (error) {
      throw error;
    }

    // Create notifications for all administrators
    try {
      const { data: administrators, error: adminsError } =
        await supabase
          .from("admin_users")
          .select("user_id");

      if (adminsError) {
        console.error(
          "Could not retrieve administrators:",
          adminsError
        );
      } else if (administrators && administrators.length > 0) {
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
    } catch (notificationError) {
      console.error(
        "PROJECT NOTIFICATION FAILED:",
        notificationError
      );
    }

    // Send email notification
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);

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
    } catch (emailError) {
      console.error("EMAIL NOTIFICATION FAILED:", emailError);
    }

    return NextResponse.json({
      success: true,
      submissionId: data.id,
      projectName: data.project_name,
      message: "Your project has been submitted successfully.",
    });
  } catch (error) {
    console.error("SUPABASE SUBMISSION ERROR:", error);

    let message = "Unknown server error";

    if (error instanceof Error) {
      message = error.message;
    } else if (typeof error === "object" && error !== null) {
      const details = error as Record<string, unknown>;
      message = String(
        details.message ||
          details.details ||
          details.hint ||
          JSON.stringify(details)
      );
    } else if (typeof error === "string") {
      message = error;
    }

    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? message
            : "Something went wrong while submitting your project.",
      },
      { status: 500 }
    );
  }
}
