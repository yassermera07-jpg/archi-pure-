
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

type ProjectStatus =
  | "new"
  | "approved"
  | "in_progress"
  | "design_review"
  | "revisions"
  | "completed"
  | "delivered";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const translations = {
  fr: {
    title: "SUIVI DU PROJET",
    currentStatus: "STATUT ACTUEL",
    progress: "AVANCEMENT DU PROJET",
    loading: "Chargement de l'historique...",
    error: "Impossible de charger l'historique du projet.",
    empty: "Aucune activité enregistrée pour le moment.",
    submitted: "Projet soumis",
    approved: "Projet approuvé",
    in_progress: "Travail en cours",
    design_review: "Validation du design",
    revisions: "Modifications demandées",
    completed: "Projet terminé",
    delivered: "Fichiers finaux livrés",
    statusChanged: "Statut mis à jour",
    fileUploaded: "Fichier livré",
    unknown: "Mise à jour du projet",
    activityTitle: "HISTORIQUE DU PROJET",
    submittedShort: "Soumis",
    approvedShort: "Approuvé",
    workShort: "En cours",
    reviewShort: "Validation",
    completedShort: "Terminé",
    deliveredShort: "Livré",
  },
  en: {
    title: "PROJECT TRACKING",
    currentStatus: "CURRENT STATUS",
    progress: "PROJECT PROGRESS",
    loading: "Loading project activity...",
    error: "Unable to load project activity.",
    empty: "No activity has been recorded yet.",
    submitted: "Project submitted",
    approved: "Project approved",
    in_progress: "Work in progress",
    design_review: "Design ready for review",
    revisions: "Revisions requested",
    completed: "Project completed",
    delivered: "Final files delivered",
    statusChanged: "Project status updated",
    fileUploaded: "Deliverable uploaded",
    unknown: "Project update",
    activityTitle: "PROJECT HISTORY",
    submittedShort: "Submitted",
    approvedShort: "Approved",
    workShort: "In progress",
    reviewShort: "Review",
    completedShort: "Completed",
    deliveredShort: "Delivered",
  },
  ar: {
    title: "متابعة المشروع",
    currentStatus: "الحالة الحالية",
    progress: "تقدم المشروع",
    loading: "جارٍ تحميل سجل المشروع...",
    error: "تعذر تحميل سجل نشاط المشروع.",
    empty: "لا توجد أنشطة مسجلة حتى الآن.",
    submitted: "تم إرسال المشروع",
    approved: "تمت الموافقة على المشروع",
    in_progress: "العمل جارٍ على المشروع",
    design_review: "التصميم جاهز للمراجعة",
    revisions: "طُلبت تعديلات",
    completed: "اكتمل المشروع",
    delivered: "تم تسليم الملفات النهائية",
    statusChanged: "تم تحديث حالة المشروع",
    fileUploaded: "تم رفع ملف التسليم",
    unknown: "تحديث المشروع",
    activityTitle: "سجل المشروع",
    submittedShort: "تم الإرسال",
    approvedShort: "تمت الموافقة",
    workShort: "قيد التنفيذ",
    reviewShort: "المراجعة",
    completedShort: "مكتمل",
    deliveredShort: "تم التسليم",
  },
};

const statusEventLabels: Record<
  string,
  keyof typeof translations.en
> = {
  new: "submitted",
  approved: "approved",
  in_progress: "in_progress",
  design_review: "design_review",
  revisions: "revisions",
  completed: "completed",
  delivered: "delivered",
};

const progressStages: ProjectStatus[] = [
  "new",
  "approved",
  "in_progress",
  "design_review",
  "completed",
  "delivered",
];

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

    loadActivity(true);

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

  function getCurrentStatus(): ProjectStatus {
    const relevantActivities = activities
      .filter(
        (activity) =>
          activity.event_type === "project_submitted" ||
          activity.event_type === "status_changed"
      )
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );

    const latestActivity = relevantActivities[0];

    if (!latestActivity) return "new";

    if (latestActivity.event_type === "project_submitted") {
      return "new";
    }

    const newStatus = latestActivity.details?.newStatus;

    if (typeof newStatus === "string") {
      const normalized = newStatus.toLowerCase();

      if (normalized in statusEventLabels) {
        return normalized as ProjectStatus;
      }
    }

    return "new";
  }

  function getStageIndex(status: ProjectStatus) {
    if (status === "revisions") {
      return progressStages.indexOf("design_review");
    }

    return progressStages.indexOf(status);
  }

  function getStatusLabel(status: ProjectStatus) {
    const labelKey = statusEventLabels[status];
    return t[labelKey];
  }

  function getStageLabel(status: ProjectStatus) {
    const labels: Record<
      string,
      keyof typeof translations.en
    > = {
      new: "submittedShort",
      approved: "approvedShort",
      in_progress: "workShort",
      design_review: "reviewShort",
      completed: "completedShort",
      delivered: "deliveredShort",
    };

    return t[labels[status]];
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

  const currentStatus = getCurrentStatus();
  const currentStageIndex = getStageIndex(currentStatus);
  const progressPercentage =
    currentStageIndex >= 0
      ? Math.round(
          (currentStageIndex / (progressStages.length - 1)) * 100
        )
      : 0;

  return (
    <section
      className={`project-activity ${isArabic ? "activity-arabic" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
      lang={language}
    >
      {loading ? (
        <p className="activity-message">{t.loading}</p>
      ) : error ? (
        <p className="activity-message activity-error">{t.error}</p>
      ) : (
        <>
          <div className="activity-heading">
            <span className="activity-heading-icon">◷</span>
            <h4>{t.title}</h4>
          </div>

          {activities.length > 0 && (
            <>
              <div className="current-status">
                <div className="current-status-top">
                  <span className="current-status-label">
                    {t.currentStatus}
                  </span>

                  <span className="current-status-indicator">
                    <span className="status-live-dot" />
                    {getStatusLabel(currentStatus)}
                  </span>
                </div>

                <div className="progress-heading">
                  <span>{t.progress}</span>
                  <span className="progress-percentage">
                    {progressPercentage}%
                  </span>
                </div>

                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label={t.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPercentage}
                >
                  <div
                    className="progress-fill"
                    style={{
                      width: `${progressPercentage}%`,
                    }}
                  />
                </div>

                <div className="progress-stages">
                  {progressStages.map((stage, index) => {
                    const isComplete = index <= currentStageIndex;
                    const isCurrent = index === currentStageIndex;

                    return (
                      <div
                        className={`progress-stage ${
                          isComplete ? "stage-complete" : ""
                        } ${isCurrent ? "stage-current" : ""}`}
                        key={stage}
                      >
                        <span className="stage-marker">
                          {isComplete ? "✓" : ""}
                        </span>

                        <span className="stage-label">
                          {getStageLabel(stage)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {currentStatus === "revisions" && (
                  <p className="revision-notice">
                    {t.revisions}
                  </p>
                )}
              </div>

              <div className="activity-history-heading">
                <h4>{t.activityTitle}</h4>
              </div>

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
            </>
          )}

          {activities.length === 0 && (
            <p className="activity-message">{t.empty}</p>
          )}
        </>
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

        .activity-heading h4,
        .activity-history-heading h4 {
          color: #b69b70;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1.5px;
        }

        .current-status {
          padding: 19px;
          margin-bottom: 25px;
          background: #f5f4f0;
          border: 1px solid #dedbd3;
        }

        .current-status-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 23px;
        }

        .current-status-label,
        .progress-heading {
          color: #77766f;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1px;
        }

        .current-status-indicator {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #242521;
          font-size: 12px;
          font-weight: 600;
        }

        .status-live-dot {
          width: 8px;
          height: 8px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #b69b70;
        }

        .progress-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 10px;
        }

        .progress-percentage {
          color: #b69b70;
          font-size: 12px;
          font-weight: 600;
        }

        .progress-track {
          width: 100%;
          height: 5px;
          overflow: hidden;
          background: #dedbd3;
        }

        .progress-fill {
          height: 100%;
          background: #b69b70;
          transition: width 0.35s ease;
        }

        .progress-stages {
          display: flex;
          justify-content: space-between;
          gap: 5px;
          margin-top: 17px;
        }

        .progress-stage {
          display: flex;
          flex: 1;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          min-width: 0;
          text-align: center;
        }

        .stage-marker {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border: 1px solid #c9c6be;
          border-radius: 50%;
          background: #fff;
          color: #fff;
          font-size: 10px;
          font-weight: 600;
        }

        .stage-complete .stage-marker {
          border-color: #b69b70;
          background: #b69b70;
        }

        .stage-current .stage-marker {
          outline: 3px solid rgba(182, 155, 112, 0.2);
        }

        .stage-label {
          color: #77766f;
          font-size: 9px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .stage-complete .stage-label {
          color: #242521;
          font-weight: 600;
        }

        .revision-notice {
          margin-top: 18px;
          padding-top: 12px;
          border-top: 1px solid #dedbd3;
          color: #77766f;
          font-size: 11px;
          line-height: 1.6;
        }

        .activity-history-heading {
          margin-bottom: 18px;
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
          .current-status {
            padding: 15px;
          }

          .progress-stages {
            gap: 2px;
          }

          .stage-label {
            font-size: 8px;
          }

          .stage-marker {
            width: 18px;
            height: 18px;
          }

          .activity-content time {
            font-size: 10px;
          }
        }
      `}</style>
    </section>
  );
}
