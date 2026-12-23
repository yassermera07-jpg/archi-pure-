
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import ProjectChat from "./ProjectChat";
import NotificationsBell from "../components/NotificationsBell";
import ProjectActivityTimeline from "../components/ProjectActivityTimeline";

type Language = "fr" | "en" | "ar";

type Service =
  | "3d_modelling"
  | "interior_rendering"
  | "exterior_rendering"
  | "animation";

type ProjectDetails = {
  projectType?: string;
  location?: string;
  budget?: string;
  description?: string;
  services?: Service[];
};

type Project = {
  id: string;
  project_name: string | null;
  created_at: string;
  status: string | null;
  project_details: ProjectDetails | null;
  deliverable_paths: string[] | null;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const translations = {
  fr: {
    eyebrow: "ESPACE CLIENT",
    title: "Bienvenue dans",
    titleAccent: "votre espace.",
    description:
      "Retrouvez vos projets architecturaux, suivez leur avancement et consultez leurs mises à jour.",
    overview: "VUE D'ENSEMBLE",
    total: "Total des projets",
    active: "En cours",
    completed: "Terminés",
    projectsLabel: "VOS PROJETS",
    projectsTitle: "Vos projets.",
    projectsDescription:
      "Consultez les détails et suivez l'évolution de vos demandes.",
    noProjects: "Aucun projet pour le moment.",
    noProjectsDescription:
      "Votre prochain projet architectural commence ici.",
    newProject: "Soumettre un projet",
    project: "Projet",
    location: "Localisation",
    budget: "Budget",
    submitted: "Date de soumission",
    status: "Statut",
    details: "Description",
    services: "SERVICES DEMANDÉS",
    service3d: "Modélisation 3D",
    serviceInterior: "Rendu intérieur",
    serviceExterior: "Rendu extérieur",
    serviceAnimation: "Animation architecturale",
    account: "MON COMPTE",
    logout: "Déconnexion",
    loading: "Chargement de votre espace...",
    error: "Une erreur est survenue lors du chargement de vos projets.",
    new: "Nouvelle demande",
    approved: "Demande approuvée",
    progress: "En cours",
    review: "Validation du design",
    revisions: "Modifications",
    finished: "Terminé",
    delivered: "Livré",
    unknown: "Statut en attente",
    backHome: "Retour à l'accueil",
    copyright: "© 2026 ARCHI PURE. Tous droits réservés.",
    accountInfo: "Connecté en tant que",
    deliverables: "FICHIERS LIVRÉS",
    noDeliverables: "Aucun fichier disponible pour le moment.",
    viewFile: "Voir",
    downloadFile: "Télécharger",
    fileError: "Impossible d'ouvrir ce fichier.",
    openingFile: "Ouverture...",
  },

  en: {
    eyebrow: "CLIENT PORTAL",
    title: "Welcome to",
    titleAccent: "your workspace.",
    description:
      "Access your architectural projects, follow their progress and stay updated at every stage.",
    overview: "OVERVIEW",
    total: "Total projects",
    active: "In progress",
    completed: "Completed",
    projectsLabel: "YOUR PROJECTS",
    projectsTitle: "Your projects.",
    projectsDescription:
      "View your project details and follow the progress of your requests.",
    noProjects: "No projects yet.",
    noProjectsDescription:
      "Your next architectural project starts here.",
    newProject: "Submit a project",
    project: "Project",
    location: "Location",
    budget: "Budget",
    submitted: "Submission date",
    status: "Status",
    details: "Description",
    services: "REQUESTED SERVICES",
    service3d: "3D Modelling",
    serviceInterior: "Interior Rendering",
    serviceExterior: "Exterior Rendering",
    serviceAnimation: "Architectural Animation",
    account: "MY ACCOUNT",
    logout: "Log out",
    loading: "Loading your workspace...",
    error: "Something went wrong while loading your projects.",
    new: "New request",
    approved: "Request approved",
    progress: "In progress",
    review: "Design review",
    revisions: "Revisions",
    finished: "Completed",
    delivered: "Delivered",
    unknown: "Status pending",
    backHome: "Back to homepage",
    copyright: "© 2026 ARCHI PURE. All rights reserved.",
    accountInfo: "Signed in as",
    deliverables: "PROJECT DELIVERABLES",
    noDeliverables: "No files available yet.",
    viewFile: "View",
    downloadFile: "Download",
    fileError: "Unable to open this file.",
    openingFile: "Opening...",
  },

  ar: {
    eyebrow: "مساحة العملاء",
    title: "مرحباً بك في",
    titleAccent: "مساحتك الخاصة.",
    description:
      "تابع مشاريعك المعمارية واطلع على تفاصيلها وتحديثات مراحل العمل.",
    overview: "نظرة عامة",
    total: "إجمالي المشاريع",
    active: "قيد التنفيذ",
    completed: "المشاريع المكتملة",
    projectsLabel: "مشاريعك",
    projectsTitle: "مشاريعك.",
    projectsDescription:
      "اطلع على تفاصيل مشاريعك وتابع تقدم طلباتك.",
    noProjects: "لا توجد مشاريع حتى الآن.",
    noProjectsDescription: "مشروعك المعماري القادم يبدأ من هنا.",
    newProject: "إرسال مشروع جديد",
    project: "المشروع",
    location: "الموقع",
    budget: "الميزانية",
    submitted: "تاريخ الإرسال",
    status: "الحالة",
    details: "الوصف",
    services: "الخدمات المطلوبة",
    service3d: "النمذجة ثلاثية الأبعاد",
    serviceInterior: "التصميم الداخلي الواقعي",
    serviceExterior: "التصميم الخارجي الواقعي",
    serviceAnimation: "الرسوم المتحركة المعمارية",
    account: "حسابي",
    logout: "تسجيل الخروج",
    loading: "جارٍ تحميل مساحتك...",
    error: "حدث خطأ أثناء تحميل مشاريعك.",
    new: "طلب جديد",
    approved: "تمت الموافقة",
    progress: "قيد التنفيذ",
    review: "مراجعة التصميم",
    revisions: "التعديلات",
    finished: "مكتمل",
    delivered: "تم التسليم",
    unknown: "الحالة قيد الانتظار",
    backHome: "العودة إلى الرئيسية",
    copyright: "© 2026 ARCHI PURE. جميع الحقوق محفوظة.",
    accountInfo: "تم تسجيل الدخول باسم",
    deliverables: "الملفات المُسلَّمة",
    noDeliverables: "لا توجد ملفات متاحة حالياً.",
    viewFile: "عرض",
    downloadFile: "تحميل",
    fileError: "تعذر فتح هذا الملف.",
    openingFile: "جارٍ الفتح...",
  },
};

export default function Dashboard() {
  const router = useRouter();

  const [language, setLanguage] = useState<Language>("fr");
  const [projects, setProjects] = useState<Project[]>([]);
  const [userEmail, setUserEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openingFile, setOpeningFile] = useState("");
  const [highlightedProjectId, setHighlightedProjectId] = useState("");

  const t = translations[language];
  const isArabic = language === "ar";

  useEffect(() => {
    const savedLanguage = localStorage.getItem("archviz-language");

    if (
      savedLanguage === "fr" ||
      savedLanguage === "en" ||
      savedLanguage === "ar"
    ) {
      setLanguage(savedLanguage);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (userError || !user) {
        router.replace("/login");
        return;
      }

      const { data: adminRecord, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (adminError) {
        console.error("Admin check error:", adminError);
        setError(t.error);
        setLoading(false);
        return;
      }

      if (adminRecord) {
        router.replace("/admin");
        return;
      }

      setUserEmail(user.email || "");
      setUserId(user.id);

      const { data, error: projectsError } = await supabase
        .from("project_submissions")
        .select(
          "id, project_name, created_at, status, project_details, deliverable_paths"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (projectsError) {
        console.error("Dashboard error:", projectsError);
        setError(t.error);
        setLoading(false);
        return;
      }

      setProjects((data || []) as Project[]);
      setLoading(false);
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [router, t.error]);

  // Automatically refresh project status and deliverables.
  useEffect(() => {
    if (!userId) return;

    let active = true;
    let fetching = false;

    const refreshProjects = async () => {
      if (fetching || document.visibilityState === "hidden") return;

      fetching = true;

      try {
        const { data, error: refreshError } = await supabase
          .from("project_submissions")
          .select(
            "id, project_name, created_at, status, project_details, deliverable_paths"
          )
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (!active) return;

        if (refreshError) {
          console.error("Project refresh error:", refreshError);
          return;
        }

        setProjects((data || []) as Project[]);
      } catch (refreshError) {
        console.error("Project refresh error:", refreshError);
      } finally {
        fetching = false;
      }
    };

    const interval = window.setInterval(refreshProjects, 5000);

    window.addEventListener("focus", refreshProjects);

    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshProjects);
    };
  }, [userId]);

  // Open and highlight projects from notification clicks or dashboard links.
  useEffect(() => {
    if (loading || error || projects.length === 0) return;

    let highlightTimeout: number | undefined;
    let scrollTimeout: number | undefined;

    const focusProject = (projectId: string) => {
      const projectExists = projects.some(
        (project) => project.id === projectId
      );

      if (!projectExists) return;

      setHighlightedProjectId(projectId);

      if (scrollTimeout) {
        window.clearTimeout(scrollTimeout);
      }

      if (highlightTimeout) {
        window.clearTimeout(highlightTimeout);
      }

      scrollTimeout = window.setTimeout(() => {
        const projectElement = document.getElementById(
          `client-project-${projectId}`
        );

        if (projectElement) {
          projectElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }, 200);

      highlightTimeout = window.setTimeout(() => {
        setHighlightedProjectId("");
      }, 6500);
    };

    const handleOpenProjectDetails = (event: Event) => {
      const customEvent = event as CustomEvent<{
        projectId?: string;
      }>;

      const projectId = customEvent.detail?.projectId;

      if (projectId) {
        focusProject(projectId);
      }
    };

    window.addEventListener(
      "open-project-details",
      handleOpenProjectDetails
    );

    const params = new URLSearchParams(window.location.search);
    const projectId = params.get("openProject");

    if (projectId) {
      const projectExists = projects.some(
        (project) => project.id === projectId
      );

      if (projectExists) {
        focusProject(projectId);
      }

      params.delete("openProject");

      const remainingQuery = params.toString();

      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}${
          remainingQuery ? `?${remainingQuery}` : ""
        }${window.location.hash}`
      );
    }

    return () => {
      window.removeEventListener(
        "open-project-details",
        handleOpenProjectDetails
      );

      if (scrollTimeout) {
        window.clearTimeout(scrollTimeout);
      }

      if (highlightTimeout) {
        window.clearTimeout(highlightTimeout);
      }
    };
  }, [loading, error, projects]);

  function changeLanguage(newLanguage: Language) {
    setLanguage(newLanguage);
    localStorage.setItem("archviz-language", newLanguage);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  async function handleDeliverable(
    projectId: string,
    filePath: string,
    download: boolean
  ) {
    const fileKey = `${projectId}:${filePath}`;

    setOpeningFile(fileKey);

    const newTab = window.open("about:blank", "_blank");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        if (newTab) newTab.close();
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          projectId,
          filePath,
          download,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.signedUrl) {
        if (newTab) newTab.close();
        alert(result.error || t.fileError);
        return;
      }

      if (newTab) {
        newTab.location.href = result.signedUrl;
      } else {
        window.location.href = result.signedUrl;
      }
    } catch (err) {
      console.error("Deliverable error:", err);

      if (newTab) newTab.close();

      alert(t.fileError);
    } finally {
      setOpeningFile("");
    }
  }

  function getFileName(filePath: string) {
    const fileName = filePath.split("/").pop() || "Project file";
    return fileName.replace(/^[a-f0-9-]{36}-/i, "");
  }

  function getServiceLabel(service: Service) {
    switch (service) {
      case "3d_modelling":
        return t.service3d;
      case "interior_rendering":
        return t.serviceInterior;
      case "exterior_rendering":
        return t.serviceExterior;
      case "animation":
        return t.serviceAnimation;
      default:
        return service;
    }
  }

  function getStatusLabel(status: string | null) {
    switch ((status || "").toLowerCase()) {
      case "new":
        return t.new;
      case "approved":
        return t.approved;
      case "in_progress":
        return t.progress;
      case "design_review":
        return t.review;
      case "revisions":
        return t.revisions;
      case "completed":
        return t.finished;
      case "delivered":
        return t.delivered;
      default:
        return status || t.unknown;
    }
  }

  function getStatusClass(status: string | null) {
    switch ((status || "").toLowerCase()) {
      case "new":
        return "status-new";
      case "approved":
        return "status-approved";
      case "in_progress":
        return "status-progress";
      case "design_review":
        return "status-review";
      case "revisions":
        return "status-revisions";
      case "completed":
      case "delivered":
        return "status-completed";
      default:
        return "status-new";
    }
  }

  function formatDate(date: string) {
    const locale =
      language === "fr"
        ? "fr-FR"
        : language === "ar"
          ? "ar-DZ"
          : "en-GB";

    return new Date(date).toLocaleDateString(locale, {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  const activeProjects = projects.filter((project) =>
    ["approved", "in_progress", "design_review", "revisions"].includes(
      (project.status || "").toLowerCase()
    )
  ).length;

  const completedProjects = projects.filter((project) =>
    ["completed", "delivered"].includes(
      (project.status || "").toLowerCase()
    )
  ).length;

  return (
    <main
      className={`dashboard-page ${isArabic ? "arabic-page" : ""}`}
      lang={language}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <nav className="dashboard-navbar">
        <a href="/" className="brand">
          <img
            src="/archi-pure-logo.jpg.png"
            alt="Archi Pure Logo"
            className="brand-logo"
          />

          <span className="brand-name">
            <span className="brand-archi">Archi</span>{" "}
            <span className="brand-pure">Pure</span>
          </span>
        </a>

        <div className="dashboard-nav-actions">
          <a href="/" className="dashboard-home-link">
            {t.backHome}
          </a>

          <NotificationsBell />

          <select
            value={language}
            onChange={(e) => changeLanguage(e.target.value as Language)}
            aria-label="Choose language"
            className="language-select"
          >
            <option value="fr">FR</option>
            <option value="en">EN</option>
            <option value="ar">عربي</option>
          </select>

          <button
            type="button"
            className="dashboard-logout"
            onClick={handleLogout}
          >
            {t.logout} ↗
          </button>
        </div>
      </nav>

      <section className="dashboard-welcome">
        <div className="welcome-content">
          <p className="dashboard-eyebrow">
            <span />
            {t.eyebrow}
          </p>

          <h1>
            {t.title}
            <br />
            <span>{t.titleAccent}</span>
          </h1>

          <p className="welcome-description">{t.description}</p>

          <div className="welcome-account">
            <span className="account-dot" />
            <span>
              {t.accountInfo}: <strong>{userEmail}</strong>
            </span>
          </div>
        </div>

        <div className="welcome-decoration">
          <span>ARCHI</span>
          <span>PURE</span>
          <div />
          <p>ARCHITECTURE · 3D · VISUALIZATION</p>
        </div>
      </section>

      <div className="dashboard-content">
        <section className="dashboard-overview">
          <p className="dashboard-section-label">{t.overview}</p>

          <div className="statistics-grid">
            <article className="stat-card">
              <span className="stat-number">
                {loading ? "—" : String(projects.length).padStart(2, "0")}
              </span>
              <p>{t.total}</p>
              <span className="stat-decoration">01</span>
            </article>

            <article className="stat-card">
              <span className="stat-number">
                {loading ? "—" : String(activeProjects).padStart(2, "0")}
              </span>
              <p>{t.active}</p>
              <span className="stat-decoration">02</span>
            </article>

            <article className="stat-card">
              <span className="stat-number">
                {loading
                  ? "—"
                  : String(completedProjects).padStart(2, "0")}
              </span>
              <p>{t.completed}</p>
              <span className="stat-decoration">03</span>
            </article>
          </div>
        </section>

        <section className="dashboard-projects">
          <div className="projects-heading">
            <div>
              <p className="dashboard-section-label">
                {t.projectsLabel}
              </p>
              <h2>{t.projectsTitle}</h2>
            </div>

            <p className="projects-intro">{t.projectsDescription}</p>
          </div>

          <div className="projects-list">
            {loading ? (
              <div className="dashboard-message">
                <div className="loading-line" />
                <p>{t.loading}</p>
              </div>
            ) : error ? (
              <div className="dashboard-message error-message">
                {error}
              </div>
            ) : projects.length === 0 ? (
              <div className="empty-projects">
                <span className="empty-icon">◇</span>
                <h3>{t.noProjects}</h3>
                <p>{t.noProjectsDescription}</p>
                <a href="/submit" className="dashboard-primary-button">
                  {t.newProject} ↗
                </a>
              </div>
            ) : (
              projects.map((project, index) => {
                const details = project.project_details || {};
                const deliverables = Array.isArray(
                  project.deliverable_paths
                )
                  ? project.deliverable_paths
                  : [];

                const requestedServices = Array.isArray(details.services)
                  ? details.services
                  : [];

                return (
                  <article
                    id={`client-project-${project.id}`}
                    className={`dashboard-project-card ${
                      highlightedProjectId === project.id
                        ? "dashboard-project-card-highlighted"
                        : ""
                    }`}
                    key={project.id}
                  >
                    <div className="project-card-top">
                      <div className="project-card-number">
                        0{index + 1}
                      </div>

                      <span
                        className={`project-status ${getStatusClass(
                          project.status
                        )}`}
                      >
                        {getStatusLabel(project.status)}
                      </span>
                    </div>

                    <div className="project-card-main">
                      <div className="project-card-title">
                        <p>{t.project}</p>
                        <h3>
                          {project.project_name?.trim() ||
                            details.projectType ||
                            `${t.project} ${index + 1}`}
                        </h3>
                      </div>

                      <div className="project-card-date">
                        <p>{t.submitted}</p>
                        <span>{formatDate(project.created_at)}</span>
                      </div>
                    </div>

                    <div className="project-card-details">
                      {details.location && (
                        <div className="project-detail">
                          <span className="detail-icon">⌖</span>
                          <div>
                            <p>{t.location}</p>
                            <span>{details.location}</span>
                          </div>
                        </div>
                      )}

                      {details.budget && (
                        <div className="project-detail">
                          <span className="detail-icon">◇</span>
                          <div>
                            <p>{t.budget}</p>
                            <span>{details.budget}</span>
                          </div>
                        </div>
                      )}

                      {requestedServices.length > 0 && (
                        <div className="project-detail project-services-detail">
                          <span className="detail-icon">✧</span>
                          <div>
                            <p>{t.services}</p>
                            <div className="project-services-list">
                              {requestedServices.map((service, serviceIndex) => (
                                <span
                                  className="project-service-tag"
                                  key={`${project.id}-${service}-${serviceIndex}`}
                                >
                                  {getServiceLabel(service)}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {details.description && (
                        <div className="project-detail project-detail-description">
                          <span className="detail-icon">↗</span>
                          <div>
                            <p>{t.details}</p>
                            <span>{details.description}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="project-deliverables">
                      <div className="deliverables-heading">
                        <span className="deliverables-icon">↓</span>
                        <h4>{t.deliverables}</h4>
                      </div>

                      {deliverables.length === 0 ? (
                        <p className="no-deliverables">
                          {t.noDeliverables}
                        </p>
                      ) : (
                        <div className="deliverables-list">
                          {deliverables.map((filePath) => {
                            const fileKey = `${project.id}:${filePath}`;
                            const isOpening = openingFile === fileKey;

                            return (
                              <div
                                className="deliverable-item"
                                key={filePath}
                              >
                                <div className="deliverable-file">
                                  <span className="file-icon">◇</span>
                                  <span className="file-name">
                                    {getFileName(filePath)}
                                  </span>
                                </div>

                                <div className="deliverable-actions">
                                  <button
                                    type="button"
                                    className="deliverable-button"
                                    disabled={isOpening}
                                    onClick={() =>
                                      handleDeliverable(
                                        project.id,
                                        filePath,
                                        false
                                      )
                                    }
                                  >
                                    {isOpening
                                      ? t.openingFile
                                      : t.viewFile}
                                  </button>

                                  <button
                                    type="button"
                                    className="deliverable-button deliverable-download"
                                    disabled={isOpening}
                                    onClick={() =>
                                      handleDeliverable(
                                        project.id,
                                        filePath,
                                        true
                                      )
                                    }
                                  >
                                    ↓ {t.downloadFile}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <ProjectActivityTimeline
                      projectId={project.id}
                      language={language}
                    />
                  </article>
                );
              })
            )}
          </div>

          {projects.length > 0 && !loading && !error && (
            <div className="projects-bottom">
              <p>{t.noProjectsDescription}</p>
              <a href="/submit" className="dashboard-primary-button">
                {t.newProject} ↗
              </a>
            </div>
          )}
        </section>

        <section className="dashboard-cta">
          <div>
            <p className="dashboard-section-label">
              ARCHITECTURE · 3D · VISUALIZATION
            </p>
            <h2>
              {t.newProject}
              <span> ↗</span>
            </h2>
          </div>

          <a href="/submit" className="dashboard-cta-button">
            {t.newProject} ↗
          </a>
        </section>
      </div>

      <footer className="dashboard-footer">
        <a href="/" className="brand">
          <img
            src="/archi-pure-logo.jpg.png"
            alt="Archi Pure Logo"
            className="brand-logo"
          />

          <span className="brand-name">
            <span className="brand-archi">Archi</span>{" "}
            <span className="brand-pure">Pure</span>
          </span>
        </a>

        <p>{t.copyright}</p>
        <a href="/">{t.backHome} ↑</a>
      </footer>

      {!loading && !error && projects.length > 0 && (
        <ProjectChat projects={projects} language={language} />
      )}

      <style jsx>{`
        .dashboard-page {
          min-height: 100vh;
          background: #f5f4f0;
          color: #242521;
          font-family: "DM Sans", sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        .dashboard-page * {
          box-sizing: border-box;
        }

        .dashboard-navbar {
          min-height: 85px;
          padding: 0 10%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          border-bottom: 1px solid #dedbd3;
          background: #f5f4f0;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
          text-decoration: none;
          white-space: nowrap;
        }

        .brand-logo {
          height: 55px;
          width: auto;
          object-fit: contain;
        }

        .brand-name {
          font-family: Manrope, sans-serif;
          font-size: 23px;
          font-weight: 500;
          letter-spacing: -0.8px;
        }

        .brand-archi {
          color: #222222;
        }

        .brand-pure {
          color: #b9a078;
        }

        .dashboard-nav-actions {
          display: flex;
          align-items: center;
          gap: 25px;
        }

        .dashboard-home-link {
          color: #77766f;
          font-size: 12px;
          transition: color 0.3s;
        }

        .dashboard-home-link:hover {
          color: #b69b70;
        }

        .language-select {
          background: transparent;
          border: 1px solid #b9b5aa;
          padding: 10px 12px;
          color: #242521;
          font-size: 12px;
          cursor: pointer;
          outline: none;
        }

        .language-select:focus {
          border-color: #b69b70;
        }

        .dashboard-logout {
          padding: 13px 19px;
          border: 1px solid #b9b5aa;
          background: transparent;
          color: #242521;
          font-size: 11px;
          cursor: pointer;
          transition: 0.3s;
        }

        .dashboard-logout:hover {
          background: #242521;
          color: white;
          border-color: #242521;
        }

        .dashboard-welcome {
          min-height: 380px;
          padding: 75px 10%;
          background: #ebe9e2;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
          overflow: hidden;
        }

        .welcome-content {
          max-width: 650px;
        }

        .dashboard-eyebrow {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 25px;
          color: #82745f;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 2px;
        }

        .dashboard-eyebrow span {
          display: inline-block;
          width: 25px;
          height: 1px;
          background: #b69b70;
        }

        .dashboard-welcome h1 {
          font-family: Manrope, sans-serif;
          font-size: clamp(42px, 5vw, 65px);
          font-weight: 500;
          line-height: 1.15;
          letter-spacing: -3px;
        }

        .dashboard-welcome h1 span {
          color: #b69b70;
        }

        .welcome-description {
          max-width: 520px;
          margin-top: 22px;
          color: #77766f;
          font-size: 14px;
          line-height: 1.9;
        }

        .welcome-account {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 25px;
          color: #77766f;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .welcome-account strong {
          color: #242521;
          font-weight: 600;
        }

        .account-dot {
          width: 7px;
          height: 7px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #8c9b77;
        }

        .welcome-decoration {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          flex-shrink: 0;
          color: rgba(182, 155, 112, 0.35);
          font-family: Manrope, sans-serif;
          font-size: clamp(38px, 5vw, 75px);
          font-weight: 800;
          letter-spacing: -5px;
          line-height: 0.95;
        }

        .welcome-decoration div {
          width: 100%;
          height: 1px;
          margin: 22px 0;
          background: #b69b70;
        }

        .welcome-decoration p {
          color: #77766f;
          font-family: "DM Sans", sans-serif;
          font-size: 8px;
          font-weight: 500;
          letter-spacing: 2px;
        }

        .dashboard-content {
          padding: 85px 10% 100px;
        }

        .dashboard-section-label {
          color: #b69b70;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 2px;
        }

        .statistics-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-top: 25px;
        }

        .stat-card {
          position: relative;
          min-height: 155px;
          padding: 28px 30px;
          background: white;
          border: 1px solid #dedbd3;
          overflow: hidden;
        }

        .stat-number {
          display: block;
          font-family: Manrope, sans-serif;
          font-size: 43px;
          font-weight: 500;
          letter-spacing: -2px;
        }

        .stat-card > p {
          margin-top: 8px;
          color: #77766f;
          font-size: 12px;
        }

        .stat-decoration {
          position: absolute;
          right: 25px;
          bottom: 17px;
          color: #e6e2d9;
          font-family: Manrope, sans-serif;
          font-size: 35px;
          font-weight: 600;
        }

        .dashboard-projects {
          margin-top: 100px;
        }

        .projects-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 30px;
          margin-bottom: 40px;
        }

        .projects-heading h2 {
          margin-top: 17px;
          font-family: Manrope, sans-serif;
          font-size: clamp(35px, 4vw, 52px);
          font-weight: 500;
          letter-spacing: -2px;
        }

        .projects-intro {
          max-width: 330px;
          color: #77766f;
          font-size: 13px;
          line-height: 1.9;
        }

        .projects-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .dashboard-project-card {
          padding: 30px;
          background: white;
          border: 1px solid #dedbd3;
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
          scroll-margin-top: 35px;
        }

        .dashboard-project-card:hover {
          border-color: #b69b70;
          transform: translateY(-3px);
        }

        .dashboard-project-card-highlighted {
          border-color: #b69b70;
          box-shadow: 0 0 0 3px rgba(182, 155, 112, 0.28);
          animation: project-highlight 1.5s ease-in-out 2;
        }

        @keyframes project-highlight {
          0%, 100% {
            box-shadow: 0 0 0 3px rgba(182, 155, 112, 0.28);
          }
          50% {
            box-shadow: 0 0 0 6px rgba(182, 155, 112, 0.12);
          }
        }

        .project-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding-bottom: 20px;
          border-bottom: 1px solid #dedbd3;
        }

        .project-card-number {
          color: #b69b70;
          font-size: 11px;
          letter-spacing: 1px;
        }

        .project-status {
          display: inline-block;
          padding: 8px 12px;
          font-size: 10px;
          font-weight: 600;
          border: 1px solid #dedbd3;
        }

        .status-new {
          background: #f5f1e8;
          color: #8a7155;
          border-color: #e4d7c0;
        }

        .status-approved {
          background: #edf0e8;
          color: #62734e;
          border-color: #d9e0cf;
        }

        .status-progress {
          background: #eaf0f3;
          color: #4f7180;
          border-color: #d3e0e6;
        }

        .status-review {
          background: #f1edf5;
          color: #79618d;
          border-color: #e1d8e9;
        }

        .status-revisions {
          background: #f5eee5;
          color: #967148;
          border-color: #e9dac6;
        }

        .status-completed {
          background: #e9f0e8;
          color: #52734e;
          border-color: #d4e1d2;
        }

        .project-card-main {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 25px;
          padding: 25px 0;
        }

        .project-card-title > p,
        .project-card-date > p {
          margin-bottom: 9px;
          color: #b69b70;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .project-card-title h3 {
          font-family: Manrope, sans-serif;
          font-size: 23px;
          font-weight: 600;
          letter-spacing: -0.5px;
        }

        .project-card-date {
          text-align: right;
        }

        .project-card-date span {
          color: #77766f;
          font-size: 11px;
        }

        .project-card-details {
          display: flex;
          flex-wrap: wrap;
          gap: 30px;
          padding-top: 22px;
          border-top: 1px solid #dedbd3;
        }

        .project-detail {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          min-width: 130px;
          max-width: 100%;
        }

        .detail-icon {
          color: #b69b70;
          font-size: 19px;
        }

        .project-detail p {
          margin-bottom: 7px;
          color: #77766f;
          font-size: 10px;
        }

        .project-detail span:last-child {
          color: #242521;
          font-size: 12px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .project-services-detail {
          flex: 1 1 100%;
        }

        .project-services-list {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 9px;
        }

        .project-service-tag {
          display: inline-block;
          padding: 8px 12px;
          border: 1px solid #dedbd3;
          background: #f5f4f0;
          color: #242521;
          font-size: 11px;
          line-height: 1.5;
        }

        .project-detail-description {
          flex: 1 1 100%;
        }

        .project-detail-description span:last-child {
          display: block;
          max-width: 750px;
        }

        .project-deliverables {
          margin-top: 25px;
          padding-top: 22px;
          border-top: 1px solid #dedbd3;
        }

        .deliverables-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
        }

        .deliverables-heading h4 {
          color: #b69b70;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1.5px;
        }

        .deliverables-icon {
          color: #b69b70;
          font-size: 20px;
        }

        .no-deliverables {
          color: #77766f;
          font-size: 12px;
          line-height: 1.8;
        }

        .deliverables-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .deliverable-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 15px;
          padding: 15px;
          background: #f5f4f0;
          border: 1px solid #dedbd3;
        }

        .deliverable-file {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .file-icon {
          color: #b69b70;
          font-size: 20px;
          flex-shrink: 0;
        }

        .file-name {
          color: #242521;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .deliverable-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
        }

        .deliverable-button {
          padding: 10px 14px;
          border: 1px solid #b9b5aa;
          background: transparent;
          color: #242521;
          font-family: "DM Sans", sans-serif;
          font-size: 10px;
          cursor: pointer;
          transition: 0.3s;
        }

        .deliverable-button:hover {
          background: #242521;
          color: white;
          border-color: #242521;
        }

        .deliverable-button:disabled {
          opacity: 0.5;
          cursor: wait;
        }

        .deliverable-download {
          background: #b69b70;
          border-color: #b69b70;
          color: white;
        }

        .deliverable-download:hover {
          background: #242521;
          border-color: #242521;
        }

        .dashboard-message,
        .empty-projects {
          padding: 65px 25px;
          background: #ebe9e2;
          text-align: center;
        }

        .dashboard-message {
          color: #77766f;
          font-size: 13px;
        }

        .error-message {
          color: #963e32;
        }

        .loading-line {
          width: 45px;
          height: 2px;
          margin: 0 auto 20px;
          background: #b69b70;
          animation: loading 1s infinite alternate;
        }

        @keyframes loading {
          from {
            opacity: 0.3;
            width: 25px;
          }
          to {
            opacity: 1;
            width: 65px;
          }
        }

        .empty-icon {
          display: block;
          margin-bottom: 20px;
          color: #b69b70;
          font-size: 38px;
        }

        .empty-projects h3 {
          font-family: Manrope, sans-serif;
          font-size: 25px;
          font-weight: 500;
        }

        .empty-projects p {
          margin-top: 12px;
          color: #77766f;
          font-size: 13px;
          line-height: 1.8;
        }

        .dashboard-primary-button {
          display: inline-block;
          margin-top: 25px;
          padding: 15px 22px;
          background: #b69b70;
          color: white;
          font-size: 11px;
          transition: 0.3s;
        }

        .dashboard-primary-button:hover {
          background: #242521;
        }

        .projects-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-top: 30px;
        }

        .projects-bottom p {
          color: #77766f;
          font-size: 12px;
        }

        .projects-bottom .dashboard-primary-button {
          margin-top: 0;
        }

        .dashboard-cta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 30px;
          margin-top: 100px;
          padding: 50px;
          background: #242521;
          color: white;
        }

        .dashboard-cta .dashboard-section-label {
          color: #b69b70;
        }

        .dashboard-cta h2 {
          margin-top: 20px;
          font-family: Manrope, sans-serif;
          font-size: clamp(27px, 3vw, 40px);
          font-weight: 500;
          letter-spacing: -1.5px;
        }

        .dashboard-cta h2 span {
          color: #b69b70;
        }

        .dashboard-cta-button {
          flex-shrink: 0;
          display: inline-block;
          padding: 17px 23px;
          background: #b69b70;
          color: white;
          font-size: 11px;
          transition: 0.3s;
        }

        .dashboard-cta-button:hover {
          background: white;
          color: #242521;
        }

        .dashboard-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          padding: 30px 10%;
          border-top: 1px solid #dedbd3;
        }

        .dashboard-footer .brand-logo {
          height: 45px;
        }

        .dashboard-footer .brand-name {
          font-size: 20px;
        }

        .dashboard-footer > p,
        .dashboard-footer > a:last-child {
          color: #77766f;
          font-size: 10px;
        }

        .arabic-page {
          font-family: "Noto Sans Arabic", Tahoma, sans-serif;
        }

        .arabic-page .dashboard-navbar,
        .arabic-page .dashboard-nav-actions,
        .arabic-page .dashboard-welcome,
        .arabic-page .projects-heading,
        .arabic-page .project-card-main,
        .arabic-page .project-card-top,
        .arabic-page .project-card-details,
        .arabic-page .dashboard-cta,
        .arabic-page .dashboard-footer {
          direction: rtl;
        }

        .arabic-page .brand {
          direction: ltr;
        }

        .arabic-page .dashboard-welcome h1,
        .arabic-page .welcome-description,
        .arabic-page .welcome-account,
        .arabic-page .dashboard-content,
        .arabic-page .project-card-title,
        .arabic-page .project-detail,
        .arabic-page .dashboard-cta {
          text-align: right;
        }

        .arabic-page .dashboard-welcome h1,
        .arabic-page .projects-heading h2,
        .arabic-page .dashboard-cta h2 {
          letter-spacing: 0;
          line-height: 1.6;
        }

        .arabic-page .welcome-decoration {
          direction: ltr;
        }

        .arabic-page .project-card-date {
          text-align: left;
        }

        .arabic-page .stat-decoration {
          right: auto;
          left: 25px;
        }

        .arabic-page .projects-bottom {
          direction: rtl;
        }

        .arabic-page .deliverable-item,
        .arabic-page .deliverable-file,
        .arabic-page .deliverable-actions {
          direction: rtl;
        }

        @media (max-width: 900px) {
          .dashboard-navbar {
            padding: 0 6%;
          }

          .dashboard-welcome {
            padding: 65px 7%;
          }

          .welcome-decoration {
            font-size: 48px;
          }

          .dashboard-content {
            padding: 75px 7%;
          }

          .dashboard-footer {
            padding: 30px 7%;
          }
        }

        @media (max-width: 650px) {
          .dashboard-navbar {
            padding: 16px 6%;
            min-height: 75px;
            flex-wrap: wrap;
            gap: 15px;
          }

          .brand-logo {
            height: 42px;
          }

          .brand-name {
            font-size: 19px;
          }

          .dashboard-nav-actions {
            gap: 9px;
          }

          .dashboard-home-link {
            display: none;
          }

          .dashboard-logout {
            padding: 10px;
            font-size: 10px;
          }

          .language-select {
            padding: 9px 7px;
          }

          .dashboard-welcome {
            min-height: auto;
            padding: 65px 7%;
          }

          .dashboard-welcome h1 {
            font-size: 45px;
            letter-spacing: -2px;
          }

          .welcome-description {
            font-size: 12px;
          }

          .welcome-decoration {
            display: none;
          }

          .welcome-account {
            align-items: flex-start;
            font-size: 10px;
            line-height: 1.8;
          }

          .dashboard-content {
            padding: 65px 7%;
          }

          .statistics-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .stat-card {
            min-height: 125px;
          }

          .stat-number {
            font-size: 36px;
          }

          .dashboard-projects {
            margin-top: 75px;
          }

          .projects-heading {
            flex-direction: column;
            align-items: flex-start;
            gap: 17px;
          }

          .projects-heading h2 {
            font-size: 39px;
          }

          .projects-intro {
            font-size: 12px;
          }

          .dashboard-project-card {
            padding: 20px;
          }

          .project-card-main {
            flex-direction: column;
            align-items: flex-start;
            gap: 20px;
          }

          .project-card-title h3 {
            font-size: 20px;
          }

          .project-card-date {
            text-align: left;
          }

          .project-card-details {
            flex-direction: column;
            gap: 20px;
          }

          .project-services-list {
            align-items: flex-start;
          }

          .project-service-tag {
            max-width: 100%;
          }

          .deliverable-item {
            align-items: flex-start;
            flex-direction: column;
          }

          .deliverable-actions {
            width: 100%;
          }

          .deliverable-button {
            flex: 1;
          }

          .projects-bottom {
            flex-direction: column;
            align-items: flex-start;
          }

          .dashboard-cta {
            flex-direction: column;
            align-items: flex-start;
            padding: 30px 22px;
            margin-top: 75px;
          }

          .dashboard-cta h2 {
            font-size: 30px;
          }

          .dashboard-footer {
            flex-direction: column;
            align-items: flex-start;
            padding: 30px 7%;
          }

          .arabic-page .projects-heading {
            align-items: stretch;
          }

          .arabic-page .project-card-date {
            text-align: right;
          }

          .arabic-page .dashboard-cta {
            align-items: stretch;
          }

          .arabic-page .projects-bottom {
            align-items: stretch;
          }
        }
      `}</style>
    </main>
  );
}
