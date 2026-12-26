
"use client";

import { useEffect, useState, type FormEvent } from "react";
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

type AnimationItem = {
  id: string;
  titleKey: "animationOne" | "animationTwo";
  videoId: string;
  title?: string;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const LOGO_PATH = "/archi-pure-logo.jpg.png";

const SERVICE_ROUTES = [
  "3d_modelling",
  "exterior_rendering",
  "interior_rendering",
  "animation",
] as const;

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
    appDownload: "Télécharger l’application Archi Pure",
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
    serviceNames: [
      "Modélisation 3D",
      "Rendu extérieur",
      "Rendu intérieur",
      "Animation architecturale",
    ],
    serviceDescriptions: [
      "Transformation de plans architecturaux en modèles tridimensionnels détaillés.",
      "Visualisations réalistes de façades, villas, bâtiments et espaces extérieurs.",
      "Mise en scène des espaces intérieurs, matériaux, éclairages et ambiances.",
      "Création de vidéos et de visites architecturales immersives pour donner vie à vos projets.",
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
    contactLabel: "05 / CONTACTEZ-NOUS",
    contactTitle1: "Parlons",
    contactTitle2: "ensemble.",
    contactText:
      "Une question, une idée ou envie d'en savoir plus sur Archi Pure ? Nous serions ravis d'échanger avec vous.",
    emailLabel: "ÉCRIVEZ-NOUS",
    instagramLabel: "SUIVEZ-NOUS SUR INSTAGRAM",
    tiktokLabel: "DÉCOUVREZ-NOUS SUR TIKTOK",
    contactName: "Votre nom",
    contactEmail: "Votre adresse e-mail",
    contactSubject: "Objet",
    contactMessage: "Votre message",
    contactSend: "Envoyer le message",
    contactSending: "Envoi en cours...",
    contactSuccess: "Votre message a été envoyé avec succès. Merci !",
    contactError: "Une erreur est survenue. Veuillez réessayer.",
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
    appDownload: "Get Archi Pure App",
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
    serviceNames: [
      "3D Modeling",
      "Exterior Rendering",
      "Interior Rendering",
      "Architectural Animation",
    ],
    serviceDescriptions: [
      "Transforming architectural plans into detailed three-dimensional models.",
      "Realistic visualizations of facades, villas, buildings and outdoor spaces.",
      "Creating interior spaces with carefully selected materials, lighting and atmosphere.",
      "Creating immersive architectural animations and walkthrough videos to bring your projects to life.",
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
    contactLabel: "05 / GET IN TOUCH",
    contactTitle1: "Let's talk",
    contactTitle2: "together.",
    contactText:
      "Have a question, an idea, or want to know more about Archi Pure? We'd be delighted to hear from you.",
    emailLabel: "WRITE TO US",
    instagramLabel: "FOLLOW US ON INSTAGRAM",
    tiktokLabel: "FIND US ON TIKTOK",
    contactName: "Your name",
    contactEmail: "Your email address",
    contactSubject: "Subject",
    contactMessage: "Your message",
    contactSend: "Send message",
    contactSending: "Sending...",
    contactSuccess: "Your message has been sent successfully. Thank you!",
    contactError: "Something went wrong. Please try again.",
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
    appDownload: "حمّل تطبيق Archi Pure",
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
      "الرسوم المتحركة المعمارية",
    ],
    serviceDescriptions: [
      "تحويل المخططات المعمارية إلى نماذج ثلاثية الأبعاد دقيقة ومفصلة.",
      "تصورات واقعية للواجهات والفلل والمباني والمساحات الخارجية.",
      "تصميم وتصوير المساحات الداخلية مع إبراز المواد والإضاءة والأجواء.",
      "إنشاء رسوم متحركة وجولات معمارية غامرة لإضفاء الحياة على مشاريعك.",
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
    contactLabel: "05 / تواصل معنا",
    contactTitle1: "لنتحدث",
    contactTitle2: "معاً.",
    contactText:
      "هل لديك سؤال أو فكرة أو ترغب في معرفة المزيد عن Archi Pure؟ يسعدنا التواصل معك.",
    emailLabel: "اكتب لنا",
    instagramLabel: "تابعنا على إنستغرام",
    tiktokLabel: "اكتشفنا على تيك توك",
    contactName: "اسمك",
    contactEmail: "بريدك الإلكتروني",
    contactSubject: "الموضوع",
    contactMessage: "رسالتك",
    contactSend: "إرسال الرسالة",
    contactSending: "جارٍ الإرسال...",
    contactSuccess: "تم إرسال رسالتك بنجاح. شكراً لك!",
    contactError: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    copyright: "© 2026 ARCHI PURE. جميع الحقوق محفوظة.",
    top: "العودة إلى الأعلى",
  },
};

const exteriorImages = [
  "2 (2).jpg",
  "2.1.jpg",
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
  "1.1.jpg",
  "1.2.jpg",
  "Scene 11.png",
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

const animations: AnimationItem[] = [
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
const heroImages = [
  "/projects-watermarked/interior-renders/Scene%202.png",
  "/projects-watermarked/interior-renders/Scene%203.png",
  "/projects-watermarked/exterior-renders/5.png",
  "/projects-watermarked/exterior-renders/2.1.jpg",
];
export default function Home() {
  const router = useRouter();
const [heroImage, setHeroImage] = useState("");

useEffect(() => {
  const previousImage = localStorage.getItem("archipure-hero-image");

  const availableImages = heroImages.filter(
    (image) => image !== previousImage
  );

  const nextImage =
    availableImages[Math.floor(Math.random() * availableImages.length)];

  setHeroImage(nextImage);
  localStorage.setItem("archipure-hero-image", nextImage);
}, []);
  const [language, setLanguage] = useState<Language>("fr");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  useEffect(() => {
    if (
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1"
    ) return;

    const sessionKey = "archipure-analytics-visit-sent";
    if (sessionStorage.getItem(sessionKey)) return;

    let visitorId = localStorage.getItem("archipure-visitor-id");

    if (!visitorId) {
      visitorId = crypto.randomUUID();
      localStorage.setItem("archipure-visitor-id", visitorId);
    }

    sessionStorage.setItem(sessionKey, "1");

    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId }),
      keepalive: true,
    }).catch(() => {
      sessionStorage.removeItem(sessionKey);
    });
  }, []);

  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);

  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactStatus, setContactStatus] = useState<
    "success" | "error" | null
  >(null);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website: "",
  });

  const [previewIndices, setPreviewIndices] = useState({
    exterior: 0,
    interior: 0,
    competitions: 0,
    animations: 0,
  });

  const [previewVisible, setPreviewVisible] = useState(true);

  const [galleryData, setGalleryData] = useState({
    exterior: exteriorImages,
    interior: interiorImages,
    competitions: competitionImages,
  });

  const [galleryAnimations, setGalleryAnimations] =
    useState<AnimationItem[]>(animations);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadSharedPortfolio() {
      const { data: projects, error: projectsError } = await supabase
        .from("portfolio_projects")
        .select("id, category, title")
        .eq("published", true)
        .order("sort_order", { ascending: true });

      if (projectsError) {
        console.error("Portfolio projects loading error:", projectsError);
        return;
      }

      if (!mounted || !projects) return;

      const projectIds = projects.map((project) => project.id);

      let media: any[] = [];

      if (projectIds.length > 0) {
        const { data, error } = await supabase
          .from("portfolio_media")
          .select(
            "id, project_id, media_type, storage_path, external_url, sort_order"
          )
          .in("project_id", projectIds)
          .order("sort_order", { ascending: true });

        if (error) {
          console.error("Portfolio media loading error:", error);
          return;
        }

        media = data || [];
      }

      if (!mounted) return;

      const nextImages = {
        exterior: [...exteriorImages],
        interior: [...interiorImages],
        competitions: [...competitionImages],
      };

      const nextAnimations: AnimationItem[] = [...animations];

      for (const project of projects) {
        const projectMedia = media.filter(
          (item) => item.project_id === project.id
        );

        const titleValue = project.title as
          | string
          | Record<string, string>
          | null;

        const localizedTitle =
          typeof titleValue === "string"
            ? titleValue
            : titleValue?.[language] ||
              titleValue?.en ||
              titleValue?.fr ||
              "Architecture animation";

        for (const item of projectMedia) {
          if (
            project.category === "animations" &&
            item.media_type === "video" &&
            item.external_url
          ) {
            const match = item.external_url.match(
              /(?:youtube\.com\/.*[?&]v=|youtu\.be\/|youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})/
            );

            const videoId =
              match?.[1] ||
              (item.external_url.length === 11
                ? item.external_url
                : null);

            if (videoId) {
              nextAnimations.push({
                id: String(nextAnimations.length + 1).padStart(2, "0"),
                titleKey: "animationOne",
                videoId,
                title: localizedTitle,
              });
            }
          }

          if (
            item.media_type === "image" &&
            item.storage_path &&
            (
              project.category === "exterior" ||
              project.category === "interior" ||
              project.category === "competitions"
            )
          ) {
            const { data } = supabase.storage
              .from("portfolio-images")
              .getPublicUrl(item.storage_path);

            const category =
              project.category as keyof typeof nextImages;

            nextImages[category].push(data.publicUrl);
          }
        }
      }

      if (!mounted) return;

      setGalleryData(nextImages);
      setGalleryAnimations(nextAnimations);
    }

    void loadSharedPortfolio();

    return () => {
      mounted = false;
    };
  }, [language]);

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

  useEffect(() => {
    let changeTimeout: number | undefined;

    const interval = window.setInterval(() => {
      setPreviewVisible(false);

      changeTimeout = window.setTimeout(() => {
        setPreviewIndices((current) => ({
          exterior: (current.exterior + 1) % galleryData.exterior.length,
          interior: (current.interior + 1) % galleryData.interior.length,
          competitions:
            (current.competitions + 1) % galleryData.competitions.length,
          animations:
            (current.animations + 1) % galleryAnimations.length,
        }));

        setPreviewVisible(true);
      }, 700);
    }, 10000);

    return () => {
      window.clearInterval(interval);
      if (changeTimeout !== undefined) {
        window.clearTimeout(changeTimeout);
      }
    };
  }, [galleryData, galleryAnimations]);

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
      images: galleryData.exterior,
      number: "01",
      type: "images",
    },
    {
      id: "interior",
      title: t.interior,
      description: t.interiorDescription,
      folder: "interior-renders",
      images: galleryData.interior,
      number: "02",
      type: "images",
    },
    {
      id: "competitions",
      title: t.competitions,
      description: t.competitionsDescription,
      folder: "national-competitions",
      images: galleryData.competitions,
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
    if (/^https?:\/\//i.test(image)) return image;

    return `/projects-watermarked/${folder}/${encodeURIComponent(image)}`;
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

  function toggleContactForm() {
    setContactOpen((current) => !current);
    setContactStatus(null);
  }

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (contactSubmitting) return;

    setContactSubmitting(true);
    setContactStatus(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contactForm),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Contact form submission failed");
      }

      setContactStatus("success");

      setContactForm({
        name: "",
        email: "",
        subject: "",
        message: "",
        website: "",
      });
    } catch (error) {
      console.error("Contact form error:", error);
      setContactStatus("error");
    } finally {
      setContactSubmitting(false);
    }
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

      <section
  className="hero"
  id="home"
  style={
    heroImage
      ? {
          backgroundImage: `url("${heroImage}")`,
        }
      : undefined
  }
>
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

            <a
              href="https://fbgjavlzrhuhniqflest.supabase.co/storage/v1/object/public/app-downloads/app-release.apk"
              className="app-download-button"
              download
            >
              <span aria-hidden="true">↓</span>
              {t.appDownload}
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
            <Link
              href={`/submit?service=${SERVICE_ROUTES[index]}`}
              className="service-card"
              key={name}
              aria-label={`${name} — ${t.submit}`}
            >
              <span className="service-number">0{index + 1}</span>

              <div className="service-icon">
                {["⌂", "◫", "◇", "▶"][index]}
              </div>

              <h3>{name}</h3>
              <p>{t.serviceDescriptions[index]}</p>

              <span className="service-arrow">↗</span>
            </Link>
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
                ? galleryAnimations[previewIndex % galleryAnimations.length]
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
                    className={previewVisible ? "preview-visible" : "preview-hidden"}
                    src={previewUrl}
                    alt={category.title}
                    loading="eager"
                  />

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

                    <span className="gallery-image-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="gallery-image-zoom">↗</span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="gallery-video-grid">
                {galleryAnimations.map((animation) => (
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
                      <h3>{animation.title || t[animation.titleKey]}</h3>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {portalReady && lightbox && createPortal(lightbox, document.body)}

      {/* CONTACT SECTION */}

      <section className="contact section" id="contact">
        <p className="section-label">{t.contactLabel}</p>

        <h2>
          {t.contactTitle1}
          <br />
          <span>{t.contactTitle2}</span>
        </h2>

        <p>{t.contactText}</p>

        <div className="contact-options">
          <button
            type="button"
            className="contact-option contact-option-button"
            onClick={toggleContactForm}
            aria-expanded={contactOpen}
            aria-controls="contact-message-form"
          >
            <span className="contact-option-number">01</span>

            <div className="contact-option-content">
              <span className="contact-option-label">
                {t.emailLabel}
              </span>

              <h3>archipure07@gmail.com</h3>
            </div>

            <span
              className={`contact-option-arrow${contactOpen ? " contact-arrow-open" : ""}`}
            >
              {contactOpen ? "−" : "↗"}
            </span>
          </button>

          <a
            href="https://www.instagram.com/archi_pure1/"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-option"
            aria-label="Instagram @archi_pure1"
          >
            <span className="contact-option-number">02</span>

            <span className="contact-platform-icon instagram-icon">
              <svg
                viewBox="0 0 24 24"
                role="img"
                aria-label="Instagram"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <circle cx="17.5" cy="6.8" r="1.1" fill="currentColor" />
              </svg>
            </span>

            <div className="contact-option-content">
              <span className="contact-option-label">
                {t.instagramLabel}
              </span>

              <h3>@archi_pure1</h3>
            </div>

            <span className="contact-option-arrow">↗</span>
          </a>

          <a
            href="https://www.tiktok.com/@archi_pure7"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-option"
            aria-label="TikTok @archi_pure7"
          >
            <span className="contact-option-number">03</span>

            <span className="contact-platform-icon tiktok-icon">
              <svg
                viewBox="0 0 24 24"
                role="img"
                aria-label="TikTok"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M19.6 8.1a7.2 7.2 0 0 1-4.3-1.4v8.1a6.2 6.2 0 1 1-5.4-6.1v3.2a3.1 3.1 0 1 0 2.2 3V2.5h3.2a4.4 4.4 0 0 0 4.3 4.1v1.5Z"
                  fill="currentColor"
                />
              </svg>
            </span>

            <div className="contact-option-content">
              <span className="contact-option-label">
                {t.tiktokLabel}
              </span>

              <h3>@archi_pure7</h3>
            </div>

            <span className="contact-option-arrow">↗</span>
          </a>
        </div>

        {contactOpen && (
          <div
            className="contact-form-wrap"
            id="contact-message-form"
          >
            <form
              className="contact-form"
              onSubmit={handleContactSubmit}
              dir={isArabic ? "rtl" : "ltr"}
            >
              <div className="contact-form-grid">
                <div className="contact-form-field">
                  <label htmlFor="contact-name">
                    {t.contactName}
                  </label>

                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    value={contactForm.name}
                    onChange={(event) =>
                      setContactForm((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    maxLength={100}
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="contact-form-field">
                  <label htmlFor="contact-email">
                    {t.contactEmail}
                  </label>

                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={contactForm.email}
                    onChange={(event) =>
                      setContactForm((current) => ({
                        ...current,
                        email: event.target.value,
                      }))
                    }
                    maxLength={254}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="contact-form-field">
                <label htmlFor="contact-subject">
                  {t.contactSubject}
                </label>

                <input
                  id="contact-subject"
                  type="text"
                  name="subject"
                  value={contactForm.subject}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      subject: event.target.value,
                    }))
                  }
                  maxLength={150}
                  required
                />
              </div>

              <div className="contact-form-field">
                <label htmlFor="contact-message">
                  {t.contactMessage}
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  value={contactForm.message}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      message: event.target.value,
                    }))
                  }
                  rows={6}
                  maxLength={5000}
                  required
                />
              </div>

              <input
                className="contact-form-honeypot"
                type="text"
                name="website"
                value={contactForm.website}
                onChange={(event) =>
                  setContactForm((current) => ({
                    ...current,
                    website: event.target.value,
                  }))
                }
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              {contactStatus === "success" && (
                <p className="contact-form-status success" role="status">
                  {t.contactSuccess}
                </p>
              )}

              {contactStatus === "error" && (
                <p className="contact-form-status error" role="alert">
                  {t.contactError}
                </p>
              )}

              <button
                type="submit"
                className="contact-form-submit"
                disabled={contactSubmitting}
              >
                {contactSubmitting ? t.contactSending : t.contactSend}
                {!contactSubmitting && <span> ↗</span>}
              </button>
            </form>
          </div>
        )}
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
        /* SERVICE CARDS */

        .service-card {
          position: relative;
          display: block;
          text-decoration: none;
          color: var(--dark);
          cursor: pointer;
          transition:
            transform 0.4s ease,
            border-color 0.4s ease,
            background 0.4s ease;
        }

        .service-card:hover {
          transform: translateY(-5px);
        }

        .service-card:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 5px;
        }

        .service-card .service-arrow {
          transition:
            transform 0.4s ease,
            color 0.4s ease;
        }

        .service-card:hover .service-arrow {
          color: var(--gold);
          transform: translate(4px, -4px);
        }

        .arabic-page .service-card:hover .service-arrow {
          transform: translate(-4px, -4px);
        }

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
            opacity 700ms ease,
            transform 1.4s cubic-bezier(0.2, 0.7, 0.2, 1),
            filter 1.1s ease;
          will-change: transform, opacity;
        }

        .portfolio-option-image > img.preview-hidden {
          opacity: 0;
        }

        .portfolio-option-image > img.preview-visible {
          opacity: 1;
        }

        .portfolio-option:hover .portfolio-option-image > img {
          transform: scale(1.055);
          filter: brightness(0.82);
        }

        .image-watermark {
          display: none !important;
        }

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

        .arabic-page .lightbox-close {
          right: auto;
          left: 35px;
        }

        .arabic-page .portfolio-option-link span {
          margin-left: 0;
          margin-right: 5px;
        }

        /* CONTACT SECTION */

        .contact-options {
          width: 100%;
          max-width: 850px;
          margin: 55px auto 0;
          border-top: 1px solid var(--line);
          text-align: left;
        }

        .contact-option {
          display: flex;
          align-items: center;
          gap: 30px;
          padding: 28px 5px;
          border-bottom: 1px solid var(--line);
          color: var(--dark);
          text-decoration: none;
          transition:
            padding 0.4s ease,
            background 0.4s ease;
        }

        .contact-option:hover {
          padding-left: 16px;
          padding-right: 16px;
        }

        .contact-option-number {
          color: var(--gold);
          font-size: 11px;
          letter-spacing: 2px;
        }

        .contact-option-content {
          flex: 1;
          min-width: 0;
        }

        .contact-option-label {
          display: block;
          margin-bottom: 9px;
          color: var(--muted);
          font-size: 9px;
          letter-spacing: 1.8px;
        }

        .contact-option-content h3 {
          font-family: Manrope, sans-serif;
          font-size: clamp(16px, 2vw, 22px);
          font-weight: 500;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .contact-option-arrow {
          color: var(--gold);
          font-size: 23px;
          transition: transform 0.4s ease;
        }

        .contact-option:hover .contact-option-arrow {
          transform: translate(5px, -5px);
        }

        .contact-option:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 5px;
        }

        /* CONTACT FORM */

        .contact-option-button {
          width: 100%;
          font: inherit;
          text-align: inherit;
          background: transparent;
          border-top: 0;
          border-left: 0;
          border-right: 0;
          cursor: pointer;
          appearance: none;
          -webkit-appearance: none;
        }

        .contact-option-button:hover {
          background: rgba(182, 155, 112, 0.045);
        }

        .contact-arrow-open {
          transform: rotate(180deg);
        }

        .contact-form-wrap {
          width: 100%;
          max-width: 850px;
          margin: 0 auto;
          padding: 38px 5px 45px;
          border-bottom: 1px solid var(--line);
          animation: galleryEnter 0.5s ease both;
        }

        .contact-form {
          width: 100%;
        }

        .contact-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 22px;
        }

        .contact-form-field {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 22px;
          min-width: 0;
        }

        .contact-form-field label {
          color: var(--muted);
          font-size: 10px;
          letter-spacing: 1.2px;
        }

        .contact-form-field input,
        .contact-form-field textarea {
          width: 100%;
          padding: 14px 0;
          border: 0;
          border-bottom: 1px solid var(--line);
          border-radius: 0;
          outline: none;
          background: transparent;
          color: var(--dark);
          font-family: inherit;
          font-size: 14px;
          line-height: 1.7;
          transition: border-color 0.3s ease;
        }

        .contact-form-field textarea {
          min-height: 130px;
          resize: vertical;
        }

        .contact-form-field input:focus,
        .contact-form-field textarea:focus {
          border-bottom-color: var(--gold);
        }

        .contact-form-field input::placeholder,
        .contact-form-field textarea::placeholder {
          color: var(--muted);
          opacity: 0.7;
        }

        .contact-form-honeypot {
          position: absolute !important;
          left: -9999px !important;
          width: 1px !important;
          height: 1px !important;
          opacity: 0 !important;
          pointer-events: none !important;
        }

        .contact-form-submit {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          min-height: 50px;
          padding: 14px 25px;
          border: 1px solid var(--dark);
          background: var(--dark);
          color: white;
          font-family: inherit;
          font-size: 11px;
          letter-spacing: 0.5px;
          cursor: pointer;
          transition:
            background 0.35s ease,
            border-color 0.35s ease,
            color 0.35s ease,
            transform 0.35s ease;
        }

        .contact-form-submit:hover:not(:disabled) {
          background: var(--gold);
          border-color: var(--gold);
          color: white;
          transform: translateY(-2px);
        }

        .contact-form-submit:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .contact-form-submit:focus-visible {
          outline: 2px solid var(--gold);
          outline-offset: 4px;
        }

        .contact-form-status {
          margin: 0 0 22px;
          padding: 14px 16px;
          font-size: 12px;
          line-height: 1.7;
        }

        .contact-form-status.success {
          color: #386b45;
          background: rgba(56, 107, 69, 0.08);
          border-left: 2px solid #568c62;
        }

        .contact-form-status.error {
          color: #a33d35;
          background: rgba(163, 61, 53, 0.07);
          border-left: 2px solid #a33d35;
        }

        /* PLATFORM LOGOS */

        .contact-platform-icon {
          width: 27px;
          height: 27px;
          flex: 0 0 27px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gold);
          transition:
            transform 0.4s ease,
            color 0.4s ease;
        }

        .contact-platform-icon svg {
          display: block;
          width: 100%;
          height: 100%;
        }

        .contact-option:hover .contact-platform-icon {
          transform: scale(1.12);
          color: var(--dark);
        }

        .arabic-page .contact-options {
          text-align: right;
        }

        .arabic-page .contact-option {
          text-align: right;
        }

        .arabic-page .contact-option:hover {
          padding-left: 5px;
          padding-right: 16px;
        }

        .arabic-page .contact-option:hover .contact-option-arrow {
          transform: translate(-5px, -5px);
        }

        .arabic-page .contact-arrow-open {
          transform: rotate(180deg);
        }

        .arabic-page .contact-form-status.success,
        .arabic-page .contact-form-status.error {
          border-left: 0;
          border-right: 2px solid currentColor;
        }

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

          .lightbox-caption {
            font-size: 9px;
          }

          /* CONTACT SECTION - MOBILE */

          .contact-options {
            margin-top: 38px;
          }

          .contact-option {
            gap: 16px;
            padding: 23px 2px;
          }

          .contact-option-number {
            font-size: 10px;
          }

          .contact-option-content h3 {
            font-size: 15px;
          }

          .contact-option-label {
            font-size: 8px;
            letter-spacing: 1px;
          }

          .contact-platform-icon {
            width: 24px;
            height: 24px;
            flex-basis: 24px;
          }

          .contact-form-wrap {
            padding: 30px 2px 35px;
          }

          .contact-form-grid {
            grid-template-columns: 1fr;
            gap: 0;
          }

          .contact-form-field {
            margin-bottom: 20px;
          }

          .contact-form-submit {
            width: 100%;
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
          .portfolio-half-cover::after {
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
