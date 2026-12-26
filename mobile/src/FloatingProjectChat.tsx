
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import ProjectChat from "./ProjectChat";
import "./FloatingProjectChat.css";

type Language = "en" | "fr" | "ar";
type UserRole = "admin" | "client";

type Project = {
  id: string;
  project_name?: string | null;
  project_details?: string | null;
  full_name?: string | null;
  email?: string | null;
};

type MessageStatus = {
  id: string;
  project_id: string;
  sender_id: string;
  read_at: string | null;
};

type Props = {
  session: Session | null;
  userRole: UserRole | null;
  roleChecking: boolean;
  roleError: boolean;
  language: Language;
  onLanguageChange: (language: Language) => void;
  notificationProjectId?: string | null;
  onNotificationProjectHandled?: () => void;
  onBackHandlerChange?: (handler: (() => boolean) | null) => void;
};

const API_BASE = import.meta.env.DEV
  ? "http://localhost:3000"
  : "https://archi-pure.vercel.app";

const labels = {
  en: {
    open: "Project chat",
    close: "Close chat",
    choose: "Choose a project",
    subtitle: "Continue your conversation with Archi Pure.",
    loading: "Loading your projects...",
    empty: "No projects are available for chat yet.",
    back: "All projects",
    unread: "unread",
    unreadMessages: "unread messages",
  },
  fr: {
    open: "Discussion projet",
    close: "Fermer la discussion",
    choose: "Choisissez un projet",
    subtitle: "Continuez votre conversation avec Archi Pure.",
    loading: "Chargement de vos projets...",
    empty: "Aucun projet n’est encore disponible pour la discussion.",
    back: "Tous les projets",
    unread: "non lus",
    unreadMessages: "messages non lus",
  },
  ar: {
    open: "محادثة المشروع",
    close: "إغلاق المحادثة",
    choose: "اختر مشروعاً",
    subtitle: "تابع محادثتك مع Archi Pure.",
    loading: "جارٍ تحميل مشاريعك...",
    empty: "لا توجد مشاريع متاحة للمحادثة حالياً.",
    back: "كل المشاريع",
    unread: "غير مقروءة",
    unreadMessages: "رسائل غير مقروءة",
  },
};

export default function FloatingProjectChat({
  session,
  userRole,
  roleChecking,
  roleError,
  language,
  onLanguageChange,
  notificationProjectId,
  onNotificationProjectHandled,
  onBackHandlerChange,
}: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState<MessageStatus[]>([]);

  const isArabic = language === "ar";
  const t = labels[language];
  const unreadCount = unreadMessages.length;

  function getUnreadCount(projectId: string) {
    return unreadMessages.filter(
      (message) => message.project_id === projectId
    ).length;
  }

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      if (!session || roleChecking || !userRole || roleError) {
        setProjects([]);
        setUnreadMessages([]);
        setIsOpen(false);
        setSelectedProject(null);
        return;
      }

      setLoading(true);
      setProjectsLoaded(false);
      setLoadError(false);

      try {
        let resultProjects: Project[] = [];

        if (userRole === "admin") {
          const response = await fetch(`${API_BASE}/api/admin`, {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          });

          if (!response.ok) {
            throw new Error("Unable to load admin projects.");
          }

          const result = await response.json();
          resultProjects = Array.isArray(result.projects)
            ? result.projects
            : [];
        } else {
          const { data, error } = await supabase
            .from("project_submissions")
            .select("id, project_name, project_details, full_name, email")
            .eq("user_id", session.user.id)
            .order("created_at", { ascending: false });

          if (error) throw error;
          resultProjects = (data ?? []) as Project[];
        }

        if (active) {
          setProjects(resultProjects);

          if (resultProjects.length === 0) {
            setIsOpen(false);
            setSelectedProject(null);
          }
        }
      } catch (error) {
        console.error("Floating project chat loading error:", error);
        if (active) {
          setProjects([]);
          setLoadError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
          setProjectsLoaded(true);
        }
      }
    }

    void loadProjects();

    return () => {
      active = false;
    };
  }, [
    session?.access_token,
    session?.user.id,
    userRole,
    roleChecking,
    roleError,
  ]);

  // Open the exact project conversation requested by an admin notification.
  useEffect(() => {
    if (!notificationProjectId || loading || !projectsLoaded) return;

    const project = projects.find(
      (item) => item.id === notificationProjectId
    );

    if (project) {
      setSelectedProject(project);
      setIsOpen(true);
    } else {
      console.warn(
        "Notification project was not found in the floating chat list:",
        notificationProjectId
      );
    }

    onNotificationProjectHandled?.();
  }, [
    notificationProjectId,
    loading,
    projectsLoaded,
    projects,
    onNotificationProjectHandled,
  ]);

  // Track unread messages with their project IDs.
  useEffect(() => {
    if (!session?.user.id || projects.length === 0) {
      setUnreadMessages([]);
      return;
    }

    let active = true;
    const projectIds = projects.map((project) => project.id);

    async function loadUnreadMessages() {
      const { data, error } = await supabase
        .from("project_messages")
        .select("id, project_id, sender_id, read_at")
        .in("project_id", projectIds)
        .is("read_at", null)
        .neq("sender_id", session!.user.id);

      if (error) {
        console.error("Unread project messages loading error:", error);
        return;
      }

      if (active) {
        setUnreadMessages((data ?? []) as MessageStatus[]);
      }
    }

    void loadUnreadMessages();

    const channels = projectIds.map((projectId) =>
      supabase
        .channel(`floating-chat-unread-${projectId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "project_messages",
            filter: `project_id=eq.${projectId}`,
          },
          (payload) => {
            const message = payload.new as MessageStatus;

            if (
              message.sender_id === session.user.id ||
              message.read_at
            ) {
              return;
            }

            setUnreadMessages((previous) =>
              previous.some((item) => item.id === message.id)
                ? previous
                : [...previous, message]
            );
          }
        )
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "project_messages",
            filter: `project_id=eq.${projectId}`,
          },
          (payload) => {
            const message = payload.new as MessageStatus;

            setUnreadMessages((previous) => {
              if (
                message.sender_id !== session.user.id &&
                !message.read_at
              ) {
                return previous.some((item) => item.id === message.id)
                  ? previous
                  : [...previous, message];
              }

              return previous.filter((item) => item.id !== message.id);
            });
          }
        )
        .subscribe()
    );

    return () => {
      active = false;
      channels.forEach((channel) => {
        void supabase.removeChannel(channel);
      });
    };
  }, [projects, session?.user.id]);

  // Lock the page and register the floating chat's Back behavior.
  useEffect(() => {
    if (!isOpen) {
      onBackHandlerChange?.(null);
      return;
    }

    document.body.classList.add("floating-chat-fullscreen-open");

    const handleBack = () => {
      if (selectedProject) {
        setSelectedProject(null);
        return true;
      }

      setIsOpen(false);
      return true;
    };

    onBackHandlerChange?.(handleBack);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setSelectedProject(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      onBackHandlerChange?.(null);
      document.body.classList.remove("floating-chat-fullscreen-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, selectedProject, onBackHandlerChange]);

  if (
    !session ||
    roleChecking ||
    !userRole ||
    roleError ||
    projects.length === 0
  ) {
    return null;
  }

  function getProjectName(project: Project) {
    return project.project_name?.trim() || "Architecture project";
  }

  function closeChat() {
    setIsOpen(false);
    setSelectedProject(null);
  }

  return (
    <div
      className={`floating-chat-root ${isArabic ? "is-rtl" : ""} ${
        isOpen ? "is-fullscreen" : ""
      }`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {isOpen && (
        <section className="floating-chat-panel" aria-label={t.open}>
          <button
            type="button"
            className="floating-chat-close"
            onClick={closeChat}
            aria-label={t.close}
          >
            ×
          </button>

          {selectedProject ? (
            <ProjectChat
              projectId={selectedProject.id}
              projectName={getProjectName(selectedProject)}
              language={language}
              onLanguageChange={onLanguageChange}
              showLanguageSelector={false}
              onBack={() => setSelectedProject(null)}
            />
          ) : (
            <div className="floating-chat-picker">
              <div className="floating-chat-picker-heading">
                <span className="floating-chat-kicker">ARCHI PURE</span>
                <h2>{t.choose}</h2>
                <p>{t.subtitle}</p>
              </div>

              {loading ? (
                <p className="floating-chat-message">{t.loading}</p>
              ) : loadError ? (
                <p className="floating-chat-message">{t.empty}</p>
              ) : projects.length === 0 ? (
                <p className="floating-chat-message">{t.empty}</p>
              ) : (
                <div className="floating-chat-project-list">
                  {projects.map((project) => {
                    const projectUnread = getUnreadCount(project.id);

                    return (
                      <button
                        type="button"
                        className={`floating-chat-project ${
                          projectUnread > 0 ? "has-unread" : ""
                        }`}
                        key={project.id}
                        onClick={() => setSelectedProject(project)}
                      >
                        <span className="floating-chat-project-icon">↗</span>
                        <span className="floating-chat-project-name">
                          {getProjectName(project)}
                        </span>

                        {projectUnread > 0 && (
                          <span
                            className="floating-chat-project-unread"
                            aria-label={`${projectUnread} ${t.unreadMessages}`}
                            title={`${projectUnread} ${t.unreadMessages}`}
                          >
                            {projectUnread > 99 ? "99+" : projectUnread}
                          </span>
                        )}

                        <span className="floating-chat-project-arrow">→</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {!isOpen && (
        <button
          type="button"
          className="floating-chat-bubble"
          onClick={() => setIsOpen(true)}
          aria-label={t.open}
          title={t.open}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.5A7.5 7.5 0 1 1 20 11.5Z" />
            <path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" />
          </svg>
          <span className="floating-chat-bubble-label">{t.open}</span>
          {unreadCount > 0 && (
            <span className="floating-chat-unread-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
