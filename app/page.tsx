
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import NotificationsBell from "./components/NotificationsBell";

type Language = "fr" | "en" | "ar";

type Category = {
  id: string;
  title: string;
  description: string;
  folder: string;
  images: string[];
  number: string;
  type: "images" | "videos";
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const LOGO_PATH = "/archi-pure-logo.jpg.png";

const translations = {
  fr: {
    home: "Accueil",
    services: "Services",
    portfolio: "Portfolio",
    about: "À propos",
    login: "Connexion",
    signup: "Créer un compte",
    dashboard: "Mon espace",
    management: "Gestion",
    logout: "Déconnexion",
    start: "Démarrer un projet",
    eyebrow: "ARCHITECTURE · 3D · VISUALISATION",
    hero1: "Votre vision.",
    hero2: "Notre création.",
    description:
      "Donnez vie à vos idées architecturales grâce à la modélisation 3D et à des visualisations photoréalistes.",
    submit: "Soumettre un projet",
    explore: "Explorer nos réalisations",
    steps: ["CONCEVOIR", "MODÉLISER", "VISUALISER"],
    approach: "01 / NOTRE APPROCHE",
    intro1: "L'architecture devient",
    intro2: "une expérience visuelle.",
    introText:
      "Chaque projet mérite une représentation à la hauteur de son ambition. Nous transformons vos plans, esquisses et concepts en visualisations architecturales détaillées.",
    discover: "Découvrir nos services",
    expertise: "02 / NOS EXPERTISES",
    create: "Ce que nous créons.",
    serviceIntro:
      "Des outils de conception aux rendus photoréalistes, chaque détail compte.",
    serviceNames: ["Modélisation 3D", "Rendu extérieur", "Rendu intérieur"],
    serviceDescriptions: [
      "Transformation de plans architecturaux en modèles tridimensionnels détaillés.",
      "Visualisations réalistes de façades, villas, bâtiments et espaces extérieurs.",
      "Mise en scène des espaces intérieurs, matériaux, éclairages et ambiances.",
    ],
    selected: "03 / SÉLECTION DE PROJETS",
    works: "Nos réalisations.",
    portfolioIntro:
      "Découvrez une sélection de nos rendus architecturaux et projets de conception.",
    exterior: "Architecture extérieure",
    interior: "Architecture intérieure",
    competitions: "Concours nationaux d'architecture en Algérie",
    exteriorDescription: "Une sélection de nos visualisations extérieures.",
    interiorDescription: "Des espaces intérieurs imaginés et visualisés en 3D.",
    competitionsDescription:
      "Notre participation à des concours nationaux d'architecture en Algérie.",
    animationsLabel: "04 / ANIMATIONS ARCHITECTURALES",
    animationsTitle: "L'architecture en mouvement.",
    animationsDescription:
      "Découvrez nos projets à travers des animations et des visites architecturales.",
    animationOne: "Animation architecturale 01",
    animationTwo: "Animation architecturale 02",
    openCategory: "Explorer la galerie",
    closeGallery: "Fermer la galerie",
    close: "Fermer",
    previous: "Précédent",
    next: "Suivant",
    image: "Image",
    of: "sur",
    videoLabel: "ANIMATION ARCHITECTURALE",
    contactLabel: "05 / VOTRE PROJET COMMENCE ICI",
    contactTitle1: "Créons ensemble",
    contactTitle2: "quelque chose d'exceptionnel.",
    contactText:
      "Vous avez un projet architectural ? Envoyez-nous vos plans et parlons de vos idées.",
    contactButton: "Nous contacter",
    copyright: "© 2026 ARCHI PURE. Tous droits réservés.",
    top: "Retour en haut",
  },

  en: {
    home: "Home",
    services: "Services",
    portfolio: "Portfolio",
    about: "About",
    login: "Log in",
    signup: "Create account",
    dashboard: "My Dashboard",
    management: "Management",
    logout: "Log out",
    start: "Start a project",
    eyebrow: "ARCHITECTURE · 3D · VISUALIZATION",
    hero1: "Your vision.",
    hero2: "Our creation.",
    description:
      "Bring your architectural ideas to life through 3D modeling and photorealistic visualizations.",
    submit: "Submit a project",
    explore: "Explore our work",
    steps: ["DESIGN", "MODEL", "VISUALIZE"],
    approach: "01 / OUR APPROACH",
    intro1: "Architecture translated",
    intro2: "into visual experiences.",
    introText:
      "Every project deserves a representation worthy of its ambition. We transform your plans, sketches and concepts into detailed architectural visualizations.",
    discover: "Discover our services",
    expertise: "02 / OUR EXPERTISE",
    create: "What we create.",
    serviceIntro:
      "From design tools to photorealistic renders, every detail matters.",
    serviceNames: ["3D Modeling", "Exterior Rendering", "Interior Rendering"],
    serviceDescriptions: [
      "Transforming architectural plans into detailed three-dimensional models.",
      "Realistic visualizations of facades, villas, buildings and outdoor spaces.",
      "Creating interior spaces with carefully selected materials, lighting and atmosphere.",
    ],
    selected: "03 / SELECTED PROJECTS",
    works: "Selected works.",
    portfolioIntro:
      "Discover a selection of our architectural renders and design projects.",
    exterior: "Exterior Architecture",
    interior: "Interior Architecture",
    competitions: "National Architecture Competitions in Algeria",
    exteriorDescription: "A selection of our exterior visualizations.",
    interiorDescription: "Interior spaces imagined and visualized in 3D.",
    competitionsDescription:
      "Our participation in national architecture competitions in Algeria.",
    animationsLabel: "04 / ARCHITECTURAL ANIMATIONS",
    animationsTitle: "Architecture in motion.",
    animationsDescription:
      "Discover our projects through architectural animations and walkthroughs.",
    animationOne: "Architectural Animation 01",
    animationTwo: "Architectural Animation 02",
    openCategory: "Explore gallery",
    closeGallery: "Close gallery",
    close: "Close",
    previous: "Previous",
    next: "Next",
    image: "Image",
    of: "of",
    videoLabel: "ARCHITECTURAL ANIMATION",
    contactLabel: "05 / YOUR PROJECT STARTS HERE",
    contactTitle1: "Let's create",
    contactTitle2: "something remarkable.",
    contactText:
      "Have an architectural project? Send us your plans and let's discuss your ideas.",
    contactButton: "Contact us",
    copyright: "© 2026 ARCHI PURE. All rights reserved.",
    top: "Back to top",
  },

  ar: {
    home: "الرئيسية",
    services: "خدماتنا",
    portfolio: "أعمالنا",
    about: "من نحن",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    dashboard: "مساحتي",
    management: "الإدارة",
    logout: "تسجيل الخروج",
    start: "ابدأ مشروعك",
    eyebrow: "الهندسة المعمارية · ثلاثي الأبعاد · التصور المعماري",
    hero1: "رؤيتك.",
    hero2: "إبداعنا.",
    description:
      "نحول أفكارك المعمارية إلى واقع من خلال النمذجة ثلاثية الأبعاد والتصورات الواقعية.",
    submit: "أرسل مشروعك",
    explore: "اكتشف أعمالنا",
    steps: ["التصميم", "النمذجة", "التصور"],
    approach: "01 / منهجيتنا",
    intro1: "نحول الهندسة المعمارية",
    intro2: "إلى تجارب بصرية.",
    introText:
      "كل مشروع يستحق تمثيلاً بصرياً يليق بطموحاته. نحول مخططاتك ورسوماتك وأفكارك إلى تصورات معمارية ثلاثية الأبعاد.",
    discover: "اكتشف خدماتنا",
    expertise: "02 / خبراتنا",
    create: "ماذا نقدم؟",
    serviceIntro:
      "من التصميم إلى التصيير الواقعي، كل تفصيل يصنع الفرق.",
    serviceNames: [
      "النمذجة ثلاثية الأبعاد",
      "التصيير الخارجي",
      "التصيير الداخلي",
    ],
    serviceDescriptions: [
      "تحويل المخططات المعمارية إلى نماذج ثلاثية الأبعاد دقيقة ومفصلة.",
      "تصورات واقعية للواجهات والفلل والمباني والمساحات الخارجية.",
      "تصميم وتصوير المساحات الداخلية مع إبراز المواد والإضاءة والأجواء.",
    ],
    selected: "03 / مجموعة من مشاريعنا",
    works: "أعمال مختارة.",
    portfolioIntro: "اكتشف مجموعة من التصورات والمشاريع المعمارية.",
    exterior: "الهندسة المعمارية الخارجية",
    interior: "الهندسة المعمارية الداخلية",
    competitions: "المسابقات الوطنية للهندسة المعمارية في الجزائر",
    exteriorDescription: "مجموعة من تصوراتنا المعمارية الخارجية.",
    interiorDescription: "مساحات داخلية تم تصميمها وتصويرها ثلاثي الأبعاد.",
    competitionsDescription:
      "مشاركتنا في المسابقات الوطنية للهندسة المعمارية في الجزائر.",
    animationsLabel: "04 / الرسوم المتحركة المعمارية",
    animationsTitle: "الهندسة المعمارية في حركة.",
    animationsDescription:
      "اكتشف مشاريعنا من خلال الرسوم المتحركة والجولات المعمارية.",
    animationOne: "الرسوم المعمارية المتحركة 01",
    animationTwo: "الرسوم المعمارية المتحركة 02",
    openCategory: "استكشف المعرض",
    closeGallery: "إغلاق المعرض",
    close: "إغلاق",
    previous: "السابق",
    next: "التالي",
    image: "الصورة",
    of: "من",
    videoLabel: "رسوم متحركة معمارية",
    contactLabel: "05 / مشروعك يبدأ من هنا",
    contactTitle1: "لنصنع معاً",
    contactTitle2: "شيئاً استثنائياً.",
    contactText:
      "هل لديك مشروع معماري؟ أرسل لنا مخططاتك ودعنا نتحدث عن أفكارك.",
    contactButton: "تواصل معنا",
    copyright: "© 2026 ARCHI PURE. جميع الحقوق محفوظة.",
    top: "العودة إلى الأعلى",
  },
};

const exteriorImages = [
  "2 (2).jpg",
  "4 (3).png",
  "4 (4).png",
  "5.png",
  "7.png",
  "8.png",
  "11.png",
  "17.png",
  "Enscape_2024-05-29-18-01-30.png",
  "pers.png",
  "Scene 5.png",
];

const interiorImages = [
  "1 (2).jpg",
  "Enscape_2024-05-29-18-06-39.png",
  "Scene 1.png",
  "Scene 2.png",
  "Scene 3.png",
  "Scene 4.png",
  "Scene 5_inpainting07.png",
  "Scene 10(2)_upscale01.png",
];

const competitionImages = [
  "4.1.png",
  "6.jpg",
  "7 (2).jpg",
  "7 (3).jpg",
  "7 (4).jpg",
  "7.jpg",
  "14.jpg",
  "15.jpg",
];

const animations = [
  {
    id: "01",
    titleKey: "animationOne" as const,
    videoId: "pH4M30XzvQs",
  },
  {
    id: "02",
    titleKey: "animationTwo" as const,
    videoId: "e-S2OV8nSkQ",
  },
];

export default function Home() {
  const router = useRouter();

  const [language, setLanguage] = useState<Language>("fr");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [portalReady, setPortalReady] = useState(false);

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);

  const [previewIndices, setPreviewIndices] = useState({
    exterior: 0,
    interior: 0,
    competitions: 0,
    animations: 0,
  });

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    const savedLanguage = localStorage.getItem("archviz-language");

    if (
      savedLanguage === "fr" ||
      savedLanguage === "en" ||
      savedLanguage === "ar"
    ) {
      setLanguage(savedLanguage);
    }

    let mounted = true;

    async function updateAuthState(session: any) {
      if (!mounted) return;

      const user = session?.user;

      setIsLoggedIn(!!user);

      if (!user) {
        setIsAdmin(false);
        setAuthChecked(true);
        return;
      }

      const { data, error } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!mounted) return;

      if (error) {
        console.error("Admin role check error:", error);
        setIsAdmin(false);
      } else {
        setIsAdmin(!!data);
      }

      setAuthChecked(true);
    }

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      await updateAuthState(session);
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void updateAuthState(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Rotate each category thumbnail every 10 seconds.
  useEffect(() => {
    const interval = window.setInterval(() => {
      setPreviewIndices((current) => ({
        exterior: (current.exterior + 1) % exteriorImages.length,
        interior: (current.interior + 1) % interiorImages.length,
        competitions:
          (current.competitions + 1) % competitionImages.length,
        animations: (current.animations + 1) % animations.length,
      }));
    }, 10000);

    return () => window.clearInterval(interval);
  }, []);

  // Scroll to the selected gallery after opening a category.
  useEffect(() => {
    if (!activeCategory) return;

    const timeout = window.setTimeout(() => {
      document.getElementById("selected-gallery")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);

    return () => window.clearTimeout(timeout);
  }, [activeCategory]);

  const t = translations[language];
  const isArabic = language === "ar";

  const categories: Category[] = [
    {
      id: "exterior",
      title: t.exterior,
      description: t.exteriorDescription,
      folder: "exterior-renders",
      images: exteriorImages,
      number: "01",
      type: "images",
    },
    {
      id: "interior",
      title: t.interior,
      description: t.interiorDescription,
      folder: "interior-renders",
      images: interiorImages,
      number: "02",
      type: "images",
    },
    {
      id: "competitions",
      title: t.competitions,
      description: t.competitionsDescription,
      folder: "national-competitions",
      images: competitionImages,
      number: "03",
      type: "images",
    },
    {
      id: "animations",
      title: t.animationsTitle,
      description: t.animationsDescription,
      folder: "",
      images: [],
      number: "04",
      type: "videos",
    },
  ];

  const selectedCategory =
    categories.find((category) => category.id === activeCategory) ?? null;

  const selectedImage =
    selectedCategory &&
    selectedCategory.type === "images" &&
    activeImageIndex !== null
      ? selectedCategory.images[activeImageIndex]
      : null;

  function getImageUrl(folder: string, image: string) {
    return `/projects/${folder}/${encodeURIComponent(image)}`;
  }

  function openCategory(categoryId: string) {
    setActiveImageIndex(null);
    setActiveCategory(categoryId);
  }

  function closeGallery() {
    setActiveCategory(null);
    setActiveImageIndex(null);
  }

  function closeLightbox() {
    setActiveImageIndex(null);
  }

  function showPreviousImage() {
    if (!selectedCategory || activeImageIndex === null) return;

    setActiveImageIndex(
      (activeImageIndex - 1 + selectedCategory.images.length) %
        selectedCategory.images.length
    );
  }

  function showNextImage() {
    if (!selectedCategory || activeImageIndex === null) return;

    setActiveImageIndex(
      (activeImageIndex + 1) % selectedCategory.images.length
    );
  }

  useEffect(() => {
    if (!selectedImage) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeLightbox();
      }

      if (event.key === "ArrowLeft") {
        if (isArabic) {
          showNextImage();
        } else {
          showPreviousImage();
        }
      }

      if (event.key === "ArrowRight") {
        if (isArabic) {
          showPreviousImage();
        } else {
          showNextImage();
        }
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedImage, activeImageIndex, isArabic]);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setIsLoggedIn(false);
    setIsAdmin(false);
    router.replace("/");
    router.refresh();
  }

  const lightbox = selectedImage && selectedCategory ? (
    <div
      className={`image-lightbox${isArabic ? " lightbox-rtl" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={selectedCategory.title}
      onClick={closeLightbox}
    >
      <button
        type="button"
        className="lightbox-close"
        onClick={closeLightbox}
        aria-label={t.close}
      >
        ×
      </button>

      <button
        type="button"
        className="lightbox-arrow lightbox-previous"
        onClick={(event) => {
          event.stopPropagation();
          showPreviousImage();
        }}
        aria-label={t.previous}
      >
        {isArabic ? "›" : "‹"}
      </button>

      <div
        className="lightbox-content"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="lightbox-photo-wrap">
          <img
            key={`${selectedCategory.id}-${selectedImage}`}
            className="lightbox-photo"
            src={getImageUrl(selectedCategory.folder, selectedImage)}
            alt={`${selectedCategory.title} ${activeImageIndex! + 1}`}
          />

          <span className="image-watermark lightbox-watermark">
            <img src={LOGO_PATH} alt="Archi Pure" />
          </span>
        </div>

        <div className="lightbox-caption">
          <span>{selectedCategory.title}</span>

          <span>
            {t.image} {String(activeImageIndex! + 1).padStart(2, "0")}{" "}
            {t.of}{" "}
            {String(selectedCategory.images.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="lightbox-arrow lightbox-next"
        onClick={(event) => {
          event.stopPropagation();
          showNextImage();
        }}
        aria-label={t.next}
      >
        {isArabic ? "‹" : "›"}
      </button>
    </div>
  ) : null;

  return (
    <main
      lang={language}
      dir={isArabic ? "rtl" : "ltr"}
      className={isArabic ? "arabic-page page-transition" : "page-transition"}
    >
      <nav className="navbar">
        <a href="#home" className="brand">
          <img
            src={LOGO_PATH}
            alt="Archi Pure Logo"
            className="brand-logo"
          />

          <span className="brand-name">
            <span className="brand-archi">Archi</span>{" "}
            <span className="brand-pure">Pure</span>
          </span>
        </a>

        <div className="nav-links">
          <a href="#home">{t.home}</a>
          <a href="#services">{t.services}</a>
          <a href="#portfolio">{t.portfolio}</a>
          <a href="#about">{t.about}</a>

          {authChecked &&
            (isLoggedIn ? (
              <>
                <Link href={isAdmin ? "/admin" : "/dashboard"}>
                  {isAdmin ? t.management : t.dashboard}
                </Link>

                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    void handleLogout();
                  }}
                >
                  {t.logout}
                </a>
              </>
            ) : (
              <>
                <Link href="/login">{t.login}</Link>
                <Link href="/signup">{t.signup}</Link>
              </>
            ))}
        </div>

        <div className="nav-actions">
          <select
            value={language}
            onChange={(e) => {
              const newLanguage = e.target.value as Language;
              setLanguage(newLanguage);
              localStorage.setItem("archviz-language", newLanguage);
            }}
            aria-label="Choose language"
            className="language-select"
          >
            <option value="fr">FR</option>
            <option value="en">EN</option>
            <option value="ar">عربي</option>
          </select>

          {authChecked && isLoggedIn && <NotificationsBell />}

          <Link href="/submit" className="nav-button">
            {t.start} ↗
          </Link>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-overlay" />

        <div className="hero-content">
          <p className="eyebrow">
            <span /> {t.eyebrow}
          </p>

          <h1>
            {t.hero1}
            <br />
            <span>{t.hero2}</span>
          </h1>

          <p className="hero-description">{t.description}</p>

          <div className="hero-actions">
            <Link href="/submit" className="primary-button">
              {t.submit} ↗
            </Link>

            <a href="#portfolio" className="secondary-button">
              {t.explore} ↓
            </a>
          </div>
        </div>

        <div className="hero-footer">
          {t.steps.map((step, index) => (
            <span key={step}>
              0{index + 1} — {step}
            </span>
          ))}
        </div>
      </section>

      <section className="intro section" id="about">
        <div>
          <p className="section-label">{t.approach}</p>
        </div>

        <div className="intro-content">
          <h2>
            {t.intro1}
            <br />
            <span>{t.intro2}</span>
          </h2>

          <p>{t.introText}</p>

          <a href="#services" className="text-link">
            {t.discover} ↗
          </a>
        </div>
      </section>

      <section className="services section" id="services">
        <div className="section-heading">
          <div>
            <p className="section-label">{t.expertise}</p>
            <h2>{t.create}</h2>
          </div>

          <p>{t.serviceIntro}</p>
        </div>

        <div className="service-grid">
          {t.serviceNames.map((name, index) => (
            <article className="service-card" key={name}>
              <span className="service-number">0{index + 1}</span>

              <div className="service-icon">
                {["⌂", "◫", "◇"][index]}
              </div>

              <h3>{name}</h3>
              <p>{t.serviceDescriptions[index]}</p>

              <span className="service-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <section className="portfolio section" id="portfolio">
        <div className="section-heading">
          <div>
            <p className="section-label">{t.selected}</p>
            <h2>{t.works}</h2>
          </div>

          <p>{t.portfolioIntro}</p>
        </div>

        <div className="portfolio-options">
          {categories.map((category) => {
            const previewIndex =
              previewIndices[
                category.id as keyof typeof previewIndices
              ];

            const previewImage =
              category.type === "images"
                ? category.images[previewIndex]
                : null;

            const previewVideo =
              category.type === "videos"
                ? animations[previewIndex % animations.length]
                : null;

            const previewUrl = previewImage
              ? getImageUrl(category.folder, previewImage)
              : previewVideo
                ? `https://img.youtube.com/vi/${previewVideo.videoId}/hqdefault.jpg`
                : "";

            return (
              <button
                type="button"
                className={`portfolio-option portfolio-option-${category.id}`}
                key={category.id}
                onClick={() => openCategory(category.id)}
                aria-label={`${t.openCategory}: ${category.title}`}
              >
                <div className="portfolio-option-image">
                  <img
                    key={`${category.id}-${previewIndex}`}
                    src={previewUrl}
                    alt={category.title}
                    loading="eager"
                  />

                  <span className="image-watermark thumbnail-watermark">
                    <img src={LOGO_PATH} alt="Archi Pure" />
                  </span>

                  <div className="portfolio-half-cover">
                    <span className="cover-category-number">
                      {category.number}
                    </span>
                    <span className="cover-category-title">
                      {category.title}
                    </span>
                    <span className="cover-category-line" />
                    <span className="cover-category-action">
                      {t.openCategory} <span>↗</span>
                    </span>
                  </div>

                  {category.type === "videos" && (
                    <span className="video-preview-symbol">▶</span>
                  )}

                  <span className="portfolio-option-number">
                    {category.number}
                  </span>

                  <span className="portfolio-option-arrow">↗</span>
                </div>

                <div className="portfolio-option-info">
                  <div>
                    <h3>{category.title}</h3>
                    <p>{category.description}</p>
                  </div>

                  <span className="portfolio-option-link">
                    {t.openCategory} <span>↗</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {selectedCategory && (
        <section
          className="gallery-section"
          id="selected-gallery"
          key={selectedCategory.id}
        >
          <div className="gallery-inner">
            <div className="gallery-heading">
              <div>
                <p className="section-label">
                  {selectedCategory.number} / ARCHI PURE PORTFOLIO
                </p>

                <h2>{selectedCategory.title}</h2>

                <p>{selectedCategory.description}</p>
              </div>

              <button
                type="button"
                className="gallery-close-button"
                onClick={closeGallery}
              >
                <span>×</span> {t.closeGallery}
              </button>
            </div>

            {selectedCategory.type === "images" ? (
              <div className="gallery-grid">
                {selectedCategory.images.map((image, index) => (
                  <button
                    type="button"
                    className="gallery-image-card"
                    key={`${selectedCategory.id}-${image}`}
                    onClick={() => setActiveImageIndex(index)}
                    aria-label={`${t.image} ${index + 1}`}
                  >
                    <img
                      className="gallery-photo"
                      src={getImageUrl(selectedCategory.folder, image)}
                      alt={`${selectedCategory.title} ${index + 1}`}
                      loading="lazy"
                    />

                    <span className="image-watermark gallery-watermark">
                      <img src={LOGO_PATH} alt="Archi Pure" />
                    </span>

                    <span className="gallery-image-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="gallery-image-zoom">↗</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="gallery-video-grid">
                {animations.map((animation) => (
                  <article className="gallery-video-card" key={animation.id}>
                    <div className="gallery-video-frame">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${animation.videoId}`}
                        title={t[animation.titleKey]}
                        width="100%"
                        height="100%"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>

                    <div className="gallery-video-info">
                      <span>
                        {t.videoLabel} · {animation.id}
                      </span>
                      <h3>{t[animation.titleKey]}</h3>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {portalReady && lightbox && createPortal(lightbox, document.body)}

      <section className="contact section" id="contact">
        <p className="section-label">{t.contactLabel}</p>

        <h2>
          {t.contactTitle1}
          <br />
          <span>{t.contactTitle2}</span>
        </h2>

        <p>{t.contactText}</p>

        <a
          href="mailto:contact@archvizstudio.com?subject=New%20project"
          className="primary-button"
        >
          {t.contactButton} ↗
        </a>
      </section>

      <footer className="footer">
        <a href="#home" className="brand">
          <img
            src={LOGO_PATH}
            alt="Archi Pure Logo"
            className="brand-logo"
          />

          <span className="brand-name">
            <span className="brand-archi">Archi</span>{" "}
            <span className="brand-pure">Pure</span>
          </span>
        </a>

        <p>{t.copyright}</p>

        <a href="#home">{t.top} ↑</a>
      </footer>

      <style jsx global>{`
        .portfolio-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 25px;
        }

        .portfolio-option {
          display: block;
          width: 100%;
          padding: 0;
          border: 0;
          background: transparent;
          color: var(--dark);
          text-align: left;
          cursor: pointer;
          min-width: 0;
          appearance: none;
          -webkit-appearance: none;
          animation: portfolioCardEnter 0.7s ease both;
        }

        .portfolio-option:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 5px;
        }

        .portfolio-option:nth-child(2) {
          animation-delay: 0.08s;
        }

        .portfolio-option:nth-child(3) {
          animation-delay: 0.16s;
        }

        .portfolio-option:nth-child(4) {
          animation-delay: 0.24s;
        }

        .portfolio-option-image {
          height: 360px;
          position: relative;
          overflow: hidden;
          isolation: isolate;
          background: #dedbd3;
        }

        .portfolio-option-image > img {
          width: 100%;
          height: 100%;
          display: block;
          object-fit: cover;
          animation: thumbnailFade 1.4s cubic-bezier(0.22, 1, 0.36, 1) both;
          transition:
            transform 1.4s cubic-bezier(0.2, 0.7, 0.2, 1),
            filter 1.1s ease;
          will-change: transform, opacity;
        }

        .portfolio-option:hover .portfolio-option-image > img {
          transform: scale(1.055);
          filter: brightness(0.82);
        }

        /* TRANSPARENT PNG WATERMARK */

        .image-watermark {
          position: absolute;
          z-index: 8;
          left: 16px;
          bottom: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 76px;
          height: 35px;
          padding: 0;
          overflow: visible;
          background: transparent;
          border: 0;
          border-radius: 0;
          box-shadow: none;
          pointer-events: none;
          opacity: 0.88;
          transition:
            opacity 0.4s ease,
            transform 0.4s ease;
        }

        .image-watermark img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          background: transparent;
        }

        .portfolio-option:hover .thumbnail-watermark,
        .gallery-image-card:hover .gallery-watermark {
          opacity: 1;
          transform: translateY(-2px);
        }

        .thumbnail-watermark {
          z-index: 6;
          left: 17px;
          bottom: 16px;
        }

        .gallery-watermark {
          width: 68px;
          height: 32px;
          left: 13px;
          bottom: 12px;
        }

        .lightbox-watermark {
          width: 105px;
          height: 52px;
          left: 20px;
          bottom: 20px;
          opacity: 0.9;
        }

        /* MODERN HALF-COVER */

        .portfolio-half-cover {
          position: absolute;
          z-index: 3;
          top: 0;
          right: 0;
          width: 50%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: center;
          padding: 35px;
          overflow: hidden;
          color: white;
          text-align: left;
          background: linear-gradient(
            135deg,
            rgba(36, 37, 33, 0.82),
            rgba(36, 37, 33, 0.57)
          );
          border-left: 1px solid rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(5px);
          -webkit-backdrop-filter: blur(5px);
          transition:
            background 0.8s ease,
            backdrop-filter 0.8s ease,
            border-color 0.8s ease;
          pointer-events: none;
        }

        .portfolio-half-cover::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 3px;
          height: 100%;
          background: var(--gold);
          transform: scaleY(0.25);
          transform-origin: center;
          transition: transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .portfolio-half-cover::after {
          content: "";
          position: absolute;
          width: 190px;
          height: 190px;
          right: -95px;
          bottom: -95px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 50%;
          transition:
            transform 1s ease,
            opacity 0.8s ease;
        }

        .portfolio-option:hover .portfolio-half-cover {
          background: linear-gradient(
            135deg,
            rgba(36, 37, 33, 0.9),
            rgba(36, 37, 33, 0.7)
          );
          border-color: rgba(182, 155, 112, 0.7);
        }

        .portfolio-option:hover .portfolio-half-cover::before {
          transform: scaleY(1);
        }

        .portfolio-option:hover .portfolio-half-cover::after {
          transform: scale(1.35);
          opacity: 0.65;
        }

        .cover-category-number {
          margin-bottom: 24px;
          color: var(--gold);
          font-family: Manrope, sans-serif;
          font-size: 11px;
          letter-spacing: 3px;
        }

        .cover-category-title {
          max-width: 100%;
          font-family: Manrope, sans-serif;
          font-size: clamp(17px, 1.8vw, 25px);
          font-weight: 500;
          line-height: 1.45;
          letter-spacing: -0.5px;
          text-wrap: balance;
        }

        .cover-category-line {
          display: block;
          width: 42px;
          height: 1px;
          margin: 22px 0;
          background: var(--gold);
          transition: width 0.7s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .portfolio-option:hover .cover-category-line {
          width: 75px;
        }

        .cover-category-action {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: rgba(255, 255, 255, 0.85);
          font-size: 10px;
          letter-spacing: 0.5px;
          transition:
            color 0.5s ease,
            gap 0.5s ease;
        }

        .cover-category-action > span {
          color: var(--gold);
          font-size: 16px;
          transition: transform 0.5s ease;
        }

        .portfolio-option:hover .cover-category-action {
          color: white;
          gap: 17px;
        }

        .portfolio-option:hover .cover-category-action > span {
          transform: translate(3px, -3px);
        }

        .portfolio-option-number {
          position: absolute;
          z-index: 4;
          top: 22px;
          left: 24px;
          color: white;
          font-size: 12px;
          letter-spacing: 2px;
          pointer-events: none;
          text-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
        }

        .portfolio-option-arrow {
          position: absolute;
          z-index: 4;
          right: 22px;
          bottom: 20px;
          width: 45px;
          height: 45px;
          border: 1px solid rgba(255, 255, 255, 0.8);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 20px;
          transition:
            background 0.5s ease,
            color 0.5s ease,
            transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
          pointer-events: none;
        }

        .portfolio-option:hover .portfolio-option-arrow {
          background: var(--gold);
          border-color: var(--gold);
          transform: rotate(45deg);
        }

        .portfolio-option-info {
          padding: 22px 0 28px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 15px;
          border-bottom: 1px solid var(--line);
        }

        .portfolio-option-info h3 {
          font-family: Manrope, sans-serif;
          font-size: 20px;
          font-weight: 600;
          line-height: 1.4;
          margin-bottom: 8px;
        }

        .portfolio-option-info p {
          color: var(--muted);
          font-size: 12px;
          line-height: 1.7;
        }

        .portfolio-option-link {
          flex-shrink: 0;
          color: var(--gold);
          font-size: 10px;
          white-space: nowrap;
          transition: color 0.3s ease;
          pointer-events: none;
        }

        .portfolio-option-link span {
          display: inline-block;
          margin-left: 5px;
          transition: transform 0.3s ease;
        }

        .portfolio-option:hover .portfolio-option-link span {
          transform: translate(4px, -4px);
        }

        .video-preview-symbol {
          position: absolute;
          z-index: 5;
          top: 50%;
          left: 25%;
          transform: translate(-50%, -50%);
          width: 75px;
          height: 75px;
          border: 1px solid var(--gold);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-left: 5px;
          color: white;
          background: rgba(36, 37, 33, 0.45);
          font-size: 22px;
          transition:
            transform 0.6s ease,
            background 0.6s ease;
          pointer-events: none;
        }

        .portfolio-option:hover .video-preview-symbol {
          transform: translate(-50%, -50%) scale(1.12);
          background: rgba(182, 155, 112, 0.45);
        }

        /* CATEGORY GALLERY */

        .gallery-section {
          background: #ebe9e2;
          padding: 100px 10%;
          animation: galleryEnter 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
          scroll-margin-top: 30px;
        }

        .gallery-inner {
          max-width: 1500px;
          margin: 0 auto;
        }

        .gallery-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 30px;
          margin-bottom: 45px;
        }

        .gallery-heading h2 {
          margin: 20px 0 12px;
          font-family: Manrope, sans-serif;
          font-size: clamp(32px, 4vw, 52px);
          font-weight: 500;
          letter-spacing: -2px;
          line-height: 1.2;
        }

        .gallery-heading > div > p:last-child {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.8;
        }

        .gallery-close-button {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid #b9b5aa;
          background: transparent;
          padding: 13px 17px;
          color: var(--dark);
          font-size: 11px;
          cursor: pointer;
          transition: all 0.4s ease;
        }

        .gallery-close-button:hover {
          background: var(--dark);
          border-color: var(--dark);
          color: white;
        }

        .gallery-close-button span {
          font-size: 18px;
        }

        .gallery-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 16px;
        }

        .gallery-image-card {
          position: relative;
          display: block;
          width: 100%;
          height: 280px;
          padding: 0;
          overflow: hidden;
          border: 0;
          background: #d5d1c7;
          cursor: zoom-in;
          text-align: left;
        }

        .gallery-image-card .gallery-photo {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition:
            transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1),
            filter 0.7s ease;
        }

        .gallery-image-card:hover .gallery-photo {
          transform: scale(1.07);
          filter: brightness(0.75);
        }

        .gallery-image-number {
          position: absolute;
          z-index: 4;
          top: 15px;
          left: 17px;
          color: white;
          font-size: 11px;
          letter-spacing: 1px;
          text-shadow: 0 1px 8px rgba(0, 0, 0, 0.4);
          pointer-events: none;
        }

        .gallery-image-zoom {
          position: absolute;
          z-index: 4;
          right: 16px;
          bottom: 15px;
          color: white;
          font-size: 22px;
          opacity: 0;
          transform: translateY(8px);
          transition:
            opacity 0.4s ease,
            transform 0.4s ease;
          pointer-events: none;
        }

        .gallery-image-card:hover .gallery-image-zoom {
          opacity: 1;
          transform: translateY(0);
        }

        /* VIDEO GALLERY */

        .gallery-video-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 25px;
        }

        .gallery-video-card {
          min-width: 0;
          background: var(--background);
        }

        .gallery-video-frame {
          width: 100%;
          aspect-ratio: 16 / 9;
          background: var(--dark);
          overflow: hidden;
        }

        .gallery-video-frame iframe {
          display: block;
          width: 100%;
          height: 100%;
          border: 0;
        }

        .gallery-video-info {
          padding: 20px 22px 24px;
        }

        .gallery-video-info > span {
          color: var(--gold);
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .gallery-video-info h3 {
          margin-top: 10px;
          font-family: Manrope, sans-serif;
          font-size: 18px;
          font-weight: 600;
        }

        /* IMAGE LIGHTBOX - RENDERED THROUGH PORTAL */

        .image-lightbox {
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 25px;
          padding: 75px 85px 45px;
          background: rgba(17, 18, 16, 0.97);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          animation: lightboxFadeIn 0.35s ease both;
          isolation: isolate;
        }

        .lightbox-content {
          flex: 1;
          min-width: 0;
          min-height: 0;
          width: 100%;
          height: 100%;
          max-width: 1250px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          animation: lightboxImageEnter 0.55s
            cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .lightbox-photo-wrap {
          position: relative;
          flex: 1;
          min-width: 0;
          min-height: 0;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .lightbox-photo {
          display: block;
          width: auto;
          height: auto;
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          opacity: 1;
          visibility: visible;
          box-shadow: 0 20px 80px rgba(0, 0, 0, 0.35);
        }

        .lightbox-caption {
          flex-shrink: 0;
          width: 100%;
          display: flex;
          justify-content: space-between;
          gap: 20px;
          padding-top: 18px;
          color: white;
          font-size: 11px;
          letter-spacing: 0.5px;
        }

        .lightbox-caption span:last-child {
          color: #c4aa82;
          white-space: nowrap;
        }

        .lightbox-close {
          position: absolute;
          z-index: 10;
          top: 25px;
          right: 35px;
          width: 45px;
          height: 45px;
          border: 1px solid rgba(255, 255, 255, 0.35);
          border-radius: 50%;
          background: transparent;
          color: white;
          font-size: 30px;
          font-weight: 300;
          line-height: 1;
          cursor: pointer;
          transition:
            background 0.4s ease,
            transform 0.4s ease;
        }

        .lightbox-close:hover {
          background: var(--gold);
          transform: rotate(90deg);
          border-color: var(--gold);
        }

        .lightbox-arrow {
          position: relative;
          z-index: 10;
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          border: 1px solid rgba(255, 255, 255, 0.4);
          border-radius: 50%;
          background: transparent;
          color: white;
          font-size: 32px;
          font-weight: 300;
          line-height: 1;
          cursor: pointer;
          transition: all 0.4s ease;
        }

        .lightbox-arrow:hover {
          background: var(--gold);
          border-color: var(--gold);
          transform: scale(1.08);
        }

        /* ANIMATIONS */

        @keyframes portfolioCardEnter {
          from {
            opacity: 0;
            transform: translateY(25px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes thumbnailFade {
          from {
            opacity: 0;
            transform: scale(1.035);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes galleryEnter {
          from {
            opacity: 0;
            transform: translateY(22px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes lightboxFadeIn {
          from {
            opacity: 0;
          }

          to {
            opacity: 1;
          }
        }

        @keyframes lightboxImageEnter {
          from {
            opacity: 0;
            transform: scale(0.97);
          }

          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        /* RTL */

        .arabic-page .portfolio-option {
          text-align: right;
        }

        .arabic-page .portfolio-option-number {
          left: auto;
          right: 24px;
        }

        .arabic-page .portfolio-option-arrow {
          right: auto;
          left: 22px;
        }

        .arabic-page .portfolio-half-cover {
          right: auto;
          left: 0;
          align-items: flex-end;
          text-align: right;
          border-left: 0;
          border-right: 1px solid rgba(255, 255, 255, 0.2);
        }

        .arabic-page .portfolio-half-cover::before {
          left: auto;
          right: 0;
        }

        .arabic-page .portfolio-half-cover::after {
          right: auto;
          left: -95px;
        }

        .arabic-page .cover-category-action {
          flex-direction: row-reverse;
        }

        .arabic-page .gallery-image-number {
          left: auto;
          right: 17px;
        }

        .arabic-page .gallery-image-zoom {
          right: auto;
          left: 16px;
        }

        .arabic-page .image-watermark {
          left: auto;
          right: 16px;
        }

        .arabic-page .lightbox-watermark {
          left: auto;
          right: 20px;
        }

        .arabic-page .lightbox-close {
          right: auto;
          left: 35px;
        }

        .arabic-page .portfolio-option-link span {
          margin-left: 0;
          margin-right: 5px;
        }

        /* TABLETS */

        @media (max-width: 900px) {
          .portfolio-option-image {
            height: 290px;
          }

          .portfolio-half-cover {
            padding: 24px;
          }

          .cover-category-title {
            font-size: 18px;
          }

          .gallery-section {
            padding: 80px 6%;
          }

          .gallery-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .gallery-image-card {
            height: 250px;
          }
        }

        /* MOBILE */

        @media (max-width: 650px) {
          .portfolio-options {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .portfolio-option-image {
            height: 280px;
          }

          .portfolio-half-cover {
            padding: 24px;
          }

          .cover-category-number {
            margin-bottom: 15px;
          }

          .cover-category-title {
            font-size: 19px;
          }

          .cover-category-line {
            margin: 15px 0;
          }

          .cover-category-action {
            font-size: 9px;
          }

          .portfolio-option-info {
            padding: 17px 0 23px;
          }

          .portfolio-option-info h3 {
            font-size: 17px;
          }

          .portfolio-option-info p {
            font-size: 11px;
          }

          .portfolio-option-link {
            font-size: 9px;
          }

          .gallery-section {
            padding: 65px 7%;
          }

          .gallery-heading {
            flex-direction: column;
            align-items: stretch;
            gap: 22px;
          }

          .gallery-heading h2 {
            font-size: 34px;
            letter-spacing: -1px;
          }

          .gallery-close-button {
            align-self: flex-start;
          }

          .gallery-grid {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .gallery-image-card {
            height: 270px;
          }

          .gallery-video-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .image-lightbox {
            gap: 8px;
            padding: 65px 10px 35px;
          }

          .lightbox-content {
            height: 100%;
          }

          .lightbox-photo-wrap {
            width: 100%;
          }

          .lightbox-photo {
            max-width: 100%;
            max-height: 100%;
          }

          .lightbox-watermark {
            width: 78px;
            height: 39px;
            left: 10px;
            bottom: 10px;
          }

          .lightbox-arrow {
            width: 35px;
            height: 35px;
            font-size: 25px;
          }

          .lightbox-close {
            top: 15px;
            right: 15px;
            width: 38px;
            height: 38px;
            font-size: 25px;
          }

          .arabic-page .lightbox-close {
            right: auto;
            left: 15px;
          }

          .arabic-page .lightbox-watermark {
            left: auto;
            right: 10px;
          }

          .lightbox-caption {
            font-size: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .portfolio-option,
          .gallery-section,
          .image-lightbox,
          .lightbox-content {
            animation: none !important;
          }

          .portfolio-option-image > img,
          .gallery-image-card img,
          .portfolio-option-arrow,
          .gallery-image-zoom,
          .portfolio-half-cover,
          .portfolio-half-cover::before,
          .portfolio-half-cover::after,
          .image-watermark {
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
