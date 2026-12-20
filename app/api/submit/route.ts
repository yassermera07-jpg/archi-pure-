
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

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_TOTAL_SIZE = 100 * 1024 * 1024;
const MAX_FILES = 10;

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

type UploadFile = {
  file: File;
  category: "plans" | "images";
  extension: string;
};

function getText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function validateText(
  value: string,
  maxLength: number,
  fieldName: string
): string | null {
  if (value.length > maxLength) {
    return `${fieldName} must be ${maxLength} characters or fewer.`;
  }

  return null;
}

function getExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() || "";
}

async function validateFileSignature(
  file: File,
  extension: string
): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 8192).arrayBuffer());

  if (bytes.length === 0) {
    return false;
  }

  // JPEG
  if (["jpg", "jpeg"].includes(extension)) {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  // PNG
  if (extension === "png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  // WEBP
  if (extension === "webp") {
    return (
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }

  // PDF
  if (extension === "pdf") {
    return new TextDecoder()
      .decode(bytes.slice(0, 1024))
      .includes("%PDF-");
  }

  // DWG
  if (extension === "dwg") {
    const signature = String.fromCharCode(...bytes.slice(0, 6));
    return /^AC10\d{2}$/.test(signature);
  }

  // DXF - ASCII or binary DXF
  if (extension === "dxf") {
    const binarySignature = "AutoCAD Binary DXF\r\n\u001a\u0000";

    const beginning = new TextDecoder()
      .decode(bytes)
      .replace(/^\uFEFF/, "")
      .trimStart();

    return (
      beginning.startsWith(binarySignature) ||
      (/^0\s*[\r\n]+\s*SECTION\b/i.test(beginning) &&
        /\$ACADVER/i.test(beginning))
    );
  }

  return false;
}

async function removeUploadedFiles(paths: string[]) {
  if (paths.length === 0) return;

  const { error } = await supabase.storage
    .from(BUCKET)
    .remove(paths);

  if (error) {
    console.error("Failed to clean up uploaded files:", error);
  }
}

export async function POST(request: Request) {
  const uploadedPaths: string[] = [];
  let submissionSaved = false;

  try {
    // 1. Authenticate the client.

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

    // 2. Read and validate form data.

    const formData = await request.formData();

    const name = getText(formData, "name");
    const email = getText(formData, "email").toLowerCase();
    const phone = getText(formData, "phone");
    const projectName = getText(formData, "projectName");

    const projectDetails = {
      projectType: getText(formData, "projectType"),
      location: getText(formData, "location"),
      budget: getText(formData, "budget"),
      description: getText(formData, "description"),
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

    if (
      !projectDetails.projectType ||
      !projectDetails.description
    ) {
      return NextResponse.json(
        { error: "Project type and description are required." },
        { status: 400 }
      );
    }

    const fieldsToValidate = [
      [name, MAX_LENGTHS.name, "Name"],
      [email, MAX_LENGTHS.email, "Email"],
      [phone, MAX_LENGTHS.phone, "Phone"],
      [projectName, MAX_LENGTHS.projectName, "Project name"],
      [
        projectDetails.projectType,
        MAX_LENGTHS.projectType,
        "Project type",
      ],
      [
        projectDetails.location,
        MAX_LENGTHS.location,
        "Location",
      ],
      [projectDetails.budget, MAX_LENGTHS.budget, "Budget"],
      [
        projectDetails.description,
        MAX_LENGTHS.description,
        "Description",
      ],
    ] as const;

    for (const [value, maxLength, fieldName] of fieldsToValidate) {
      const validationError = validateText(
        value,
        maxLength,
        fieldName
      );

      if (validationError) {
        return NextResponse.json(
          { error: validationError },
          { status: 400 }
        );
      }
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // 3. Collect uploaded files.

    const plans = formData
      .getAll("plans")
      .filter(
        (file): file is File =>
          file instanceof File &&
          file.size > 0 &&
          file.name !== ""
      );

    const images = formData
      .getAll("images")
      .filter(
        (file): file is File =>
          file instanceof File &&
          file.size > 0 &&
          file.name !== ""
      );

    const allFiles: UploadFile[] = [];

    for (const file of plans) {
      allFiles.push({
        file,
        category: "plans",
        extension: getExtension(file.name),
      });
    }

    for (const file of images) {
      allFiles.push({
        file,
        category: "images",
        extension: getExtension(file.name),
      });
    }

    if (allFiles.length > MAX_FILES) {
      return NextResponse.json(
        { error: `You can upload a maximum of ${MAX_FILES} files.` },
        { status: 400 }
      );
    }

    let totalSize = 0;

    for (const { file, category, extension } of allFiles) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            error: `${file.name} exceeds the 20 MB limit.`,
          },
          { status: 400 }
        );
      }

      totalSize += file.size;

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
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      return NextResponse.json(
        { error: "The total upload size cannot exceed 100 MB." },
        { status: 400 }
      );
    }

    // 4. Validate actual file contents before uploading anything.

    for (const { file, extension } of allFiles) {
      const isValid = await validateFileSignature(
        file,
        extension
      );

      if (!isValid) {
        return NextResponse.json(
          {
            error: `The contents of ${file.name} do not match its file type.`,
          },
          { status: 400 }
        );
      }
    }

    // 5. Upload files to private Supabase Storage.

    for (const { file, category, extension } of allFiles) {
      const safeName =
        file.name
          .replace(/[^a-zA-Z0-9._-]/g, "_")
          .slice(-150) || `upload.${extension}`;

      const path = `${crypto.randomUUID()}/${category}/${safeName}`;

      const contentTypes: Record<string, string> = {
        pdf: "application/pdf",
        dwg: "application/acad",
        dxf: "application/dxf",
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
      };

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: contentTypes[extension],
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      uploadedPaths.push(path);
    }

    // 6. Save project in database.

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

    submissionSaved = true;

    // 7. Notify all administrators.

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

    // 8. Send email notification.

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

    // 9. Return success.

    return NextResponse.json({
      success: true,
      submissionId: data.id,
      projectName: data.project_name,
      message: "Your project has been submitted successfully.",
    });
  } catch (error) {
    console.error("SUPABASE SUBMISSION ERROR:", error);

    // Remove uploaded files if the database submission failed.

    if (!submissionSaved) {
      await removeUploadedFiles(uploadedPaths);
    }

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
