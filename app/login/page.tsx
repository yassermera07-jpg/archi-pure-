
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

type Language = "fr" | "en" | "ar";

const translations = {
  fr: {
    eyebrow: "BIENVENUE CHEZ ARCHI PURE",
    title: "Heureux de vous revoir.",
    description: "Connectez-vous pour retrouver vos projets et suivre leur évolution.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    button: "Se connecter",
    loading: "Connexion...",
    account: "Vous n'avez pas de compte ?",
    signup: "Créer un compte",
    back: "Retour à l'accueil",
    error: "Une erreur est survenue.",
  },
  en: {
    eyebrow: "WELCOME TO ARCHI PURE",
    title: "Welcome back.",
    description: "Log in to access your projects and follow their progress.",
    email: "Email address",
    password: "Password",
    button: "Log in",
    loading: "Logging in...",
    account: "Don't have an account?",
    signup: "Create an account",
    back: "Back to home",
    error: "Something went wrong.",
  },
  ar: {
    eyebrow: "مرحباً بك في ARCHI PURE",
    title: "سعداء بعودتك.",
    description: "سجل الدخول للوصول إلى مشاريعك ومتابعة تقدمها.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    button: "تسجيل الدخول",
    loading: "جارٍ تسجيل الدخول...",
    account: "ليس لديك حساب؟",
    signup: "إنشاء حساب",
    back: "العودة للرئيسية",
    error: "حدث خطأ ما.",
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [language, setLanguage] = useState<Language>("fr");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("archviz-language");

    if (saved === "fr" || saved === "en" || saved === "ar") {
      setLanguage(saved);
    }
  }, []);

  const t = translations[language];
  const isArabic = language === "ar";

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      router.push("/");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : t.error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ap-signup" lang={language} dir={isArabic ? "rtl" : "ltr"}>
      <header className="ap-signup-nav">
        <Link href="/" className="ap-signup-brand">
          <img src="/archi-pure-logo.jpg.png" alt="Archi Pure" />
          <span><b>Archi</b> Pure</span>
        </Link>

        <nav>
          <Link href="/">{language === "fr" ? "Accueil" : language === "ar" ? "الرئيسية" : "Home"}</Link>
          <Link href="/#services">{language === "fr" ? "Services" : language === "ar" ? "خدماتنا" : "Services"}</Link>
          <Link href="/#portfolio">Portfolio</Link>
        </nav>

        <div className="ap-signup-nav-right">
          <select
            value={language}
            aria-label="Choose language"
            onChange={(e) => {
              const value = e.target.value as Language;
              setLanguage(value);
              localStorage.setItem("archviz-language", value);
            }}
          >
            <option value="fr">FR</option>
            <option value="en">EN</option>
            <option value="ar">عربي</option>
          </select>

          <Link href="/submit" className="ap-signup-nav-button">
            {language === "fr" ? "Soumettre un projet" : language === "ar" ? "أرسل مشروعك" : "Submit a project"} ↗
          </Link>
        </div>
      </header>

      <section className="ap-signup-main">
        <div className="ap-signup-image">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=90"
            alt="Contemporary architecture"
          />
          <div className="ap-signup-image-overlay" />

          <div className="ap-signup-image-text">
            <span>ARCHITECTURE · 3D · VISUALISATION</span>
            <h1>{t.title}</h1>
            <p>{t.description}</p>

            <div className="ap-signup-image-bottom">
              <span>ARCHI PURE</span>
              <span>02 — 03</span>
            </div>
          </div>
        </div>

        <div className="ap-signup-panel">
          <div className="ap-signup-form-wrap">
            <span className="ap-signup-eyebrow">
              <span /> {t.eyebrow}
            </span>

            <h2>{t.button}</h2>
            <p className="ap-signup-description">{t.description}</p>

            <form onSubmit={handleLogin}>
              <label>
                {t.email}
                <input
                  type="email"
                  placeholder={t.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </label>

              <label>
                {t.password}
                <input
                  type="password"
                  placeholder={t.password}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </label>

              <button type="submit" disabled={loading}>
                {loading ? t.loading : t.button}
                <span>↗</span>
              </button>

              {message && (
                <div className="ap-signup-message error">{message}</div>
              )}
            </form>

            <div className="ap-signup-login">
              {t.account}{" "}
              <Link href="/signup">{t.signup} ↗</Link>
            </div>

            <Link href="/" className="ap-signup-back">
              ← {t.back}
            </Link>
          </div>

          <div className="ap-signup-footer">
            © 2026 ARCHI PURE. ALL RIGHTS RESERVED.
          </div>
        </div>
      </section>
    </main>
  );
}
