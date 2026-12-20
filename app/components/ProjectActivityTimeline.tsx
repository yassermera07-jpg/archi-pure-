
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type Language = "fr" | "en" | "ar";

type Activity = {
  id: string;
  event_type: string;
  details: Record<string, unknown> | null;
  created_at: string;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const translations = {
  fr: {
    title: "HISTORIQUE DU PROJET",
    loading: "Chargement de l'historique...",
    error: "Impossible de charger l'historique du projet.",
    empty: "Aucune activité enregistrée pour le moment.",
    submitted: "Projet soumis",
    approved: "Projet approuvé",
    in_progress: "Début du travail",
    design_review: "Design prêt pour validation",
    revisions: "Modifications demandées",
    completed: "Projet terminé",
    delivered: "Fichiers finaux livrés",
    statusChanged: "Statut mis à jour",
    fileUploaded: "Fichier livré",
    unknown: "Mise à jour du projet",
  },
  en: {
    title: "PROJECT ACTIVITY",
    loading: "Loading project activity...",
    error: "Unable to load project activity.",
    empty: "No activity has been recorded yet.",
    submitted: "Project submitted",
    approved: "Project approved",
    in_progress: "Work started",
    design_review: "Design ready for review",
    revisions: "Revisions requested",
    completed: "Project completed",
    delivered: "Final files delivered",
    statusChanged: "Project status updated",
    fileUploaded: "Deliverable uploaded",
    unknown: "Project update",
  },
  ar: {
    title: "سجل نشاط المشروع",
    loading: "جارٍ تحميل سجل المشروع...",
    error: "تعذر تحميل سجل نشاط المشروع.",
    empty: "لا توجد أنشطة مسجلة حتى الآن.",
    submitted: "تم إرسال المشروع",
    approved: "تمت الموافقة على المشروع",
    in_progress: "بدأ العمل على المشروع",
    design_review: "التصميم جاهز للمراجعة",
    revisions: "طُلبت تعديلات",
    completed: "اكتمل المشروع",
    delivered: "تم تسليم الملفات النهائية",
    statusChanged: "تم تحديث حالة المشروع",
    fileUploaded: "تم رفع ملف التسليم",
    unknown: "تحديث المشروع",
  },
};

const statusEventLabels: Record<string, keyof typeof translations.en> = {
  new: "submitted",
  approved: "approved",
  in_progress: "in_progress",
  design_review: "design_review",
  revisions: "revisions",
  completed: "completed",
  delivered: "delivered",
};

export default function ProjectActivityTimeline({
  projectId,
  language,
}: {
  projectId: string;
  language: Language;
}) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const t = translations[language];
  const isArabic = language === "ar";

  useEffect(() => {
    let active = true;
    let isLoading = false;

    async function loadActivity(showLoading = false) {
      if (isLoading) return;

      isLoading = true;

      if (showLoading && active) {
        setLoading(true);
        setError(false);
      }

      try {
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session?.access_token) {
          throw new Error("Authentication required");
        }

        const response = await fetch(
          `/api/project-activity?projectId=${encodeURIComponent(projectId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Activity loading failed");
        }

        if (active) {
          setActivities(
            Array.isArray(result.activities) ? result.activities : []
          );
          setError(false);
        }
      } catch (err) {
        console.error("Project activity loading error:", err);

        if (active) {
          setError(true);
        }
      } finally {
        isLoading = false;

        if (active && showLoading) {
          setLoading(false);
        }
      }
    }

    // Initial activity loading.
    loadActivity(true);

    // Listen for new activity records in realtime.
    const channel = supabase
      .channel(`project-activity-${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "project_activity",
          filter: `project_id=eq.${projectId}`,
        },
        () => {
          loadActivity();
        }
      )
      .subscribe();

    // Fallback refresh in case realtime is temporarily unavailable.
    const interval = window.setInterval(() => {
      loadActivity();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [projectId]);

  function getEventTitle(activity: Activity) {
    const details = activity.details || {};

    if (activity.event_type === "project_submitted") {
      return t.submitted;
    }

    if (activity.event_type === "status_changed") {
      const newStatus =
        typeof details.newStatus === "string"
          ? details.newStatus.toLowerCase()
          : "";

      const statusKey = statusEventLabels[newStatus];

      return statusKey ? t[statusKey] : t.statusChanged;
    }

    if (activity.event_type === "deliverable_uploaded") {
      return t.fileUploaded;
    }

    return t.unknown;
  }

  function formatDate(date: string) {
    const locale =
      language === "fr"
        ? "fr-FR"
        : language === "ar"
          ? "ar-DZ"
          : "en-GB";

    return new Date(date).toLocaleString(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <section
      className={`project-activity ${isArabic ? "activity-arabic" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
      lang={language}
    >
      <div className="activity-heading">
        <span className="activity-heading-icon">◷</span>
        <h4>{t.title}</h4>
      </div>

      {loading ? (
        <p className="activity-message">{t.loading}</p>
      ) : error ? (
        <p className="activity-message activity-error">{t.error}</p>
      ) : activities.length === 0 ? (
        <p className="activity-message">{t.empty}</p>
      ) : (
        <div className="activity-list">
          {activities.map((activity) => {
            const details = activity.details || {};
            const fileName =
              typeof details.fileName === "string"
                ? details.fileName
                : "";

            return (
              <div className="activity-item" key={activity.id}>
                <span className="activity-dot" />

                <div className="activity-content">
                  <p className="activity-title">
                    {getEventTitle(activity)}
                  </p>

                  {fileName && (
                    <p className="activity-file">{fileName}</p>
                  )}

                  <time dateTime={activity.created_at}>
                    {formatDate(activity.created_at)}
                  </time>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style jsx>{`
        .project-activity {
          margin-top: 25px;
          padding: 22px 0 4px;
          border-top: 1px solid #dedbd3;
          color: #242521;
          font-family: "DM Sans", sans-serif;
        }

        .activity-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 22px;
        }

        .activity-heading-icon {
          color: #b69b70;
          font-size: 20px;
        }

        .activity-heading h4 {
          color: #b69b70;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1.5px;
        }

        .activity-list {
          display: flex;
          flex-direction: column;
        }

        .activity-item {
          position: relative;
          display: flex;
          gap: 15px;
          min-height: 66px;
        }

        .activity-item:not(:last-child)::before {
          position: absolute;
          top: 11px;
          bottom: -1px;
          left: 4px;
          width: 1px;
          background: #dedbd3;
          content: "";
        }

        .activity-dot {
          position: relative;
          z-index: 1;
          width: 9px;
          height: 9px;
          margin-top: 4px;
          flex-shrink: 0;
          border: 2px solid #b69b70;
          border-radius: 50%;
          background: #fff;
        }

        .activity-content {
          padding-bottom: 19px;
        }

        .activity-title {
          color: #242521;
          font-size: 12px;
          font-weight: 600;
          line-height: 1.6;
        }

        .activity-content time {
          display: block;
          margin-top: 5px;
          color: #77766f;
          font-size: 10px;
          line-height: 1.6;
        }

        .activity-file {
          margin-top: 4px;
          color: #77766f;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .activity-message {
          color: #77766f;
          font-size: 12px;
          line-height: 1.8;
        }

        .activity-error {
          color: #963e32;
        }

        .activity-arabic {
          font-family: "Noto Sans Arabic", Tahoma, sans-serif;
          text-align: right;
        }

        .activity-arabic .activity-item {
          flex-direction: row;
        }

        .activity-arabic .activity-item:not(:last-child)::before {
          right: 4px;
          left: auto;
        }

        @media (max-width: 650px) {
          .activity-content time {
            font-size: 10px;
          }
        }
      `}</style>
    </section>
  );
}
