
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { supabase } from "./supabase";
import ProjectChat from "./ProjectChat";
import NotificationsBell from "./NotificationsBell";
import "./PublicSite.css";

type Language = "en" | "fr" | "ar";
type PublicPage = "home" | "services" | "projects" | "about" | "contact";

type Project = {
  id: string;
  created_at: string;
  status: string | null;
  project_details: {
    projectType?: string;
    location?: string;
    budget?: string;
    description?: string;
  } | null;
  deliverable_paths: string[] | null;
};

type DashboardProps = {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onSignOut: () => void;
  onHome: () => void;
  onPublicNavigate: (page: PublicPage) => void;
  onSubmitProject: () => void;
  onNavigate?: (link: string) => void;
  notificationProjectId?: string | null;
  onNotificationProjectHandled?: () => void;
  onBackHandlerChange?: (handler: (() => boolean) | null) => void;
};

const LOGO_PATH = "/archi-pure-logo.jpg.png";

const translations = {
  en: {
    eyebrow: "CLIENT SPACE",
    welcome: "Welcome back",
    subtitle: "Your architectural projects, all in one place.",
    overview: "PROJECT OVERVIEW",
    total: "Total projects",
    active: "Active projects",
    completed: "Completed",
    projects: "Your projects",
    noProjects: "No projects yet",
    noProjectsText: "Your submitted projects will appear here.",
    project: "Project",
    location: "Location",
    budget: "Budget",
    submitted: "Submitted",
    description: "Description",
    signOut: "Sign out",
    home: "Home",
    loading: "Loading your projects...",
    error: "Unable to load your projects. Please try again.",
    retry: "Try again",
    new: "New request",
    approved: "Approved",
    in_progress: "In progress",
    design_review: "Design review",
    revisions: "Revisions",
    completedStatus: "Completed",
    delivered: "Delivered",
    unknown: "Pending",
    openChat: "Open conversation",
    projectNumber: "PROJECT",
    navHome: "Home",
    navServices: "Services",
    navProjects: "Projects",
    navAbout: "About",
    navContact: "Contact",
  },
  fr: {
    eyebrow: "ESPACE CLIENT",
    welcome: "Bienvenue",
    subtitle: "Tous vos projets architecturaux au même endroit.",
    overview: "APERÇU DES PROJETS",
    total: "Total des projets",
    active: "Projets en cours",
    completed: "Terminés",
    projects: "Vos projets",
    noProjects: "Aucun projet pour le moment",
    noProjectsText: "Vos projets soumis apparaîtront ici.",
    project: "Projet",
    location: "Emplacement",
    budget: "Budget",
    submitted: "Date de demande",
    description: "Description",
    signOut: "Déconnexion",
    home: "Accueil",
    loading: "Chargement de vos projets...",
    error: "Impossible de charger vos projets. Veuillez réessayer.",
    retry: "Réessayer",
    new: "Nouvelle demande",
    approved: "Approuvé",
    in_progress: "En cours",
    design_review: "Revue du design",
    revisions: "Modifications",
    completedStatus: "Terminé",
    delivered: "Livré",
    unknown: "En attente",
    openChat: "Ouvrir la conversation",
    projectNumber: "PROJET",
    navHome: "Accueil",
    navServices: "Services",
    navProjects: "Projets",
    navAbout: "À propos",
    navContact: "Contact",
  },
  ar: {
    eyebrow: "مساحة العميل",
    welcome: "مرحباً بعودتك",
    subtitle: "جميع مشاريعك المعمارية في مكان واحد.",
    overview: "نظرة عامة على المشاريع",
    total: "إجمالي المشاريع",
    active: "المشاريع النشطة",
    completed: "المشاريع المكتملة",
    projects: "مشاريعك",
    noProjects: "لا توجد مشاريع حالياً",
    noProjectsText: "ستظهر مشاريعك المقدمة هنا.",
    project: "المشروع",
    location: "الموقع",
    budget: "الميزانية",
    submitted: "تاريخ الإرسال",
    description: "الوصف",
    signOut: "تسجيل الخروج",
    home: "الرئيسية",
    loading: "جارٍ تحميل مشاريعك...",
    error: "تعذر تحميل المشاريع. يرجى المحاولة مرة أخرى.",
    retry: "إعادة المحاولة",
    new: "طلب جديد",
    approved: "تمت الموافقة",
    in_progress: "قيد التنفيذ",
    design_review: "مراجعة التصميم",
    revisions: "التعديلات",
    completedStatus: "مكتمل",
    delivered: "تم التسليم",
    unknown: "قيد الانتظار",
    openChat: "فتح المحادثة",
    projectNumber: "المشروع",
    navHome: "الرئيسية",
    navServices: "الخدمات",
    navProjects: "المشاريع",
    navAbout: "من نحن",
    navContact: "اتصل بنا",
  },
};

export default function Dashboard({
  language,
  onLanguageChange,
  onSignOut,
  onPublicNavigate,
  onNavigate,
  notificationProjectId,
  onNotificationProjectHandled,
  onBackHandlerChange,
}: DashboardProps) {
  const t = translations[language];
  const isArabic = language === "ar";

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  useEffect(() => {
    if (!selectedProject) {
      onBackHandlerChange?.(null);
      return;
    }

    const handleBack = () => {
      setSelectedProject(null);
      return true;
    };

    onBackHandlerChange?.(handleBack);

    return () => {
      onBackHandlerChange?.(null);
    };
  }, [selectedProject, onBackHandlerChange]);

  async function loadProjects() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("No authenticated user.");

      const { data, error: projectsError } = await supabase
        .from("project_submissions")
        .select(
          "id, created_at, status, project_details, deliverable_paths"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (projectsError) throw projectsError;

      setProjects((data ?? []) as Project[]);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  useEffect(() => {
    if (loading || !notificationProjectId) return;
    const project = projects.find((item) => item.id === notificationProjectId);
    if (project) setSelectedProject(project);
    onNotificationProjectHandled?.();
  }, [loading, notificationProjectId, projects, onNotificationProjectHandled]);

  const activeProjects = projects.filter((project) =>
    ["approved", "in_progress", "design_review", "revisions"].includes(
      project.status ?? ""
    )
  );

  const completedProjects = projects.filter((project) =>
    ["completed", "delivered"].includes(project.status ?? "")
  );

  function statusLabel(status: string | null) {
    switch (status) {
      case "new":
        return t.new;
      case "approved":
        return t.approved;
      case "in_progress":
        return t.in_progress;
      case "design_review":
        return t.design_review;
      case "revisions":
        return t.revisions;
      case "completed":
        return t.completedStatus;
      case "delivered":
        return t.delivered;
      default:
        return t.unknown;
    }
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat(
      language === "ar" ? "ar" : language === "fr" ? "fr-FR" : "en-US",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    ).format(new Date(date));
  }

  function DashboardActions() {
    return (
      <div className="dashboard-header-actions">
        <NotificationsBell language={language} onNavigate={onNavigate} />

        <select
          className="shared-language-select"
          value={language}
          onChange={(event) =>
            onLanguageChange(event.target.value as Language)
          }
          aria-label="Select language"
        >
          <option value="en">EN</option>
          <option value="fr">FR</option>
          <option value="ar">AR</option>
        </select>

        <button
          type="button"
          className="dashboard-signout"
          onClick={onSignOut}
        >
          {t.signOut}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    );
  }

  function BottomNavigation() {
    const navStyle = {
      "--public-bg": "#f5f4f0",
      "--public-dark": "#242521",
      "--public-gold": "#b69b70",
      "--public-muted": "#77766f",
      "--public-line": "#dedbd3",
    } as CSSProperties;

    return (
      <nav
        className="public-bottom-nav"
        aria-label="Main navigation"
        dir={isArabic ? "rtl" : "ltr"}
        style={navStyle}
      >
        <button
          type="button"
          className="public-nav-item"
          onClick={() => onPublicNavigate("home")}
        >
          <span className="public-nav-symbol nav-symbol-1" aria-hidden="true" />
          <span>{t.navHome}</span>
        </button>

        <button
          type="button"
          className="public-nav-item"
          onClick={() => onPublicNavigate("services")}
        >
          <span className="public-nav-symbol nav-symbol-2" aria-hidden="true" />
          <span>{t.navServices}</span>
        </button>

        <button
          type="button"
          className="public-nav-item"
          onClick={() => onPublicNavigate("projects")}
        >
          <span className="public-nav-symbol nav-symbol-3" aria-hidden="true" />
          <span>{t.navProjects}</span>
        </button>

        <button
          type="button"
          className="public-nav-item"
          onClick={() => onPublicNavigate("about")}
        >
          <span className="public-nav-symbol nav-symbol-4" aria-hidden="true" />
          <span>{t.navAbout}</span>
        </button>

        <button
          type="button"
          className="public-nav-item"
          onClick={() => onPublicNavigate("contact")}
        >
          <span className="public-nav-symbol nav-symbol-5" aria-hidden="true" />
          <span>{t.navContact}</span>
        </button>
      </nav>
    );
  }

  function DashboardHeader() {
    return (
      <header className="dashboard-header">
        <a
          className="dashboard-brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            onPublicNavigate("home");
          }}
        >
          <img src={LOGO_PATH} alt="Archi Pure" />
        </a>

        <DashboardActions />
      </header>
    );
  }

  if (selectedProject) {
    const projectName =
      selectedProject.project_details?.projectType || t.project;

    return (
      <main
        className={`dashboard ${isArabic ? "rtl" : ""}`}
        dir={isArabic ? "rtl" : "ltr"}
      >
        <DashboardHeader />

        <ProjectChat
          projectId={selectedProject.id}
          projectName={projectName}
          language={language}
          onLanguageChange={onLanguageChange}
          onBack={() => setSelectedProject(null)}
        />

        <BottomNavigation />
      </main>
    );
  }

  return (
    <main
      className={`dashboard ${isArabic ? "rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <DashboardHeader />

      <section className="dashboard-content">
        <div className="dashboard-welcome">
          <span className="eyebrow">{t.eyebrow}</span>
          <h1>{t.welcome}</h1>
          <p>{t.subtitle}</p>
        </div>

        <section className="dashboard-overview">
          <div className="dashboard-overview-heading">
            <span className="eyebrow">{t.overview}</span>
          </div>

          <div className="dashboard-stats">
            <article className="dashboard-stat">
              <span>{t.total}</span>
              <strong>{projects.length}</strong>
            </article>

            <article className="dashboard-stat">
              <span>{t.active}</span>
              <strong>{activeProjects.length}</strong>
            </article>

            <article className="dashboard-stat">
              <span>{t.completed}</span>
              <strong>{completedProjects.length}</strong>
            </article>
          </div>
        </section>

        <section className="dashboard-projects">
          <div className="dashboard-section-heading">
            <div>
              <span className="eyebrow">{t.eyebrow}</span>
              <h2>{t.projects}</h2>
            </div>

            {!loading && !error && projects.length > 0 && (
              <span className="dashboard-project-count">
                {projects.length.toString().padStart(2, "0")}
              </span>
            )}
          </div>

          {loading && (
            <div className="dashboard-message">
              <span className="dashboard-loading-indicator" />
              <p>{t.loading}</p>
            </div>
          )}

          {!loading && error && (
            <div className="dashboard-message">
              <p>{error}</p>
              <button
                type="button"
                className="dashboard-retry"
                onClick={loadProjects}
              >
                {t.retry}
              </button>
            </div>
          )}

          {!loading && !error && projects.length === 0 && (
            <div className="dashboard-empty">
              <img
                src={LOGO_PATH}
                alt="Archi Pure"
                style={{
                  display: "block",
                  width: "110px",
                  height: "auto",
                  maxHeight: "85px",
                  objectFit: "contain",
                  margin: "0 auto 20px",
                }}
              />

              <h3>{t.noProjects}</h3>
              <p>{t.noProjectsText}</p>
            </div>
          )}

          {!loading && !error && projects.length > 0 && (
            <div className="dashboard-project-list">
              {projects.map((project, index) => {
                const details = project.project_details ?? {};

                return (
                  <article
                    className="dashboard-project-card"
                    key={project.id}
                  >
                    <div className="dashboard-project-top">
                      <div className="dashboard-project-heading">
                        <span className="dashboard-project-label">
                          {t.projectNumber}{" "}
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <h3>{details.projectType || t.project}</h3>
                      </div>

                      <span
                        className={`dashboard-status status-${project.status ?? "unknown"}`}
                      >
                        <span className="dashboard-status-dot" />
                        {statusLabel(project.status)}
                      </span>
                    </div>

                    <div className="dashboard-project-details">
                      {details.location && (
                        <div>
                          <span>{t.location}</span>
                          <strong>{details.location}</strong>
                        </div>
                      )}

                      {details.budget && (
                        <div>
                          <span>{t.budget}</span>
                          <strong>{details.budget}</strong>
                        </div>
                      )}

                      <div>
                        <span>{t.submitted}</span>
                        <strong>{formatDate(project.created_at)}</strong>
                      </div>
                    </div>

                    {details.description && (
                      <div className="dashboard-project-description">
                        <span>{t.description}</span>
                        <p>{details.description}</p>
                      </div>
                    )}

                    <button
                      type="button"
                      className="dashboard-open-chat"
                      onClick={() => setSelectedProject(project)}
                    >
                      <span>{t.openChat}</span>
                      <span className="dashboard-chat-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          ARCHI PURE <span>—</span> ARCHITECTURE & DESIGN
        </footer>
      </section>

      <BottomNavigation />
    </main>
  );
}
