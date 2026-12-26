import { useEffect, useRef, useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import { supabase } from "./supabase";
import NotificationsBell from "./NotificationsBell";
import "./PublicSite.css";
import "./PublicBottomNavigation.css";

type Language = "en" | "fr" | "ar";
type NativeLanguagePickerPlugin = {
  present(options: { currentLanguage: Language }): Promise<{ language?: string }>; 
};

const NativeLanguagePicker = registerPlugin<NativeLanguagePickerPlugin>("NativeLanguagePicker");
type Page = "home" | "services" | "projects" | "about" | "contact";
type ProjectCategory = "interior" | "exterior" | "competitions" | "animations";

type Project = {
  id: string;
  src: string;
  category: Exclude<ProjectCategory, "animations">;
  alt: string;
};

type PublicSiteProps = {
  language: Language;
  onLanguageChange: (language: Language) => void;
  onLogin: () => void;
  onSignUp: () => void;
  isAuthenticated: boolean;
  onDashboard: () => void;
  onSubmitProject?: (serviceId?: string) => void;
  page?: Page;
  onPageChange?: (page: Page) => void;
  onNavigate?: (link: string) => void;
};

const projects: Project[] = [
  // Interior renders â€” 11 images
  {
    id: "interior-1",
    src: "/projects-optimized/interior-renders/1 (2).webp",
    category: "interior",
    alt: "Interior architectural render 1",
  },
  {
    id: "interior-2",
    src: "/projects-optimized/interior-renders/1.1.webp",
    category: "interior",
    alt: "Interior architectural render 2",
  },
  {
    id: "interior-3",
    src: "/projects-optimized/interior-renders/1.2.webp",
    category: "interior",
    alt: "Interior architectural render 3",
  },
  {
    id: "interior-4",
    src: "/projects-optimized/interior-renders/Enscape_2024-05-29-18-06-39.webp",
    category: "interior",
    alt: "Interior architectural render 4",
  },
  {
    id: "interior-5",
    src: "/projects-optimized/interior-renders/Scene 1.webp",
    category: "interior",
    alt: "Interior architectural render 5",
  },
  {
    id: "interior-6",
    src: "/projects-optimized/interior-renders/Scene 10(2)_upscale01.webp",
    category: "interior",
    alt: "Interior architectural render 6",
  },
  {
    id: "interior-7",
    src: "/projects-optimized/interior-renders/Scene 11.webp",
    category: "interior",
    alt: "Interior architectural render 7",
  },
  {
    id: "interior-8",
    src: "/projects-optimized/interior-renders/Scene 2.webp",
    category: "interior",
    alt: "Interior architectural render 8",
  },
  {
    id: "interior-9",
    src: "/projects-optimized/interior-renders/Scene 3.webp",
    category: "interior",
    alt: "Interior architectural render 9",
  },
  {
    id: "interior-10",
    src: "/projects-optimized/interior-renders/Scene 4.webp",
    category: "interior",
    alt: "Interior architectural render 10",
  },
  {
    id: "interior-11",
    src: "/projects-optimized/interior-renders/Scene 5_inpainting07.webp",
    category: "interior",
    alt: "Interior architectural render 11",
  },

  // Exterior renders â€” 12 images
  {
    id: "exterior-1",
    src: "/projects-optimized/exterior-renders/11.webp",
    category: "exterior",
    alt: "Exterior architectural render 1",
  },
  {
    id: "exterior-2",
    src: "/projects-optimized/exterior-renders/17.webp",
    category: "exterior",
    alt: "Exterior architectural render 2",
  },
  {
    id: "exterior-3",
    src: "/projects-optimized/exterior-renders/2 (2).webp",
    category: "exterior",
    alt: "Exterior architectural render 3",
  },
  {
    id: "exterior-4",
    src: "/projects-optimized/exterior-renders/2.1.webp",
    category: "exterior",
    alt: "Exterior architectural render 4",
  },
  {
    id: "exterior-5",
    src: "/projects-optimized/exterior-renders/4 (3).webp",
    category: "exterior",
    alt: "Exterior architectural render 5",
  },
  {
    id: "exterior-6",
    src: "/projects-optimized/exterior-renders/4 (4).webp",
    category: "exterior",
    alt: "Exterior architectural render 6",
  },
  {
    id: "exterior-7",
    src: "/projects-optimized/exterior-renders/5.webp",
    category: "exterior",
    alt: "Exterior architectural render 7",
  },
  {
    id: "exterior-8",
    src: "/projects-optimized/exterior-renders/7.webp",
    category: "exterior",
    alt: "Exterior architectural render 8",
  },
  {
    id: "exterior-9",
    src: "/projects-optimized/exterior-renders/8.webp",
    category: "exterior",
    alt: "Exterior architectural render 9",
  },
  {
    id: "exterior-10",
    src: "/projects-optimized/exterior-renders/Enscape_2024-05-29-18-01-30.webp",
    category: "exterior",
    alt: "Exterior architectural render 10",
  },
  {
    id: "exterior-11",
    src: "/projects-optimized/exterior-renders/pers.webp",
    category: "exterior",
    alt: "Exterior architectural render 11",
  },
  {
    id: "exterior-12",
    src: "/projects-optimized/exterior-renders/Scene 5.webp",
    category: "exterior",
    alt: "Exterior architectural render 12",
  },

  // National competitions â€” 8 images
  {
    id: "competition-1",
    src: "/projects-optimized/national-competitions/14.webp",
    category: "competitions",
    alt: "National architecture competition project 1",
  },
  {
    id: "competition-2",
    src: "/projects-optimized/national-competitions/15.webp",
    category: "competitions",
    alt: "National architecture competition project 2",
  },
  {
    id: "competition-3",
    src: "/projects-optimized/national-competitions/4.1.webp",
    category: "competitions",
    alt: "National architecture competition project 3",
  },
  {
    id: "competition-4",
    src: "/projects-optimized/national-competitions/6.webp",
    category: "competitions",
    alt: "National architecture competition project 4",
  },
  {
    id: "competition-5",
    src: "/projects-optimized/national-competitions/7 (2).webp",
    category: "competitions",
    alt: "National architecture competition project 5",
  },
  {
    id: "competition-6",
    src: "/projects-optimized/national-competitions/7 (3).webp",
    category: "competitions",
    alt: "National architecture competition project 6",
  },
  {
    id: "competition-7",
    src: "/projects-optimized/national-competitions/7 (4).webp",
    category: "competitions",
    alt: "National architecture competition project 7",
  },
  {
    id: "competition-8",
    src: "/projects-optimized/national-competitions/7.webp",
    category: "competitions",
    alt: "National architecture competition project 8",
  },
];

const animations = [
  {
    id: "animation-1",
    title: "Architectural Animation 01",
    videoId: "pH4M30XzvQs",
  },
  {
    id: "animation-2",
    title: "Architectural Animation 02",
    videoId: "e-S2OV8nSkQ",
  },
];

const content = {
  en: {
    nav: ["Home", "Services", "Projects", "About", "Contact"],
    submit: "Submit a project",
    dashboard: "Dashboard",
    eyebrow: "ARCHITECTURE · DESIGN · VISUALIZATION",
    title: "Spaces shaped\naround your vision.",
    intro:
      "We transform architectural ideas into thoughtful spaces and compelling visual experiences.",
    explore: "Explore our work",
    start: "Start a project",
    scroll: "SCROLL TO EXPLORE",
    servicesTitle: "What we do",
    servicesIntro: "From the first idea to the final visual experience.",
    services: [
      {
        title: "3D Modelling",
        description:
          "Detailed three-dimensional models that bring architectural concepts to life.",
        id: "3d_modelling",
      },
      {
        title: "Interior Rendering",
        description:
          "Atmospheric interior visuals with carefully considered materials and light.",
        id: "interior_rendering",
      },
      {
        title: "Exterior Rendering",
        description:
          "Realistic exterior imagery that communicates the character of a project.",
        id: "exterior_rendering",
      },
      {
        title: "Animation",
        description:
          "Moving visual experiences that reveal spaces from every perspective.",
        id: "animation",
      },
    ],
    projectsTitle: "Selected projects",
    projectsIntro:
      "A closer look at architecture through form, material and light.",
    categories: {
      interior: "Interior Renders",
      exterior: "Exterior Renders",
      competitions: "National Competitions",
      animations: "Animations",
    },
    imagePreview: "View project",
    closePreview: "Close preview",
    previous: "Previous image",
    next: "Next image",
    imageCounter: "Image",
    aboutTitle: "Design with purpose.",
    aboutText:
      "Archi Pure is an architecture and visualization studio focused on translating ideas into clear, meaningful visual experiences.",
    aboutSecond:
      "We believe every project deserves attention to proportion, atmosphere, materials and detail.",
    contactTitle: "Have a project in mind?",
    contactText: "Let's turn your idea into something tangible.",
    contactButton: "Get in touch",
    instagram: "Instagram",
    tiktok: "TikTok",
    login: "Sign in",
    signup: "Create account",
    chat: "Project chat",
    footer: "Architecture · Design · Visualization",
    servicesLink: "Discover our services",
    categoryCount: "projects",
  },

  fr: {
    nav: ["Accueil", "Services", "Projets", "À propos", "Contact"],
    submit: "Soumettre un projet",
    dashboard: "Tableau de bord",
    eyebrow: "ARCHITECTURE · DESIGN · VISUALISATION",
    title: "Des espaces pensés\npour votre vision.",
    intro:
      "Nous transformons les idées architecturales en espaces réfléchis et en expériences visuelles inspirantes.",
    explore: "Découvrir nos projets",
    start: "Démarrer un projet",
    scroll: "DÉFILER POUR EXPLORER",
    servicesTitle: "Nos services",
    servicesIntro: "De la première idée à l'expérience visuelle finale.",
    services: [
      {
        title: "Modélisation 3D",
        description:
          "Des modèles tridimensionnels détaillés qui donnent vie aux concepts architecturaux.",
        id: "3d_modelling",
      },
      {
        title: "Rendu intérieur",
        description:
          "Des visuels intérieurs immersifs, travaillés autour des matériaux et de la lumière.",
        id: "interior_rendering",
      },
      {
        title: "Rendu extérieur",
        description:
          "Des images extérieures réalistes qui révèlent le caractère d'un projet.",
        id: "exterior_rendering",
      },
      {
        title: "Animation",
        description:
          "Des expériences visuelles animées pour découvrir les espaces sous tous les angles.",
        id: "animation",
      },
    ],
    projectsTitle: "Projets sélectionnés",
    projectsIntro:
      "L'architecture révélée à travers les formes, les matières et la lumière.",
    categories: {
      interior: "Rendus intérieurs",
      exterior: "Rendus extérieurs",
      competitions: "Concours nationaux",
      animations: "Animations",
    },
    imagePreview: "Voir le projet",
    closePreview: "Fermer l'aperçu",
    previous: "Image précédente",
    next: "Image suivante",
    imageCounter: "Image",
    aboutTitle: "Le design avec intention.",
    aboutText:
      "Archi Pure est un studio d'architecture et de visualisation qui transforme les idées en expériences visuelles claires et expressives.",
    aboutSecond:
      "Chaque projet mérite une attention particulière aux proportions, à l'atmosphère, aux matériaux et aux détails.",
    contactTitle: "Un projet en tête ?",
    contactText: "Donnons forme à votre idée.",
    contactButton: "Nous contacter",
    instagram: "Instagram",
    tiktok: "TikTok",
    login: "Se connecter",
    signup: "Créer un compte",
    chat: "Discussion du projet",
    footer: "Architecture · Design · Visualisation",
    servicesLink: "Découvrir nos services",
    categoryCount: "projets",
  },

  ar: {
    nav: ["الرئيسية", "خدماتنا", "مشاريعنا", "من نحن", "اتصل بنا"],
    submit: "إرسال مشروع",
    dashboard: "لوحة التحكم",
    eyebrow: "الهندسة المعمارية · التصميم · التصور",
    title: "مساحات تتشكل\nوفق رؤيتك.",
    intro:
      "نحوّل الأفكار المعمارية إلى مساحات مدروسة وتجارب بصرية مميزة.",
    explore: "اكتشف أعمالنا",
    start: "ابدأ مشروعاً",
    scroll: "اكتشف المزيد",
    servicesTitle: "ماذا نقدم",
    servicesIntro: "من الفكرة الأولى إلى التجربة البصرية النهائية.",
    services: [
      {
        title: "النمذجة ثلاثية الأبعاد",
        description:
          "نماذج ثلاثية الأبعاد دقيقة تجسّد المفاهيم المعمارية.",
        id: "3d_modelling",
      },
      {
        title: "التصميم الداخلي",
        description:
          "تصورات داخلية واقعية تهتم بالمواد والإضاءة والأجواء.",
        id: "interior_rendering",
      },
      {
        title: "التصميم الخارجي",
        description:
          "صور خارجية واقعية تبرز طابع المشروع المعماري.",
        id: "exterior_rendering",
      },
      {
        title: "الرسوم المتحركة",
        description:
          "تجارب بصرية متحركة لاستكشاف المساحات من جميع الزوايا.",
        id: "animation",
      },
    ],
    projectsTitle: "مشاريع مختارة",
    projectsIntro:
      "اكتشف العمارة من خلال الأشكال والمواد والضوء.",
    categories: {
      interior: "التصاميم الداخلية",
      exterior: "التصاميم الخارجية",
      competitions: "المسابقات الوطنية",
      animations: "الرسوم المتحركة",
    },
    imagePreview: "عرض المشروع",
    closePreview: "إغلاق المعاينة",
    previous: "الصورة السابقة",
    next: "الصورة التالية",
    imageCounter: "صورة",
    aboutTitle: "تصميم برؤية وهدف.",
    aboutText:
      "Archi Pure استوديو للهندسة المعمارية والتصور ثلاثي الأبعاد، نعمل على تحويل الأفكار إلى تجارب بصرية واضحة وذات معنى.",
    aboutSecond:
      "نؤمن بأن كل مشروع يستحق الاهتمام بالتناسق والأجواء والمواد والتفاصيل.",
    contactTitle: "هل لديك مشروع في ذهنك؟",
    contactText: "دعنا نحوّل فكرتك إلى واقع.",
    contactButton: "تواصل معنا",
    instagram: "إنستغرام",
    tiktok: "تيك توك",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    chat: "محادثة المشروع",
    footer: "الهندسة المعمارية · التصميم · التصور",
    servicesLink: "اكتشف خدماتنا",
    categoryCount: "مشاريع",
  },
};

const categoryOrder: ProjectCategory[] = [
  "interior",
  "exterior",
  "competitions",
  "animations",
];

function getPageFromIndex(index: number): Page {
  const pages: Page[] = [
    "home",
    "services",
    "projects",
    "about",
    "contact",
  ];
  return pages[index] ?? "home";
}

export default function PublicSite({
  language,
  onLanguageChange,
  onLogin,
  onSignUp,
  isAuthenticated,
  onDashboard,
  onSubmitProject,
  page,
  onPageChange,
  onNavigate,
}: PublicSiteProps) {
  const [internalPage, setInternalPage] = useState<Page>("home");
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);

  const handleLanguageButtonClick = async () => {
    if (Capacitor.getPlatform() === "android") {
      try {
        const result = await NativeLanguagePicker.present({
          currentLanguage: language,
        });

        if (result.language === "en" || result.language === "fr" || result.language === "ar") {
          onLanguageChange(result.language);
        }
      } catch (error) {
        console.error("Native language picker error:", error);
      }
      return;
    }

    setLanguageMenuOpen((open) => !open);
  };

  useEffect(() => {
    if (!languageMenuOpen) return;

    const handleOutsideClick = (event: PointerEvent) => {
      if (
        languageMenuRef.current &&
        !languageMenuRef.current.contains(event.target as Node)
      ) {
        setLanguageMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLanguageMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [languageMenuOpen]);
  const [openCategory, setOpenCategory] =
    useState<ProjectCategory | null>(null);
  const [lightboxImages, setLightboxImages] = useState<Project[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [activeVideo, setActiveVideo] = useState<{
  videoId: string;
  title: string;
} | null>(null);
  const [featuredOffset, setFeaturedOffset] = useState(0);
  const [featuredVisible, setFeaturedVisible] = useState(true);
  const [galleryProjects, setGalleryProjects] = useState<Project[]>(projects);
  const [galleryAnimations, setGalleryAnimations] = useState<
    Array<{ id: string; title: string; videoId: string }>
  >(animations);

  useEffect(() => {
    let cancelled = false;

    const loadSharedPortfolio = async () => {
      const { data: projectRows, error: projectError } = await supabase
        .from("portfolio_projects")
        .select("id, category, title")
        .eq("published", true)
        .order("sort_order", { ascending: true });

      if (cancelled || projectError || !projectRows?.length) return;

      const projectIds = projectRows.map((project) => project.id);

      const { data: mediaRows, error: mediaError } = await supabase
        .from("portfolio_media")
        .select("id, project_id, media_type, storage_path, external_url, alt_text, sort_order")
        .in("project_id", projectIds)
        .order("sort_order", { ascending: true });

      if (cancelled || mediaError || !mediaRows) return;

      const localizedText = (value: unknown, fallback: string): string => {
        if (typeof value === "string") return value;

        if (value && typeof value === "object") {
          const translations = value as Record<string, unknown>;
          const selected =
            translations[language] ??
            translations.en ??
            translations.fr ??
            translations.ar;

          if (typeof selected === "string") return selected;
        }

        return fallback;
      };

      const nextProjects = [...projects];
      const nextAnimations = [...animations];

      for (const media of mediaRows) {
        const project = projectRows.find(
          (item) => item.id === media.project_id,
        );

        if (!project) continue;

        const title = localizedText(project.title, "Archi Pure Project");

        if (
          project.category === "animations" &&
          media.media_type === "video" &&
          media.external_url
        ) {
          const match = media.external_url.match(
            /(?:youtube\.com\/.*[?&]v=|youtu\.be\/|youtube-nocookie\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
          );

          const videoId =
            match?.[1] ??
            (/^[A-Za-z0-9_-]{11}$/.test(media.external_url)
              ? media.external_url
              : null);

          if (videoId) {
            nextAnimations.push({
              id: `portfolio-${media.id}`,
              title,
              videoId,
            });
          }

          continue;
        }

        if (
          media.media_type === "image" &&
          media.storage_path &&
          ["interior", "exterior", "competitions"].includes(project.category)
        ) {
          const { data } = supabase.storage
            .from("portfolio-images")
            .getPublicUrl(media.storage_path);

          nextProjects.push({
            id: `portfolio-${media.id}`,
            src: data.publicUrl,
            category: project.category as Project["category"],
            alt: localizedText(media.alt_text, title),
          });
        }
      }

      if (!cancelled) {
        setGalleryProjects(nextProjects);
        setGalleryAnimations(nextAnimations);
      }
    };

    void loadSharedPortfolio();

    return () => {
      cancelled = true;
    };
  }, [language]);

  useEffect(() => {
    let changeTimeout: number | undefined;

    const interval = window.setInterval(() => {
      setFeaturedVisible(false);

      changeTimeout = window.setTimeout(() => {
        setFeaturedOffset(
          (current) => (current + 1) % galleryProjects.length,
        );
        setFeaturedVisible(true);
      }, 700);
    }, 6000);

    return () => {
      window.clearInterval(interval);
      if (changeTimeout !== undefined) {
        window.clearTimeout(changeTimeout);
      }
    };
  }, [galleryProjects.length]);

  const featuredProjects = Array.from(
    { length: Math.min(3, galleryProjects.length) },
    (_, index) =>
      galleryProjects[(featuredOffset + index) % galleryProjects.length],
  );

  const currentPage = page ?? internalPage;
  const t = content[language];
  const isArabic = language === "ar";

  const direction: CSSProperties["direction"] = isArabic ? "rtl" : "ltr";

  const navigate = (nextPage: Page) => {
    setInternalPage(nextPage);
    onPageChange?.(nextPage);
    setOpenCategory(null);

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const openProjectImage = (image: Project, category: ProjectCategory) => {
    const categoryImages = galleryProjects.filter(
      (project) => project.category === category,
    );

    setLightboxImages(categoryImages);
    setLightboxIndex(
      Math.max(
        0,
        categoryImages.findIndex((project) => project.id === image.id),
      ),
    );
  };

  const closeLightbox = () => {
    setLightboxImages([]);
    setLightboxIndex(0);
  };

  const showPreviousImage = () => {
    setLightboxIndex((current) =>
      current <= 0 ? lightboxImages.length - 1 : current - 1,
    );
  };

  const showNextImage = () => {
    setLightboxIndex((current) =>
      current >= lightboxImages.length - 1 ? 0 : current + 1,
    );
  };

  const activeLightboxImage = lightboxImages[lightboxIndex];

  const renderHeader = () => (
    <header className="public-header">
      <button
        type="button"
        className="public-brand"
        onClick={() => navigate("home")}
        aria-label="Archi Pure home"
      >
        <img
          src="/archi-pure-logo.jpg.png"
          alt="Archi Pure"
          className="public-logo"
        />
      </button>

      <nav className="public-desktop-nav" aria-label="Main navigation">
        {t.nav.map((item, index) => {
          const targetPage = getPageFromIndex(index);

          return (
            <button
              key={targetPage}
              type="button"
              className={`public-nav-link ${
                currentPage === targetPage ? "active" : ""
              }`}
              onClick={() => navigate(targetPage)}
            >
              {item}
            </button>
          );
        })}
      </nav>

      <div className="public-header-actions">
        {isAuthenticated && (
          <NotificationsBell language={language} onNavigate={onNavigate} />
        )}
        <div className="public-language-switcher" ref={languageMenuRef}>
          <button
            type="button"
            className="public-language-trigger"
            onClick={handleLanguageButtonClick}
            aria-label="Choose language"
            aria-expanded={languageMenuOpen}
            aria-haspopup="true"
          >
            <span>{language.toUpperCase()}</span>
            <span className={`public-language-chevron ${languageMenuOpen ? "open" : ""}`}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="m2.5 4.5 3.5 3 3.5-3" />
              </svg>
            </span>
          </button>

          {languageMenuOpen && (
            <div className="public-language-menu">
              {([
                { code: "en", label: "English" },
                { code: "fr", label: "Français" },
                { code: "ar", label: "العربية" },
              ] as const).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={`public-language-option ${
                    language === item.code ? "active" : ""
                  }`}
                  onClick={() => {
                    onLanguageChange(item.code);
                    setLanguageMenuOpen(false);
                  }}
                >
                  <span>{item.label}</span>
                  {language === item.code && (
                    <span className="public-language-check">✓</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {isAuthenticated ? (
          <button
            type="button"
            className="public-header-cta"
            onClick={onDashboard}
          >
            {t.dashboard}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="public-login-button"
              onClick={onLogin}
            >
              {t.login}
            </button>
            <button
              type="button"
              className="public-header-cta"
              onClick={onSignUp}
            >
              {t.signup}
            </button>
          </>
        )}
      </div>
    </header>
  );

  const renderBottomNavigation = () => (
    <nav className="shared-bottom-nav" aria-label="Mobile navigation">
      {t.nav.map((item, index) => {
        const targetPage = getPageFromIndex(index);

        return (
          <button
            type="button"
            key={targetPage}
            className={`shared-bottom-nav-item ${
              currentPage === targetPage ? "active" : ""
            }`}
            onClick={() => navigate(targetPage)}
            aria-label={item}
          >
            <span className={`public-nav-symbol nav-symbol-${index + 1}`} />
            <span className="shared-bottom-nav-label">{item}</span>
          </button>
        );
      })}
    </nav>
  );

  const renderHome = () => (
    <main className="public-main public-home-page">
      <section className="public-hero">
        <div className="public-hero-content">
          <p className="public-eyebrow">{t.eyebrow}</p>
          <h1 className="public-hero-title">{t.title}</h1>
          <p className="public-hero-intro">{t.intro}</p>

          <div className="public-hero-actions">
            <button
              type="button"
              className="public-primary-button"
              onClick={() => navigate("projects")}
            >
              {t.explore}
            </button>
            <button
              type="button"
              className="public-secondary-button"
              onClick={() => onSubmitProject?.()}
            >
              {t.start}
            </button>

          </div>
        </div>

        <div className="public-hero-visual">
          <img
            src="/projects-optimized/exterior-renders/11.webp"
            alt="Archi Pure architectural visualization"
            className="public-hero-image"
          />
        </div>

        <span className="public-scroll-label">{t.scroll}</span>
      </section>

      <section className="public-home-services">
        <div className="public-section-heading">
          <p className="public-eyebrow">{t.eyebrow}</p>
          <h2>{t.servicesTitle}</h2>
          <p>{t.servicesIntro}</p>
        </div>

        <div className="public-services-grid">
          {t.services.map((service, index) => (
            <button
              type="button"
              className="public-service-card"
              key={service.id}
              onClick={() => onSubmitProject?.(service.id)}
            >
              <span className="public-service-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <span className="public-service-arrow">→</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="public-text-link"
          onClick={() => navigate("services")}
        >
          {t.servicesLink} →
        </button>
      </section>

      <section className="public-home-projects">
        <div className="public-section-heading">
          <p className="public-eyebrow">{t.eyebrow}</p>
          <h2>{t.projectsTitle}</h2>
          <p>{t.projectsIntro}</p>
        </div>

        <div className={`public-featured-preview ${featuredVisible ? "is-visible" : "is-hidden"}`}>
          {featuredProjects.map((project) => (
            <button
              type="button"
              key={project.id}
              className="public-featured-image"
              onClick={() => {
                navigate("projects");
                setOpenCategory(project.category);
                openProjectImage(project, project.category);
              }}
            >
              <img src={project.src} alt={project.alt} loading="lazy" />
            </button>
          ))}
        </div>

        <button
          type="button"
          className="public-primary-button"
          onClick={() => navigate("projects")}
        >
          {t.explore}
        </button>
      </section>
    </main>
  );

  const serviceImages = [
    "/projects-optimized/national-competitions/14.webp",
    "/projects-optimized/interior-renders/Scene 11.webp",
    "/projects-optimized/exterior-renders/11.webp",
    "/projects-optimized/exterior-renders/17.webp",
  ];

  const renderServices = () => (
    <main className="public-main public-inner-page public-services-page">
      <section className="public-page-intro public-services-intro">
        <p className="public-eyebrow">{t.eyebrow}</p>
        <h1>{t.servicesTitle}</h1>
        <p>{t.servicesIntro}</p>
        <span className="public-services-count">04 — SERVICES</span>
      </section>

      <section className="public-services-grid public-services-page-grid">
        {t.services.map((service, index) => (
          <article
            className="public-service-card public-service-image-card"
            key={service.id}
          >
            <img
              className="public-service-image"
              src={serviceImages[index]}
              alt={service.title}
              loading="lazy"
            />

            <div className="public-service-image-overlay" />

            <div className="public-service-card-top">
              <span className="public-service-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="public-service-category">
                ARCHI PURE / 0{index + 1}
              </span>
            </div>

            <div className="public-service-card-content">
              <h2>{service.title}</h2>
              <p>{service.description}</p>

              <button
                type="button"
                className="public-service-action"
                onClick={() => onSubmitProject?.(service.id)}
              >
                <span>{t.start}</span>
                <span className="public-service-action-arrow">↗</span>
              </button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
  const renderProjects = () => (
    <main className="public-main public-inner-page public-projects-page">
      <section className="public-page-intro">
        <p className="public-eyebrow">{t.eyebrow}</p>
        <h1>{t.projectsTitle}</h1>
        <p>{t.projectsIntro}</p>
      </section>

      <section className="public-project-accordions">
        {categoryOrder.map((category, index) => {
          const isOpen = openCategory === category;
          const categoryProjects = galleryProjects.filter(
            (project) => project.category === category,
          );
          const count =
            category === "animations"
              ? galleryAnimations.length
              : categoryProjects.length;

          return (
            <article
              className={`public-project-accordion ${
                isOpen ? "open" : ""
              }`}
              key={category}
            >
              <button
                type="button"
                className="public-project-accordion-trigger"
                onClick={() =>
                  setOpenCategory(isOpen ? null : category)
                }
                aria-expanded={isOpen}
              >
                <span className="public-project-accordion-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="public-project-accordion-title">
                  {t.categories[category]}
                </span>

                <span className="public-project-accordion-count">
                  {count}{" "}
                  {category === "animations"
                    ? language === "ar"
                      ? "ÙÙŠØ¯ÙŠÙˆÙ‡Ø§Øª"
                      : language === "fr"
                        ? "vidéos"
                        : "videos"
                    : t.categoryCount}
                </span>

                <span
                  className="public-project-accordion-icon"
                  aria-hidden="true"
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>

              {isOpen && (
                <div className="public-project-accordion-content">
                  {category === "animations" ? (
                    <div className="public-animation-grid">
                      {galleryAnimations.map((animation) => (
                        <article
                          className="public-animation-card"
                          key={animation.id}
                        >
                          <button
                            type="button"
                            className="public-animation-thumbnail"
                            onClick={() => setActiveVideo({
                              videoId: animation.videoId,
                              title: animation.title,
                            })}
                            aria-label={`Play ${animation.title}`}
                          >
                            <img
                              src={`https://img.youtube.com/vi/${animation.videoId}/hqdefault.jpg`}
                              alt={animation.title}
                              loading="lazy"
                            />
                            <span className="public-animation-play" aria-hidden="true">▶</span>
                          </button>
                          <h3>{animation.title}</h3>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="public-project-grid public-real-project-grid">
                      {categoryProjects.map((project) => (
                        <button
                          type="button"
                          className="public-project-card public-real-project-card"
                          key={project.id}
                          onClick={() =>
                            openProjectImage(project, category)
                          }
                          aria-label={`${t.imagePreview}: ${project.alt}`}
                        >
                          <div className="public-project-image-wrap">
                            <img
                              src={project.src}
                              alt={project.alt}
                              className="public-project-image"
                              loading="lazy"
                            />
                          </div>
                          <span className="public-project-caption">
                            {t.imagePreview} →
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>
    </main>
  );

  const renderAbout = () => (
    <main className="public-main public-inner-page public-about-page">
      <section className="public-page-intro">
        <p className="public-eyebrow">{t.eyebrow}</p>
        <h1>{t.aboutTitle}</h1>
      </section>

      <section className="public-about-content">
        <div className="public-about-image">
          <img
            src="/projects-optimized/interior-renders/Scene 11.webp"
            alt="Archi Pure interior visualization"
            loading="lazy"
          />
        </div>
        <div className="public-about-copy">
          <p>{t.aboutText}</p>
          <p>{t.aboutSecond}</p>
          <button
            type="button"
            className="public-primary-button"
            onClick={() => navigate("contact")}
          >
            {t.contactButton}
          </button>
        </div>
      </section>
    </main>
  );

  const renderContact = () => (
    <main className="public-main public-inner-page public-contact-page">
      <section className="public-page-intro">
        <p className="public-eyebrow">{t.eyebrow}</p>
        <h1>{t.contactTitle}</h1>
        <p>{t.contactText}</p>
      </section>

      <section className="public-contact-content">
        <button
          type="button"
          className="public-contact-card"
          onClick={() => onSubmitProject?.()}
        >
          <span>{t.submit}</span>
          <span>→</span>
        </button>

        <a
          className="public-contact-card"
          href="mailto:archipure07@gmail.com"
        >
          <span>Email</span>
          <span>→</span>
        </a>

        <a
          className="public-contact-card"
          href="https://www.instagram.com/archi_pure1/"
          target="_blank"
          rel="noreferrer"
        >
          <span>{t.instagram}</span>
          <span>→</span>
        </a>

        <a
          className="public-contact-card"
          href="https://www.tiktok.com/@archi_pure7"
          target="_blank"
          rel="noreferrer"
        >
          <span>{t.tiktok}</span>
          <span>→</span>
        </a>
      </section>
    </main>
  );

  return (
    <div
      className={`public-site ${isArabic ? "is-rtl" : ""}`}
      dir={direction}
      lang={language}
    >
      {renderHeader()}

      {currentPage === "home" && renderHome()}
      {currentPage === "services" && renderServices()}
      {currentPage === "projects" && renderProjects()}
      {currentPage === "about" && renderAbout()}
      {currentPage === "contact" && renderContact()}

      <footer className="public-footer">
        <div className="public-footer-brand">
          <img src="/archi-pure-logo.jpg.png" alt="Archi Pure" />
          <p>{t.footer}</p>
        </div>

        <div className="public-footer-links">
          <button type="button" onClick={() => navigate("projects")}>
            {t.nav[2]}
          </button>
          <button type="button" onClick={() => navigate("services")}>
            {t.nav[1]}
          </button>
          <button type="button" onClick={() => navigate("contact")}>
            {t.nav[4]}
          </button>
        </div>

        <div className="public-footer-socials">
          <a
            href="https://www.instagram.com/archi_pure1/"
            target="_blank"
            rel="noreferrer"
          >
            {t.instagram}
          </a>
          <a
            href="https://www.tiktok.com/@archi_pure7"
            target="_blank"
            rel="noreferrer"
          >
            {t.tiktok}
          </a>
        </div>

        <p className="public-footer-copyright">
          © {new Date().getFullYear()} Archi Pure
        </p>
      </footer>

      {renderBottomNavigation()}

      {activeVideo && createPortal((
        <div
          className="public-video-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          onClick={() => setActiveVideo(null)}
        >
          <button
            type="button"
            className="public-video-lightbox-close"
            onClick={() => setActiveVideo(null)}
            aria-label={t.closePreview}
          >
            ×
          </button>
          <div
            className="public-video-preview-frame"
            onClick={(event) => event.stopPropagation()}
          >
           <iframe
  
  src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?autoplay=1&rel=0`}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <p className="public-video-preview-title">{activeVideo.title}</p>
        </div>
      ), document.body)}
      {activeLightboxImage && (
        <div
          className="public-project-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={t.imagePreview}
          onClick={closeLightbox}
        >
          <button
            type="button"
            className="public-project-lightbox-close"
            onClick={closeLightbox}
            aria-label={t.closePreview}
          >
            ×
          </button>

          <button
            type="button"
            className="public-project-lightbox-nav public-project-lightbox-previous"
            onClick={(event) => {
              event.stopPropagation();
              showPreviousImage();
            }}
            aria-label={t.previous}
          >
            ‹
          </button>

          <div
            className="public-project-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={activeLightboxImage.src}
              alt={activeLightboxImage.alt}
            />
            <p>
              {t.imageCounter} {lightboxIndex + 1} /{" "}
              {lightboxImages.length}
            </p>
          </div>

          <button
            type="button"
            className="public-project-lightbox-nav public-project-lightbox-next"
            onClick={(event) => {
              event.stopPropagation();
              showNextImage();
            }}
            aria-label={t.next}
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}

