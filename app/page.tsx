
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import NotificationsBell from "./components/NotificationsBell";

type Language = "fr" | "en" | "ar";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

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

  const t = translations[language];
  const isArabic = language === "ar";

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

  function renderProjectGroup(
    title: string,
    description: string,
    images: string[],
    folder: string,
    numberPrefix: string
  ) {
    return (
      <div className="portfolio-category">
        <div className="section-heading">
          <div>
            <h3>{title}</h3>
          </div>
          <p>{description}</p>
        </div>

        <div className="project-grid">
          {images.map((image, index) => (
            <article
              className="project-card"
              key={`${folder}-${image}`}
            >
              <div
                className="project-image"
                style={{
                  backgroundImage: `url("/projects/${folder}/${encodeURIComponent(
                    image
                  )}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <span className="project-index">
                  {numberPrefix}
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="project-view">↗</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  return (
    <main
      lang={language}
      dir={isArabic ? "rtl" : "ltr"}
      className={isArabic ? "arabic-page" : ""}
    >
      <nav className="navbar">
        <a href="#home" className="brand">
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

        {renderProjectGroup(
          t.exterior,
          t.exteriorDescription,
          exteriorImages,
          "exterior-renders",
          "E"
        )}

        {renderProjectGroup(
          t.interior,
          t.interiorDescription,
          interiorImages,
          "interior-renders",
          "I"
        )}

        {renderProjectGroup(
          t.competitions,
          t.competitionsDescription,
          competitionImages,
          "national-competitions",
          "C"
        )}
      </section>

      <section className="portfolio section" id="animations">
        <div className="section-heading">
          <div>
            <p className="section-label">{t.animationsLabel}</p>
            <h2>{t.animationsTitle}</h2>
          </div>

          <p>{t.animationsDescription}</p>
        </div>

        <div
          className="animation-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: "28px",
          }}
        >
          {animations.map((animation) => (
            <article
              className="project-card"
              key={animation.id}
            >
              <div
                style={{
                  width: "100%",
                  aspectRatio: "16 / 9",
                  overflow: "hidden",
                  background: "#242521",
                }}
              >
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${animation.videoId}`}
                  title={t[animation.titleKey]}
                  width="100%"
                  height="100%"
                  style={{
                    display: "block",
                    border: 0,
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>

              <div className="project-info">
                <div>
                  <p>ARCHITECTURAL ANIMATION · {animation.id}</p>
                  <h3>{t[animation.titleKey]}</h3>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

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

        <a href="#home">{t.top} ↑</a>
      </footer>
    </main>
  );
}
