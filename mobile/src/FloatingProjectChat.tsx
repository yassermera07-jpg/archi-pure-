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

type Props = {
  session: Session | null;
  userRole: UserRole | null;
  roleChecking: boolean;
  roleError: boolean;
  language: Language;
  onLanguageChange: (language: Language) => void;
};

const API_BASE = import.meta.env.DEV ? "http://localhost:3000" : "https://archi-pure.vercel.app";

const labels = {
  en: {
    open: "Project chat",
    close: "Close chat",
    choose: "Choose a project",
    subtitle: "Continue your conversation with Archi Pure.",
    loading: "Loading your projects...",
    empty: "No projects are available for chat yet.",
    back: "All projects",
  },
  fr: {
    open: "Discussion projet",
    close: "Fermer la discussion",
    choose: "Choisissez un projet",
    subtitle: "Continuez votre conversation avec Archi Pure.",
    loading: "Chargement de vos projets...",
    empty: "Aucun projet n’est encore disponible pour la discussion.",
    back: "Tous les projets",
  },
  ar: {
    open: "محادثة المشروع",
    close: "إغلاق المحادثة",
    choose: "اختر مشروعاً",
    subtitle: "تابع محادثتك مع Archi Pure.",
    loading: "جارٍ تحميل مشاريعك...",
    empty: "لا توجد مشاريع متاحة للمحادثة حالياً.",
    back: "كل المشاريع",
  },
};

export default function FloatingProjectChat({
  session,
  userRole,
  roleChecking,
  roleError,
  language,
  onLanguageChange,
}: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [loadError, setLoadError] = useState(false);

  const isArabic = language === "ar";
  const t = labels[language];

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      if (!session || roleChecking || !userRole || roleError) {
        setProjects([]);
        setIsOpen(false);
        setSelectedProject(null);
        return;
      }

      setLoading(true);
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
        if (active) setLoading(false);
      }
    }

    void loadProjects();

    return () => {
      active = false;
    };
  }, [session?.access_token, session?.user.id, userRole, roleChecking, roleError]);

  if (!session || roleChecking || !userRole || roleError || projects.length === 0) {
    return null;
  }

  function getProjectName(project: Project) {
    return project.project_name?.trim() || "Architecture project";
  }

  return (
    <div
      className={`floating-chat-root ${isArabic ? "is-rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {isOpen && (
        <section className="floating-chat-panel" aria-label={t.open}>
          <button
            type="button"
            className="floating-chat-close"
            onClick={() => {
              setIsOpen(false);
              setSelectedProject(null);
            }}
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
                  {projects.map((project) => (
                    <button
                      type="button"
                      className="floating-chat-project"
                      key={project.id}
                      onClick={() => setSelectedProject(project)}
                    >
                      <span className="floating-chat-project-icon">↗</span>
                      <span className="floating-chat-project-name">
                        {getProjectName(project)}
                      </span>
                      <span className="floating-chat-project-arrow">→</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      <button
        type="button"
        className={`floating-chat-bubble ${isOpen ? "is-open" : ""}`}
        onClick={() => setIsOpen((current) => !current)}
        aria-label={isOpen ? t.close : t.open}
        title={isOpen ? t.close : t.open}
      >
        {isOpen ? (
          <span className="floating-chat-bubble-close">×</span>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.5A7.5 7.5 0 1 1 20 11.5Z" />
            <path d="M8 11.5h.01M12 11.5h.01M16 11.5h.01" />
          </svg>
        )}
        <span className="floating-chat-bubble-label">{t.open}</span>
      </button>
    </div>
  );
}
