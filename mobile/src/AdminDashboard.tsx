
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { supabase } from "./supabase";
import NotificationsBell from "./NotificationsBell";
import MobilePortfolioManager from "./MobilePortfolioManager";
import "./AdminDashboard.css";
import "./PublicSite.css";

type Language = "en" | "fr" | "ar";
type PublicPage = "home" | "services" | "projects" | "about" | "contact";

type Project = {
  id: string;
  created_at?: string;
  full_name?: string;
  client_name?: string;
  name?: string;
  email?: string;
  client_email?: string;
  status?: string;
  service?: string;
  project_details?: {
    projectType?: string;
    location?: string;
    budget?: string;
    description?: string;
  } | null;
  file_paths?: string[] | null;
  deliverable_paths?: string[] | null;
  [key: string]: any;
};

type Analytics = {
  website_visits: number;
  unique_visitors: number;
  apk_downloads: number;
  app_installations: number;
  registered_accounts: number;
};
type AnalyticsBreakdown = {
  name: string;
  visits: number;
};

type WeeklyMetrics = {
  website_visits: number;
  unique_visitors: number;
  apk_downloads: number;
  app_installations: number;
  new_accounts: number;
  new_requests: number;
  status_changes: number;
  deliverables: number;
};

type WeeklyAnalytics = {
  week_start: string;
  week_end: string;
  previous_week_start: string;
  previous_week_end: string;
  current: WeeklyMetrics;
  previous: WeeklyMetrics;
  daily: {
    date: string;
    visits: number;
    unique_visitors: number;
    new_requests: number;
    status_changes: number;
    deliverables: number;
  }[];
};

type AudienceAnalytics = {
  week_start: string;
  new_visitors: number;
  returning_visitors: number;
  countries: AnalyticsBreakdown[];
  cities: AnalyticsBreakdown[];
  traffic_sources: AnalyticsBreakdown[];
  devices: AnalyticsBreakdown[];
  browsers: AnalyticsBreakdown[];
};
type Props = {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onSignOut: () => void;
  onHome: () => void;
  onPublicNavigate: (page: PublicPage) => void;
  onSubmitProject: () => void;
  initialProjects?: Project[];
  onNavigate?: (link: string) => void;
  notificationProjectId?: string | null;
  onNotificationProjectHandled?: () => void;
  onBackHandlerChange?: (handler: (() => boolean) | null) => void;
};

const API_BASE = import.meta.env.DEV ? "http://localhost:3000" : "https://archi-pure.vercel.app";
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const LOGO_PATH = "/archi-pure-logo.jpg.png";

const statuses = [
  "new",
  "approved",
  "in_progress",
  "design_review",
  "revisions",
  "completed",
  "delivered",
] as const;

const translations = {
  en: {
    brand: "ARCHI PURE",
    admin: "ADMINISTRATION",
    overview: "Overview",
    projects: "Projects",
    total: "Total projects",
    active: "Active projects",
    completed: "Completed",
    newRequests: "New requests",
    analytics: "Digital analytics",
    websiteVisits: "Website visits",
    uniqueVisitors: "Unique visitors",
    apkDownloads: "APK downloads",
    appInstallations: "App installations",
    registeredAccounts: "Registered accounts",
    audience: "Audience insights",
    weeklyOverview: "Weekly performance",
    thisWeek: "This week",
    previousWeek: "Previous week",
    newAccounts: "New accounts",
    projectRequests: "Project requests",
    statusChanges: "Status changes",
    dailyActivity: "Daily activity",
    newVisitors: "New visitors",
    returningVisitors: "Returning visitors",
    countries: "Countries",
    cities: "Cities",
    trafficSources: "Traffic sources",
    devices: "Devices",
    browsers: "Browsers",
    noAudienceData: "Audience data will appear when visits are recorded.",
    visits: "Visits",
    noBaseline: "No previous-week baseline",
    search: "Search projects or clients...",
    all: "All projects",
    new: "New",
    approved: "Approved",
    in_progress: "In progress",
    design_review: "Design review",
    revisions: "Revisions",
    completedStatus: "Completed",
    delivered: "Delivered",
    client: "Client",
    service: "Service",
    date: "Date received",
    status: "Project status",
    details: "Project information",
    location: "Location",
    budget: "Budget",
    description: "Project brief",
    email: "Email address",
    noProjects: "No projects found.",
    loading: "Loading projects...",
    refresh: "Refresh",
    logout: "Sign out",
    home: "Home",
    update: "Save status",
    updating: "Saving changes...",
    updated: "Project status updated successfully.",
    updateError: "Unable to update project status.",
    loadError: "Unable to load projects.",
    retry: "Try again",
    language: "Language",
    unknown: "Not specified",
    project: "Project",
    noDescription: "No project description was provided.",
    clientFiles: "Client attachments",
    deliverables: "Project deliverables",
    noFiles: "No files have been added yet.",
    view: "View",
    download: "Download",
    upload: "Choose a file",
    uploading: "Uploading file...",
    uploadHint: "PDF, images or documents · Maximum 20 MB",
    uploadError: "Unable to upload this file.",
    uploadSuccess: "Deliverable uploaded successfully.",
    fileError: "Unable to generate the file link.",
    projectId: "Project reference",
    back: "All projects",
    openProject: "Project overview",
    projectNumber: "PROJECT REFERENCE",
    information: "PROJECT INFORMATION",
    files: "FILES & DOCUMENTS",
    management: "PROJECT MANAGEMENT",
    attachment: "Client-provided document",
    deliverable: "Final project document",
    noEmail: "No email provided",
    selected: "Selected file",
    uploadTitle: "Add a deliverable",
    uploadDescription: "Share a finished document with your client.",
    opening: "Opening...",
    statusHint: "Update the project stage to keep the client informed.",
    searchResults: "Showing",
    of: "of",
    projectsLabel: "projects",
    fileLimit: "The file must be smaller than 20 MB.",
    navHome: "Home",
    navServices: "Services",
    navProjects: "Projects",
    navAbout: "About",
    navContact: "Contact",
    navDashboard: "Dashboard",
  },
  fr: {
    brand: "ARCHI PURE",
    admin: "ADMINISTRATION",
    overview: "Vue d'ensemble",
    projects: "Projets",
    total: "Total des projets",
    active: "Projets actifs",
    completed: "Terminés",
    newRequests: "Nouvelles demandes",
    analytics: "Statistiques numériques",
    websiteVisits: "Visites du site",
    uniqueVisitors: "Visiteurs uniques",
    apkDownloads: "Téléchargements APK",
    appInstallations: "Installations de l’application",
    registeredAccounts: "Comptes inscrits",
    audience: "Audience et visiteurs",
    weeklyOverview: "Performance hebdomadaire",
    thisWeek: "Cette semaine",
    previousWeek: "Semaine précédente",
    newAccounts: "Nouveaux comptes",
    projectRequests: "Demandes de projets",
    statusChanges: "Changements de statut",
    dailyActivity: "Activité quotidienne",
    newVisitors: "Nouveaux visiteurs",
    returningVisitors: "Visiteurs récurrents",
    countries: "Pays",
    cities: "Villes",
    trafficSources: "Sources de trafic",
    devices: "Appareils",
    browsers: "Navigateurs",
    noAudienceData: "Les données d’audience apparaîtront lorsque les visites seront enregistrées.",
    visits: "Visites",
    noBaseline: "Aucune référence pour la semaine précédente",
    search: "Rechercher un projet ou un client...",
    all: "Tous les projets",
    new: "Nouveau",
    approved: "Approuvé",
    in_progress: "En cours",
    design_review: "Revue du design",
    revisions: "Modifications",
    completedStatus: "Terminé",
    delivered: "Livré",
    client: "Client",
    service: "Service",
    date: "Date de réception",
    status: "Statut du projet",
    details: "Informations du projet",
    location: "Emplacement",
    budget: "Budget",
    description: "Description du projet",
    email: "Adresse e-mail",
    noProjects: "Aucun projet trouvé.",
    loading: "Chargement des projets...",
    refresh: "Actualiser",
    logout: "Déconnexion",
    home: "Accueil",
    update: "Enregistrer le statut",
    updating: "Enregistrement...",
    updated: "Statut du projet mis à jour.",
    updateError: "Impossible de modifier le statut.",
    loadError: "Impossible de charger les projets.",
    retry: "Réessayer",
    language: "Langue",
    unknown: "Non renseigné",
    project: "Projet",
    noDescription: "Aucune description du projet n'a été fournie.",
    clientFiles: "Documents du client",
    deliverables: "Livrables du projet",
    noFiles: "Aucun fichier pour le moment.",
    view: "Voir",
    download: "Télécharger",
    upload: "Choisir un fichier",
    uploading: "Téléchargement...",
    uploadHint: "PDF, images ou documents · 20 Mo maximum",
    uploadError: "Impossible de télécharger ce fichier.",
    uploadSuccess: "Livrable ajouté avec succès.",
    fileError: "Impossible de générer le lien du fichier.",
    projectId: "Référence du projet",
    back: "Tous les projets",
    openProject: "Aperçu du projet",
    projectNumber: "RÉFÉRENCE DU PROJET",
    information: "INFORMATIONS DU PROJET",
    files: "FICHIERS ET DOCUMENTS",
    management: "GESTION DU PROJET",
    attachment: "Document envoyé par le client",
    deliverable: "Document final du projet",
    noEmail: "Aucune adresse e-mail",
    selected: "Fichier sélectionné",
    uploadTitle: "Ajouter un livrable",
    uploadDescription: "Partagez un document final avec votre client.",
    opening: "Ouverture...",
    statusHint: "Modifiez l'étape du projet pour informer le client.",
    searchResults: "Affichage de",
    of: "sur",
    projectsLabel: "projets",
    fileLimit: "Le fichier doit être inférieur à 20 Mo.",
    navHome: "Accueil",
    navServices: "Services",
    navProjects: "Projets",
    navAbout: "À propos",
    navContact: "Contact",
    navDashboard: "Espace client",
  },
  ar: {
    brand: "ARCHI PURE",
    admin: "الإدارة",
    overview: "نظرة عامة",
    projects: "المشاريع",
    total: "إجمالي المشاريع",
    active: "المشاريع النشطة",
    completed: "المشاريع المكتملة",
    newRequests: "الطلبات الجديدة",
    analytics: "إحصائيات المنصة",
    websiteVisits: "زيارات الموقع",
    uniqueVisitors: "الزوار الفريدون",
    apkDownloads: "تنزيلات APK",
    appInstallations: "تثبيتات التطبيق",
    registeredAccounts: "الحسابات المسجلة",
    audience: "تحليلات الجمهور",
    weeklyOverview: "الأداء الأسبوعي",
    thisWeek: "هذا الأسبوع",
    previousWeek: "الأسبوع السابق",
    newAccounts: "الحسابات الجديدة",
    projectRequests: "طلبات المشاريع",
    statusChanges: "تغييرات الحالة",
    dailyActivity: "النشاط اليومي",
    newVisitors: "زوار جدد",
    returningVisitors: "زوار عائدون",
    countries: "الدول",
    cities: "المدن",
    trafficSources: "مصادر الزيارات",
    devices: "الأجهزة",
    browsers: "المتصفحات",
    noAudienceData: "ستظهر بيانات الجمهور عند تسجيل الزيارات.",
    visits: "الزيارات",
    noBaseline: "لا توجد بيانات مقارنة للأسبوع السابق",
    search: "ابحث عن مشروع أو عميل...",
    all: "جميع المشاريع",
    new: "جديد",
    approved: "تمت الموافقة",
    in_progress: "قيد التنفيذ",
    design_review: "مراجعة التصميم",
    revisions: "التعديلات",
    completedStatus: "مكتمل",
    delivered: "تم التسليم",
    client: "العميل",
    service: "الخدمة",
    date: "تاريخ الاستلام",
    status: "حالة المشروع",
    details: "معلومات المشروع",
    location: "الموقع",
    budget: "الميزانية",
    description: "وصف المشروع",
    email: "البريد الإلكتروني",
    noProjects: "لم يتم العثور على مشاريع.",
    loading: "جارٍ تحميل المشاريع...",
    refresh: "تحديث",
    logout: "تسجيل الخروج",
    home: "الرئيسية",
    update: "حفظ الحالة",
    updating: "جارٍ الحفظ...",
    updated: "تم تحديث حالة المشروع بنجاح.",
    updateError: "تعذر تحديث حالة المشروع.",
    loadError: "تعذر تحميل المشاريع.",
    retry: "إعادة المحاولة",
    language: "اللغة",
    unknown: "غير محدد",
    project: "المشروع",
    noDescription: "لم يتم تقديم وصف للمشروع.",
    clientFiles: "ملفات العميل",
    deliverables: "ملفات المشروع النهائية",
    noFiles: "لا توجد ملفات حتى الآن.",
    view: "عرض",
    download: "تحميل",
    upload: "اختيار ملف",
    uploading: "جارٍ رفع الملف...",
    uploadHint: "PDF أو صور أو مستندات · الحد الأقصى 20 ميغابايت",
    uploadError: "تعذر رفع هذا الملف.",
    uploadSuccess: "تم رفع الملف بنجاح.",
    fileError: "تعذر إنشاء رابط الملف.",
    projectId: "مرجع المشروع",
    back: "جميع المشاريع",
    openProject: "نظرة عامة على المشروع",
    projectNumber: "مرجع المشروع",
    information: "معلومات المشروع",
    files: "الملفات والمستندات",
    management: "إدارة المشروع",
    attachment: "مستند أرسله العميل",
    deliverable: "مستند المشروع النهائي",
    noEmail: "لا يوجد بريد إلكتروني",
    selected: "الملف المحدد",
    uploadTitle: "إضافة ملف نهائي",
    uploadDescription: "شارك مستنداً نهائياً مع العميل.",
    opening: "جارٍ الفتح...",
    statusHint: "حدّث مرحلة المشروع لإبقاء العميل على اطلاع.",
    searchResults: "عرض",
    of: "من",
    projectsLabel: "مشاريع",
    fileLimit: "يجب ألا يتجاوز حجم الملف 20 ميغابايت.",
    navHome: "الرئيسية",
    navServices: "الخدمات",
    navProjects: "المشاريع",
    navAbout: "من نحن",
    navContact: "اتصل بنا",
    navDashboard: "لوحة التحكم",
  },
};

const publicNavigation: {
  id: PublicPage;
  labelKey: "navHome" | "navServices" | "navProjects" | "navAbout" | "navContact";
  symbolClass: string;
}[] = [
  { id: "home", labelKey: "navHome", symbolClass: "nav-symbol-1" },
  { id: "services", labelKey: "navServices", symbolClass: "nav-symbol-2" },
  { id: "projects", labelKey: "navProjects", symbolClass: "nav-symbol-3" },
  { id: "about", labelKey: "navAbout", symbolClass: "nav-symbol-4" },
  { id: "contact", labelKey: "navContact", symbolClass: "nav-symbol-5" },
];

function getClientName(project: Project) {
  return (
    project.full_name ||
    project.client_name ||
    project.name ||
    project.project_details?.projectType ||
    "Client"
  );
}

function getClientEmail(project: Project) {
  return project.email || project.client_email || "";
}

function getProjectDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getFileName(path: string) {
  const name = path.split("/").pop() || path;
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "A";
}

function getFileExtension(path: string) {
  const name = getFileName(path);
  const extension = name.split(".").pop()?.toUpperCase();
  return extension && extension !== name.toUpperCase()
    ? extension.slice(0, 5)
    : "FILE";
}

function AdminDashboard({
  language,
  onLanguageChange,
  onSignOut,
  onPublicNavigate,
  initialProjects = [],
  onNavigate,
  notificationProjectId,
  onNotificationProjectHandled,
  onBackHandlerChange,
}: Props) {
  const t = translations[language];
  const isArabic = language === "ar";

  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [weeklyAnalytics, setWeeklyAnalytics] = useState<WeeklyAnalytics | null>(null);
  const [audienceAnalytics, setAudienceAnalytics] = useState<AudienceAnalytics | null>(null);
  const [loading, setLoading] = useState(initialProjects.length === 0);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [pendingStatus, setPendingStatus] = useState("");
  const [updating, setUpdating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [openingFile, setOpeningFile] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "error">("success");
  const [selectedFileName, setSelectedFileName] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  useEffect(() => {
    if (!selectedProjectId) {
      onBackHandlerChange?.(null);
      return;
    }

    const handleBack = () => {
      goBackToProjects();
      return true;
    };

    onBackHandlerChange?.(handleBack);

    return () => {
      onBackHandlerChange?.(null);
    };
  }, [selectedProjectId, onBackHandlerChange]);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setLoadError(false);

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) throw new Error("No active session.");

      const response = await fetch(`${API_BASE}/api/admin`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      if (!response.ok) throw new Error(`Request failed: ${response.status}`);

      const result = await response.json();

      if (!result.success || !Array.isArray(result.projects)) {
        throw new Error("Invalid projects response.");
      }

      setProjects(result.projects);
      setAnalytics(result.analytics ?? null);
      setWeeklyAnalytics(result.weeklyAnalytics ?? null);
      setAudienceAnalytics(result.audienceAnalytics ?? null);
    } catch (error) {
      console.error("Admin projects loading error:", error);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    if (loading || !notificationProjectId) return;
    if (projects.some((project) => project.id === notificationProjectId)) {
      openProject(notificationProjectId);
    }
    onNotificationProjectHandled?.();
  }, [loading, notificationProjectId, projects, onNotificationProjectHandled]);

  useEffect(() => {
    if (selectedProject) {
      setPendingStatus(selectedProject.status || "new");
    }
  }, [selectedProject]);

  const filteredProjects = useMemo(() => {
    const term = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesFilter =
        filter === "all" || (project.status || "new") === filter;

      const matchesSearch =
        !term ||
        getClientName(project).toLowerCase().includes(term) ||
        getClientEmail(project).toLowerCase().includes(term) ||
        String(project.service || "").toLowerCase().includes(term) ||
        String(project.project_details?.location || "").toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [projects, search, filter]);

  const activeCount = projects.filter((project) =>
    ["approved", "in_progress", "design_review", "revisions"].includes(
      project.status || "new"
    )
  ).length;

  const completedCount = projects.filter((project) =>
    ["completed", "delivered"].includes(project.status || "")
  ).length;

  const newCount = projects.filter(
    (project) => (project.status || "new") === "new"
  ).length;

  function showNotice(message: string, type: "success" | "error") {
    setNotice(message);
    setNoticeType(type);
  }

  function openProject(projectId: string) {
    setSelectedProjectId(projectId);
    setNotice("");
    setSelectedFileName("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBackToProjects() {
    setSelectedProjectId(null);
    setNotice("");
    setSelectedFileName("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function getAccessToken() {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error("No active session.");
    return token;
  }

  async function openProjectFile(filePath: string, download: boolean) {
    if (!selectedProject) return;

    setOpeningFile(filePath);
    setNotice("");

    try {
      const token = await getAccessToken();

      const response = await fetch(`${API_BASE}/api/admin`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: selectedProject.id,
          filePath,
          download,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.signedUrl) {
        throw new Error(result?.error || t.fileError);
      }

      window.open(result.signedUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Project file access error:", error);
      showNotice(t.fileError, "error");
    } finally {
      setOpeningFile(null);
    }
  }

  async function uploadDeliverable(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !selectedProject) return;

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      showNotice(file.size > MAX_FILE_SIZE ? t.fileLimit : t.uploadError, "error");
      event.target.value = "";
      setSelectedFileName("");
      return;
    }

    setUploading(true);
    setNotice("");

    try {
      const token = await getAccessToken();
      const formData = new FormData();
      formData.append("projectId", selectedProject.id);
      formData.append("file", file);

      const response = await fetch(`${API_BASE}/api/admin`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(result?.error || t.uploadError);
      }

      const updatedPaths: string[] = Array.isArray(result.deliverable_paths)
        ? result.deliverable_paths
        : [...(selectedProject.deliverable_paths || []), result.filePath];

      setProjects((current) =>
        current.map((project) =>
          project.id === selectedProject.id
            ? { ...project, deliverable_paths: updatedPaths }
            : project
        )
      );

      setSelectedFileName("");
      showNotice(t.uploadSuccess, "success");
    } catch (error) {
      console.error("Deliverable upload error:", error);
      showNotice(t.uploadError, "error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function updateProjectStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedProject || !pendingStatus) return;

    setUpdating(true);
    setNotice("");

    try {
      const token = await getAccessToken();

      const response = await fetch(`${API_BASE}/api/admin`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: selectedProject.id,
          status: pendingStatus,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || result?.success === false) {
        throw new Error(result?.error || "Status update failed.");
      }

      setProjects((current) =>
        current.map((project) =>
          project.id === selectedProject.id
            ? { ...project, status: pendingStatus }
            : project
        )
      );

      showNotice(t.updated, "success");
    } catch (error) {
      console.error("Project status update error:", error);
      showNotice(t.updateError, "error");
    } finally {
      setUpdating(false);
    }
  }

  function statusLabel(status?: string) {
    const key = status === "completed" ? "completedStatus" : status || "new";
    return t[key as keyof typeof t] || status || t.unknown;
  }

  function renderFileList(paths: string[], type: "client" | "deliverable") {
    if (paths.length === 0) {
      return (
        <div className="admin-file-empty">
          <span className="admin-empty-file-icon" aria-hidden="true">⌑</span>
          <p>{t.noFiles}</p>
        </div>
      );
    }

    return (
      <div className="admin-file-list">
        {paths.map((path, index) => (
          <article className="admin-file-row" key={`${path}-${index}`}>
            <div className="admin-file-info">
              <span className="admin-file-icon" aria-hidden="true">
                {getFileExtension(path)}
              </span>
              <div className="admin-file-copy">
                <strong title={getFileName(path)}>{getFileName(path)}</strong>
                <small>{type === "client" ? t.attachment : t.deliverable}</small>
              </div>
            </div>

            <div className="admin-file-actions">
              <button
                type="button"
                className="admin-file-view"
                onClick={() => openProjectFile(path, false)}
                disabled={openingFile === path}
              >
                {openingFile === path ? t.opening : t.view}
              </button>
              <button
                type="button"
                className="admin-file-download"
                onClick={() => openProjectFile(path, true)}
                disabled={openingFile === path}
                aria-label={`${t.download} ${getFileName(path)}`}
                title={t.download}
              >
                <span aria-hidden="true">↓</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    );
  }

  return (
    <main
      className={`admin-app ${isArabic ? "admin-rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <header className="admin-header">
        <div className="admin-brand">
          <img
            className="admin-brand-logo"
            src={LOGO_PATH}
            alt="Archi Pure"
            style={{
              display: "block",
              width: "76px",
              height: "auto",
              maxHeight: "58px",
              objectFit: "contain",
            }}
          />
          <div>
            <strong>{t.brand}</strong>
            <span>{t.admin}</span>
          </div>
        </div>

        <div
          className="admin-header-actions"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            flexWrap: "nowrap",
            gap: "clamp(6px, 1.2vw, 18px)",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          <NotificationsBell language={language} onNavigate={onNavigate} />

          <label className="admin-language">
            <span>{t.language}</span>
            <select
              value={language}
              onChange={(event) =>
                onLanguageChange(event.target.value as Language)
              }
              aria-label={t.language}
            >
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="ar">AR</option>
            </select>
          </label>

          <button type="button" className="admin-logout" onClick={onSignOut}>
            <span aria-hidden="true">↗</span>
            {t.logout}
          </button>
        </div>
      </header>

      <div className="admin-content">
        {selectedProject ? (
          <section className="admin-detail-section">
            <div className="admin-detail-heading">
              <button
                type="button"
                className="admin-back-button"
                onClick={goBackToProjects}
              >
                <span aria-hidden="true">{isArabic ? "→" : "←"}</span>
                {t.back}
              </button>

              <div className="admin-detail-heading-main">
                <span className="admin-eyebrow">{t.projectNumber}</span>
                <h1>{t.openProject}</h1>
                <span className="admin-reference">{selectedProject.id}</span>
              </div>
            </div>

            <div className="admin-detail-layout">
              <div className="admin-detail-main">
                <section className="admin-panel admin-client-panel">
                  <div className="admin-client-identity">
                    <span className="admin-client-avatar">
                      {getInitial(getClientName(selectedProject))}
                    </span>
                    <div className="admin-client-copy">
                      <span className="admin-eyebrow">{t.client}</span>
                      <h2>{getClientName(selectedProject)}</h2>
                      <p>{getClientEmail(selectedProject) || t.noEmail}</p>
                    </div>
                  </div>

                  <span
                    className={`admin-status status-${selectedProject.status || "new"}`}
                  >
                    <span className="admin-status-dot" />
                    {statusLabel(selectedProject.status)}
                  </span>
                </section>

                <section className="admin-panel admin-information-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <span className="admin-eyebrow">{t.project}</span>
                      <h2>{t.information}</h2>
                    </div>
                    <span className="admin-panel-index">01</span>
                  </div>

                  <div className="admin-detail-grid">
                    <div className="admin-info-item">
                      <span>{t.service}</span>
                      <strong>{selectedProject.service || t.unknown}</strong>
                    </div>
                    <div className="admin-info-item">
                      <span>{t.date}</span>
                      <strong>{getProjectDate(selectedProject.created_at)}</strong>
                    </div>
                    <div className="admin-info-item">
                      <span>{t.location}</span>
                      <strong>{selectedProject.project_details?.location || t.unknown}</strong>
                    </div>
                    <div className="admin-info-item">
                      <span>{t.budget}</span>
                      <strong>{selectedProject.project_details?.budget || t.unknown}</strong>
                    </div>
                    <div className="admin-info-item admin-info-wide">
                      <span>{t.email}</span>
                      <strong>{getClientEmail(selectedProject) || t.unknown}</strong>
                    </div>
                  </div>

                  <div className="admin-description">
                    <span>{t.description}</span>
                    <p>
                      {selectedProject.project_details?.description || t.noDescription}
                    </p>
                  </div>
                </section>

                <section className="admin-panel admin-files-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <span className="admin-eyebrow">{t.files}</span>
                      <h2>{t.clientFiles}</h2>
                    </div>
                    <span className="admin-panel-index">02</span>
                  </div>
                  {renderFileList(
                    Array.isArray(selectedProject.file_paths)
                      ? selectedProject.file_paths
                      : [],
                    "client"
                  )}
                </section>

                <section className="admin-panel admin-files-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <span className="admin-eyebrow">{t.files}</span>
                      <h2>{t.deliverables}</h2>
                    </div>
                    <span className="admin-panel-index">03</span>
                  </div>

                  {renderFileList(
                    Array.isArray(selectedProject.deliverable_paths)
                      ? selectedProject.deliverable_paths
                      : [],
                    "deliverable"
                  )}

                  <div className="admin-upload-area">
                    <div className="admin-upload-copy">
                      <span className="admin-upload-symbol" aria-hidden="true">+</span>
                      <div>
                        <strong>{t.uploadTitle}</strong>
                        <p>{t.uploadDescription}</p>
                      </div>
                    </div>

                    <input
                      ref={fileInputRef}
                      className="admin-file-input"
                      type="file"
                      onChange={(event) => {
                        setSelectedFileName(event.target.files?.[0]?.name || "");
                        uploadDeliverable(event);
                      }}
                      disabled={uploading}
                      aria-label={t.upload}
                    />

                    <div className="admin-upload-controls">
                      <button
                        type="button"
                        className="admin-upload-button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                      >
                        <span aria-hidden="true">↑</span>
                        {uploading ? t.uploading : t.upload}
                      </button>
                      {selectedFileName && (
                        <span className="admin-selected-file">
                          {selectedFileName}
                        </span>
                      )}
                    </div>

                    <small className="admin-upload-hint">{t.uploadHint}</small>
                  </div>
                </section>
              </div>

              <aside className="admin-detail-sidebar">
                <section className="admin-panel admin-management-panel">
                  <div className="admin-panel-heading">
                    <div>
                      <span className="admin-eyebrow">{t.project}</span>
                      <h2>{t.management}</h2>
                    </div>
                    <span className="admin-panel-index">04</span>
                  </div>

                  <div className="admin-current-status">
                    <span>{t.status}</span>
                    <strong
                      className={`admin-status status-${selectedProject.status || "new"}`}
                    >
                      <span className="admin-status-dot" />
                      {statusLabel(selectedProject.status)}
                    </strong>
                  </div>

                  <form className="admin-status-form" onSubmit={updateProjectStatus}>
                    <label htmlFor="admin-project-status">{t.status}</label>
                    <div className="admin-select-wrap">
                      <select
                        id="admin-project-status"
                        value={pendingStatus}
                        onChange={(event) => setPendingStatus(event.target.value)}
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {statusLabel(status)}
                          </option>
                        ))}
                      </select>
                      <span aria-hidden="true">⌄</span>
                    </div>

                    <p className="admin-status-hint">{t.statusHint}</p>

                    <button
                      type="submit"
                      disabled={
                        updating ||
                        pendingStatus === (selectedProject.status || "new")
                      }
                    >
                      {updating ? t.updating : t.update}
                      <span aria-hidden="true">{isArabic ? "←" : "→"}</span>
                    </button>
                  </form>
                </section>

                <section className="admin-reference-card">
                  <span className="admin-eyebrow">{t.projectNumber}</span>
                  <strong>{selectedProject.id}</strong>
                  <img
                    className="admin-reference-decoration"
                    src={LOGO_PATH}
                    alt=""
                    aria-hidden="true"
                    style={{
                      width: "100px",
                      height: "auto",
                      maxHeight: "80px",
                      objectFit: "contain",
                    }}
                  />
                </section>
              </aside>
            </div>

            {notice && (
              <div className={`admin-notice ${noticeType}`} role="status">
                <span aria-hidden="true">
                  {noticeType === "success" ? "✓" : "!"}
                </span>
                {notice}
              </div>
            )}
          </section>
        ) : (
          <>
            <div className="admin-page-heading">
              <div>
                <span className="admin-eyebrow">{t.brand}</span>
                <h1>{t.overview}</h1>
                <p className="admin-heading-subtitle">{t.admin}</p>
              </div>

              <button
                type="button"
                className="admin-refresh"
                onClick={loadProjects}
                disabled={loading}
              >
                <span
                  aria-hidden="true"
                  className={loading ? "admin-spinning" : ""}
                >
                  ↻
                </span>
                {t.refresh}
              </button>
            </div>

            <section className="admin-stats">
              <article className="admin-stat-card">
                <div className="admin-stat-top">
                  <span>{t.total}</span>
                  <span className="admin-stat-number">01</span>
                </div>
                <strong>{projects.length.toString().padStart(2, "0")}</strong>
                <span className="admin-stat-bottom">{t.projects}</span>
              </article>

              <article className="admin-stat-card">
                <div className="admin-stat-top">
                  <span>{t.active}</span>
                  <span className="admin-stat-number">02</span>
                </div>
                <strong>{activeCount.toString().padStart(2, "0")}</strong>
                <span className="admin-stat-bottom">{t.projects}</span>
              </article>

              <article className="admin-stat-card">
                <div className="admin-stat-top">
                  <span>{t.completed}</span>
                  <span className="admin-stat-number">03</span>
                </div>
                <strong>{completedCount.toString().padStart(2, "0")}</strong>
                <span className="admin-stat-bottom">{t.projects}</span>
              </article>

              <article className="admin-stat-card admin-stat-highlight">
                <div className="admin-stat-top">
                  <span>{t.newRequests}</span>
                  <span className="admin-stat-number">04</span>
                </div>
                <strong>{newCount.toString().padStart(2, "0")}</strong>
                <span className="admin-stat-bottom">{t.projects}</span>
              </article>
            </section>

                        <section className="admin-analytics-section">
              <div className="admin-section-heading">
                <div>
                  <span className="admin-eyebrow">{t.overview}</span>
                  <h2>{t.analytics}</h2>
                </div>
              </div>

              <div className="admin-analytics-grid">
                <article className="admin-analytics-card">
                  <span>{t.websiteVisits}</span>
                  <strong>{(analytics?.website_visits ?? 0).toLocaleString()}</strong>
                </article>
                <article className="admin-analytics-card">
                  <span>{t.uniqueVisitors}</span>
                  <strong>{(analytics?.unique_visitors ?? 0).toLocaleString()}</strong>
                </article>
                <article className="admin-analytics-card">
                  <span>{t.apkDownloads}</span>
                  <strong>{(analytics?.apk_downloads ?? 0).toLocaleString()}</strong>
                </article>
                <article className="admin-analytics-card">
                  <span>{t.appInstallations}</span>
                  <strong>{(analytics?.app_installations ?? 0).toLocaleString()}</strong>
                </article>
                <article className="admin-analytics-card">
                  <span>{t.registeredAccounts}</span>
                  <strong>{(analytics?.registered_accounts ?? 0).toLocaleString()}</strong>
                </article>
              </div>

              <div className="admin-weekly-panel">
                <div className="admin-weekly-heading">
                  <div>
                    <span className="admin-eyebrow">{t.analytics}</span>
                    <h3>{t.weeklyOverview}</h3>
                  </div>
                  {weeklyAnalytics && (
                    <span className="admin-weekly-date">
                      {weeklyAnalytics.week_start} — {weeklyAnalytics.week_end}
                    </span>
                  )}
                </div>

                {weeklyAnalytics ? (
                  <>
                    <div className="admin-weekly-grid">
                      {([
                        { label: t.websiteVisits, key: "website_visits" },
                        { label: t.uniqueVisitors, key: "unique_visitors" },
                        { label: t.newAccounts, key: "new_accounts" },
                        { label: t.projectRequests, key: "new_requests" },
                        { label: t.statusChanges, key: "status_changes" },
                        { label: t.deliverables, key: "deliverables" },
                      ] as const).map((metric) => {
                        const current = weeklyAnalytics.current[metric.key];
                        const previous = weeklyAnalytics.previous[metric.key];
                        const change = previous === 0
                          ? null
                          : Math.round(((current - previous) / previous) * 100);

                        return (
                          <article className="admin-weekly-card" key={metric.key}>
                            <span>{metric.label}</span>
                            <strong>{current.toLocaleString()}</strong>
                            <div className="admin-weekly-comparison">
                              <span>{t.previousWeek}: {previous.toLocaleString()}</span>
                              <span className={
                                change === null ? "neutral" : change > 0 ? "positive" : change < 0 ? "negative" : "neutral"
                              }>
                                {change === null
                                  ? t.noBaseline
                                  : `${change > 0 ? "+" : ""}${change}%`}
                              </span>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    <div className="admin-daily-panel">
                      <h4>{t.dailyActivity}</h4>
                      <div className="admin-daily-chart">
                        {weeklyAnalytics.daily.map((day) => {
                          const maxValue = Math.max(
                            1,
                            ...weeklyAnalytics.daily.map((item) =>
                              Math.max(item.visits, item.new_requests)
                            )
                          );

                          return (
                            <div className="admin-daily-column" key={day.date}>
                              <div className="admin-daily-bars">
                                <div
                                  className="admin-daily-bar visits"
                                  style={{ height: `${(day.visits / maxValue) * 100}%` }}
                                  title={`${t.visits}: ${day.visits}`}
                                />
                                <div
                                  className="admin-daily-bar requests"
                                  style={{ height: `${(day.new_requests / maxValue) * 100}%` }}
                                  title={`${t.projectRequests}: ${day.new_requests}`}
                                />
                              </div>
                              <span>{day.date.slice(5)}</span>
                              <small>{day.visits + day.new_requests}</small>
                            </div>
                          );
                        })}
                      </div>
                      <div className="admin-chart-legend">
                        <span><i className="visits" />{t.visits}</span>
                        <span><i className="requests" />{t.projectRequests}</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="admin-audience-empty">{t.noAudienceData}</p>
                )}
              </div>

              <div className="admin-audience-panel">
                <div className="admin-weekly-heading">
                  <div>
                    <span className="admin-eyebrow">{t.analytics}</span>
                    <h3>{t.audience}</h3>
                  </div>
                </div>

                {audienceAnalytics ? (
                  <>
                    <div className="admin-audience-summary">
                      <article>
                        <span>{t.newVisitors}</span>
                        <strong>{audienceAnalytics.new_visitors.toLocaleString()}</strong>
                      </article>
                      <article>
                        <span>{t.returningVisitors}</span>
                        <strong>{audienceAnalytics.returning_visitors.toLocaleString()}</strong>
                      </article>
                    </div>

                    <div className="admin-audience-grid">
                      {([
                        { title: t.countries, items: audienceAnalytics.countries },
                        { title: t.cities, items: audienceAnalytics.cities },
                        { title: t.trafficSources, items: audienceAnalytics.traffic_sources },
                        { title: t.devices, items: audienceAnalytics.devices },
                        { title: t.browsers, items: audienceAnalytics.browsers },
                      ]).map((group) => (
                        <article className="admin-audience-card" key={group.title}>
                          <h4>{group.title}</h4>
                          {group.items.length > 0 ? (
                            group.items.slice(0, 6).map((item) => (
                              <div className="admin-audience-row" key={item.name}>
                                <span title={item.name}>{item.name}</span>
                                <strong>{item.visits.toLocaleString()}</strong>
                              </div>
                            ))
                          ) : (
                            <p>{t.unknown}</p>
                          )}
                        </article>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="admin-audience-empty">{t.noAudienceData}</p>
                )}
              </div>
            </section><MobilePortfolioManager language={language} />

            <section className="admin-project-section">
              <div className="admin-section-heading">
                <div>
                  <span className="admin-eyebrow">{t.overview}</span>
                  <h2>{t.projects}</h2>
                </div>
                <span className="admin-project-count">
                  {filteredProjects.length.toString().padStart(2, "0")}
                  <span> / {projects.length.toString().padStart(2, "0")}</span>
                </span>
              </div>

              <div className="admin-toolbar">
                <label className="admin-search-wrap">
                  <span aria-hidden="true">⌕</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={t.search}
                    aria-label={t.search}
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </label>

                <label className="admin-filter-wrap">
                  <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    aria-label={t.all}
                  >
                    <option value="all">{t.all}</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                  <span aria-hidden="true">⌄</span>
                </label>
              </div>

              <div className="admin-results-line">
                {t.searchResults} <strong>{filteredProjects.length}</strong>{" "}
                {t.of} {projects.length} {t.projectsLabel}
              </div>

              {loading ? (
                <div className="admin-state">
                  <span className="admin-loader" />
                  <p>{t.loading}</p>
                </div>
              ) : loadError ? (
                <div className="admin-state admin-error">
                  <span className="admin-state-icon">!</span>
                  <p>{t.loadError}</p>
                  <button type="button" onClick={loadProjects}>
                    {t.retry}
                  </button>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="admin-state">
                  <span className="admin-state-icon">⌑</span>
                  <p>{t.noProjects}</p>
                </div>
              ) : (
                <div className="admin-project-list">
                  {filteredProjects.map((project, index) => (
                    <button
                      type="button"
                      className="admin-project-row"
                      key={project.id}
                      onClick={() => openProject(project.id)}
                    >
                      <span className="admin-project-index">
                        {(index + 1).toString().padStart(2, "0")}
                      </span>

                      <span className="admin-project-avatar">
                        {getInitial(getClientName(project))}
                      </span>

                      <span className="admin-project-main">
                        <strong>{getClientName(project)}</strong>
                        <small>
                          {project.service || t.project}
                          {getClientEmail(project)
                            ? ` · ${getClientEmail(project)}`
                            : ""}
                        </small>
                      </span>

                      <span className="admin-project-date">
                        {getProjectDate(project.created_at)}
                      </span>

                      <span
                        className={`admin-status status-${project.status || "new"}`}
                      >
                        <span className="admin-status-dot" />
                        {statusLabel(project.status)}
                      </span>

                      <span className="admin-project-arrow" aria-hidden="true">
                        {isArabic ? "←" : "→"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <footer className="admin-footer">
        <span>ARCHI PURE</span>
        <span>ARCHITECTURE · VISUALIZATION · DESIGN</span>
        <span>© 2026</span>
      </footer>

      <nav
        className="public-bottom-nav"
        aria-label="Main navigation"
        dir={isArabic ? "rtl" : "ltr"}
        style={{
          "--public-bg": "#f5f4f0",
          "--public-dark": "#242521",
          "--public-gold": "#b69b70",
          "--public-muted": "#77766f",
          "--public-line": "#dedbd3",
        } as React.CSSProperties}
      >
        {publicNavigation.map((item) => (
          <button
            key={item.id}
            type="button"
            className="public-nav-item"
            onClick={() => onPublicNavigate(item.id)}
          >
            <span
              className={`public-nav-symbol ${item.symbolClass}`}
              aria-hidden="true"
            />
            <span>{t[item.labelKey]}</span>
          </button>
        ))}
      </nav>
    </main>
  );
}

export default AdminDashboard;
