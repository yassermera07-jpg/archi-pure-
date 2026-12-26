
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { sendPushToUser } from "../../../lib/push-notifications";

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

const resend = new Resend(process.env.RESEND_API_KEY);

const BUCKET = "Project Files";
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ALLOWED_ORIGINS = new Set([
  "https://archi-pure.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
]);

function addCorsHeaders(
  response: NextResponse,
  request: Request
) {
  const origin = request.headers.get("origin");

  response.headers.set("Vary", "Origin");

  if (origin && ALLOWED_ORIGINS.has(origin)) {
    response.headers.set(
      "Access-Control-Allow-Origin",
      origin
    );

    response.headers.set(
      "Access-Control-Allow-Methods",
      "GET, POST, PATCH, OPTIONS"
    );

    response.headers.set(
      "Access-Control-Allow-Headers",
      "Authorization, Content-Type, apikey, x-client-info"
    );

    response.headers.set(
      "Access-Control-Max-Age",
      "86400"
    );
  }

  return response;
}
const allowedStatuses = [
  "new",
  "approved",
  "in_progress",
  "design_review",
  "revisions",
  "completed",
  "delivered",
];

type Language = "en" | "fr" | "ar";

const emailTranslations: Record<
  Language,
  {
    subject: string;
    greeting: string;
    introduction: string;
    project: string;
    status: string;
    explanations: Record<string, string>;
    button: string;
    closing: string;
    footer: string;
  }
> = {
  en: {
    subject: "Your project status has been updated",
    greeting: "Hello",
    introduction:
      "We would like to inform you that your project status has been updated.",
    project: "PROJECT",
    status: "CURRENT STATUS",
    explanations: {
      new: "We have received your project request and will review it shortly.",
      approved: "Your project request has been approved. We will move forward with the next steps.",
      in_progress: "Work on your project is now in progress.",
      design_review: "Your project has reached the design review stage.",
      revisions: "Your project requires revisions. We are working on the requested adjustments.",
      completed: "Your project has been completed.",
      delivered: "Your project has been delivered. You can access your project files from your dashboard.",
    },
    button: "View My Project",
    closing: "Thank you for choosing Archi Pure.",
    footer: "Architecture · 3D · Visualization",
  },

  fr: {
    subject: "Mise à jour du statut de votre projet",
    greeting: "Bonjour",
    introduction:
      "Nous vous informons que le statut de votre projet vient d'être mis à jour.",
    project: "PROJET",
    status: "STATUT ACTUEL",
    explanations: {
      new: "Nous avons bien reçu votre demande de projet et allons l'examiner prochainement.",
      approved: "Votre demande de projet a été approuvée. Nous allons passer aux prochaines étapes.",
      in_progress: "La réalisation de votre projet est maintenant en cours.",
      design_review: "Votre projet est arrivé à l'étape de vérification du design.",
      revisions: "Votre projet nécessite des modifications. Nous travaillons sur les ajustements demandés.",
      completed: "Votre projet est terminé.",
      delivered: "Votre projet vous a été livré. Vous pouvez accéder à vos fichiers depuis votre tableau de bord.",
    },
    button: "Voir mon projet",
    closing: "Merci d'avoir choisi Archi Pure.",
    footer: "Architecture · 3D · Visualisation",
  },

  ar: {
    subject: "تم تحديث حالة مشروعك",
    greeting: "مرحباً",
    introduction:
      "نود إعلامك بأنه تم تحديث حالة مشروعك.",
    project: "المشروع",
    status: "الحالة الحالية",
    explanations: {
      new: "لقد استلمنا طلب مشروعك وسنقوم بمراجعته قريباً.",
      approved: "تمت الموافقة على طلب مشروعك. سننتقل الآن إلى الخطوات التالية.",
      in_progress: "بدأ العمل على مشروعك.",
      design_review: "وصل مشروعك إلى مرحلة مراجعة التصميم.",
      revisions: "يحتاج مشروعك إلى بعض التعديلات. نحن نعمل على التغييرات المطلوبة.",
      completed: "تم الانتهاء من مشروعك.",
      delivered: "تم تسليم مشروعك. يمكنك الوصول إلى ملفاتك من لوحة التحكم الخاصة بك.",
    },
    button: "عرض مشروعي",
    closing: "شكراً لاختيارك Archi Pure.",
    footer: "الهندسة المعمارية · التصميم ثلاثي الأبعاد · التصور المعماري",
  },
};

const statusLabels: Record<string, Record<Language, string>> = {
  new: {
    en: "New Request",
    fr: "Nouvelle demande",
    ar: "طلب جديد",
  },
  approved: {
    en: "Approved",
    fr: "Demande approuvée",
    ar: "تمت الموافقة",
  },
  in_progress: {
    en: "In Progress",
    fr: "En cours",
    ar: "قيد التنفيذ",
  },
  design_review: {
    en: "Design Review",
    fr: "Vérification du design",
    ar: "مراجعة التصميم",
  },
  revisions: {
    en: "Revisions",
    fr: "Modifications",
    ar: "التعديلات",
  },
  completed: {
    en: "Completed",
    fr: "Terminé",
    ar: "مكتمل",
  },
  delivered: {
    en: "Delivered",
    fr: "Livré",
    ar: "تم التسليم",
  },
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function getLanguage(value: unknown): Language {
  if (typeof value !== "string") return "en";

  const normalized = value.toLowerCase().trim();

  if (normalized.startsWith("fr")) return "fr";
  if (normalized.startsWith("ar")) return "ar";

  return "en";
}

async function sendStatusEmail({
  email,
  clientName,
  projectName,
  status,
  language,
  dashboardUrl,
}: {
  email: string;
  clientName: string;
  projectName: string;
  status: string;
  language: Language;
  dashboardUrl: string;
}) {
  const translation = emailTranslations[language];

  const statusLabel =
    statusLabels[status]?.[language] || status;

  const explanation =
    translation.explanations[status] ||
    "Your project status has been updated.";

  const isArabic = language === "ar";

  const safeClientName = escapeHtml(clientName);
  const safeProjectName = escapeHtml(projectName);
  const safeStatus = escapeHtml(statusLabel);
  const safeExplanation = escapeHtml(explanation);
  const safeDashboardUrl = escapeHtml(dashboardUrl);

  const html = `
    <!DOCTYPE html>
    <html lang="${language}" dir="${isArabic ? "rtl" : "ltr"}">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${translation.subject}</title>
      </head>

      <body style="
        margin: 0;
        padding: 35px 15px;
        background-color: #f5f4f0;
        font-family: Arial, Helvetica, sans-serif;
        color: #242521;
        direction: ${isArabic ? "rtl" : "ltr"};
        text-align: ${isArabic ? "right" : "left"};
      ">
        <div style="
          max-width: 600px;
          margin: 0 auto;
          background: #ffffff;
          border: 1px solid #dedbd3;
        ">
          <div style="
            padding: 30px;
            border-bottom: 1px solid #dedbd3;
            text-align: center;
          ">
            <h1 style="
              margin: 0;
              font-size: 23px;
              letter-spacing: 3px;
              color: #242521;
            ">
              ARCHI PURE
            </h1>

            <p style="
              margin: 9px 0 0;
              color: #b69b70;
              font-size: 10px;
              letter-spacing: 2px;
            ">
              ARCHITECTURE · 3D · VISUALIZATION
            </p>
          </div>

          <div style="padding: 35px 30px;">
            <h2 style="
              margin: 0 0 20px;
              font-size: 21px;
              font-weight: 600;
              color: #242521;
            ">
              ${translation.greeting} ${safeClientName},
            </h2>

            <p style="
              color: #77766f;
              font-size: 14px;
              line-height: 1.8;
              margin-bottom: 28px;
            ">
              ${translation.introduction}
            </p>

            <div style="
              padding: 22px;
              background: #f5f4f0;
              border: 1px solid #dedbd3;
              margin-bottom: 22px;
            ">
              <p style="
                margin: 0 0 8px;
                color: #77766f;
                font-size: 10px;
                letter-spacing: 1.5px;
              ">
                ${translation.project}
              </p>

              <p style="
                margin: 0 0 22px;
                font-size: 16px;
                font-weight: 600;
                overflow-wrap: anywhere;
              ">
                ${safeProjectName}
              </p>

              <p style="
                margin: 0 0 8px;
                color: #77766f;
                font-size: 10px;
                letter-spacing: 1.5px;
              ">
                ${translation.status}
              </p>

              <p style="
                margin: 0;
                color: #a48659;
                font-size: 17px;
                font-weight: 600;
              ">
                ${safeStatus}
              </p>
            </div>

            <p style="
              color: #77766f;
              font-size: 13px;
              line-height: 1.9;
              margin-bottom: 30px;
            ">
              ${safeExplanation}
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a
                href="${safeDashboardUrl}"
                style="
                  display: inline-block;
                  padding: 15px 28px;
                  background: #b69b70;
                  color: #ffffff;
                  text-decoration: none;
                  font-size: 12px;
                  font-weight: 600;
                "
              >
                ${translation.button}
              </a>
            </div>

            <p style="
              margin: 30px 0 0;
              color: #77766f;
              font-size: 13px;
              line-height: 1.8;
            ">
              ${translation.closing}
            </p>
          </div>

          <div style="
            padding: 22px;
            background: #f5f4f0;
            border-top: 1px solid #dedbd3;
            text-align: center;
            color: #77766f;
            font-size: 10px;
            letter-spacing: 1px;
          ">
            ${translation.footer}
          </div>
        </div>
      </body>
    </html>
  `;

  const text = `
${translation.greeting} ${clientName},

${translation.introduction}

${translation.project}: ${projectName}

${translation.status}: ${statusLabel}

${explanation}

${translation.button}: ${dashboardUrl}

${translation.closing}

ARCHI PURE
${translation.footer}
  `;

  const { error } = await resend.emails.send({
    from: "Archi Pure <onboarding@resend.dev>",
    to: email,
    subject: `${translation.subject} - ${projectName}`,
    html,
    text,
  });

  if (error) {
    throw error;
  }
}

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
    return;
  }

  try {
    await sendPushToUser({
      userId,
      title,
      body: message,
      link,
    });
  } catch (pushError) {
    console.error("Push notification delivery error:", pushError);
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
async function getAdmin(request: Request) {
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

    const dateParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Algiers",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const year = Number(dateParts.find((part) => part.type === "year")?.value);
    const month = Number(dateParts.find((part) => part.type === "month")?.value);
    const day = Number(dateParts.find((part) => part.type === "day")?.value);

    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const mondayOffset = (weekday + 6) % 7;

    const weekStart = new Date(
      Date.UTC(year, month - 1, day - mondayOffset)
    ).toISOString().slice(0, 10);

    const [
      { data: analyticsData, error: analyticsError },
      { data: weeklyData, error: weeklyError },
      { data: audienceData, error: audienceError },
    ] = await Promise.all([
      supabase.rpc("get_archi_pure_analytics"),
      supabase.rpc("get_archi_pure_weekly_analytics", {
        p_week_start: weekStart,
      }),
      supabase.rpc("get_archi_pure_audience_analytics", {
        p_week_start: weekStart,
      }),
    ]);

    if (analyticsError) {
      console.error("Analytics loading error:", analyticsError);
    }

    if (weeklyError) {
      console.error("Weekly analytics loading error:", weeklyError);
    }

    if (audienceError) {
      console.error("Audience analytics loading error:", audienceError);
    }

    return NextResponse.json({
      success: true,
      projects,
      analytics: analyticsData?.[0] ?? null,
      weeklyAnalytics: weeklyData ?? null,
      audienceAnalytics: audienceData ?? null,
    });
  } catch (error) {
    console.error("Admin GET error:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}

// PATCH: UPDATE PROJECT STATUS, RECORD ACTIVITY AND EMAIL CLIENT
async function patchAdmin(request: Request) {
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
        .select(
          "id, user_id, project_name, status, email, full_name, project_details"
        )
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

    // ONLY SEND NOTIFICATIONS WHEN THE STATUS REALLY CHANGES.
    if (previousStatus !== status) {
      const projectName =
        existingProject.project_name?.trim() || "Your project";

      // RECORD STATUS CHANGE IN PROJECT TIMELINE.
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

      // CREATE IN-APP CLIENT NOTIFICATION.
      if (existingProject.user_id) {
        await createNotification({
          userId: existingProject.user_id,
          projectId,
          title: "Project status updated",
          message: `${projectName}: ${statusLabels[status]}.`,
          type: "status",
          link: `/dashboard?openProject=${projectId}`,
        });
      }

      // SEND EMAIL TO THE CLIENT.
      try {
        if (
          typeof existingProject.email !== "string" ||
          !existingProject.email.trim()
        ) {
          throw new Error("The project does not have a client email address.");
        }

        let accountMetadata: Record<string, unknown> = {};

        if (existingProject.user_id) {
          const { data: accountData, error: accountError } =
            await supabase.auth.admin.getUserById(
              existingProject.user_id
            );

          if (accountError) {
            console.error(
              "Could not retrieve client account language:",
              accountError
            );
          } else {
            accountMetadata =
              accountData.user?.user_metadata || {};
          }
        }

        const projectDetails =
          existingProject.project_details &&
          typeof existingProject.project_details === "object"
            ? existingProject.project_details
            : {};

        const savedLanguage =
          projectDetails.language ||
          projectDetails.locale ||
          accountMetadata.preferred_language ||
          accountMetadata.language ||
          accountMetadata.locale;

        const language = getLanguage(savedLanguage);

        const configuredSiteUrl =
          process.env.NEXT_PUBLIC_SITE_URL ||
          process.env.NEXT_PUBLIC_APP_URL ||
          new URL(request.url).origin;

        const siteUrl = configuredSiteUrl.replace(/\/+$/, "");

        const dashboardUrl =
          `${siteUrl}/dashboard?openProject=` +
          encodeURIComponent(projectId);

        await sendStatusEmail({
          email: existingProject.email.trim(),
          clientName: existingProject.full_name?.trim() || "Client",
          projectName,
          status,
          language,
          dashboardUrl,
        });

        console.log(
          `Status email sent for project ${projectId} in ${language}.`
        );
      } catch (emailError) {
        // EMAIL FAILURE MUST NOT CANCEL A SUCCESSFUL STATUS UPDATE.
        console.error(
          "PROJECT STATUS EMAIL FAILED:",
          emailError
        );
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
async function postAdmin(request: Request) {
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

      // RECORD DELIVERABLE UPLOAD IN PROJECT TIMELINE.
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

    // GENERATE A TEMPORARY FILE LINK.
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
// CORS PREFLIGHT
export async function OPTIONS(request: Request) {
  const origin = request.headers.get("origin");

  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return new NextResponse(null, {
      status: 403,
    });
  }

  return addCorsHeaders(
    new NextResponse(null, { status: 204 }),
    request
  );
}

// GET: ADMIN PROJECTS
export async function GET(request: Request) {
  const response = await getAdmin(request);
  return addCorsHeaders(response, request);
}

// PATCH: UPDATE PROJECT STATUS
export async function PATCH(request: Request) {
  const response = await patchAdmin(request);
  return addCorsHeaders(response, request);
}

// POST: UPLOAD FILES AND GENERATE SIGNED URLS
export async function POST(request: Request) {
  const response = await postAdmin(request);
  return addCorsHeaders(response, request);
}