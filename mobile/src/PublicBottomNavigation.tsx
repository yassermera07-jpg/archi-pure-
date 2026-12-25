
import "./PublicBottomNavigation.css";

export type PublicPage =
  | "home"
  | "services"
  | "projects"
  | "about"
  | "contact";

type Language = "en" | "fr" | "ar";

type Props = {
  language: Language;
  activePage: PublicPage | "dashboard";
  onNavigate: (page: PublicPage) => void;
  onDashboard?: () => void;
};

const translations = {
  en: {
    home: "Home",
    services: "Services",
    projects: "Projects",
    about: "About",
    contact: "Contact",
  },
  fr: {
    home: "Accueil",
    services: "Services",
    projects: "Projets",
    about: "À propos",
    contact: "Contact",
  },
  ar: {
    home: "الرئيسية",
    services: "الخدمات",
    projects: "المشاريع",
    about: "من نحن",
    contact: "اتصل بنا",
  },
} as const;

const items: {
  page: PublicPage;
  icon: string;
}[] = [
  { page: "home", icon: "⌂" },
  { page: "services", icon: "◇" },
  { page: "projects", icon: "▧" },
  { page: "about", icon: "○" },
  { page: "contact", icon: "✉" },
];

export default function PublicBottomNavigation({
  language,
  activePage,
  onNavigate,
}: Props) {
  const t = translations[language];

  return (
    <nav
      className={`shared-bottom-nav ${
        language === "ar" ? "shared-bottom-nav-rtl" : ""
      }`}
      aria-label="Main navigation"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {items.map((item) => (
        <button
          key={item.page}
          type="button"
          className={`shared-bottom-nav-item ${
            activePage === item.page ? "active" : ""
          }`}
          onClick={() => onNavigate(item.page)}
          aria-current={activePage === item.page ? "page" : undefined}
        >
          <span className="shared-bottom-nav-icon" aria-hidden="true">
            {item.icon}
          </span>
          <span className="shared-bottom-nav-label">{t[item.page]}</span>
        </button>
      ))}
    </nav>
  );
}
