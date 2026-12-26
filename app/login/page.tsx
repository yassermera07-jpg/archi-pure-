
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
    description:
      "Connectez-vous pour retrouver vos projets et suivre leur évolution.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    button: "Se connecter",
    loading: "Connexion...",
    account: "Vous n'avez pas de compte ?",
    signup: "Créer un compte",
    back: "Retour à l'accueil",
    appDownload: "Télécharger l’application Archi Pure",
    error: "Une erreur est survenue.",
    forgot: "Mot de passe oublié ?",
    sendReset: "Envoyer le lien de réinitialisation",
    sending: "Envoi en cours...",
    resetSent:
      "Si cette adresse possède un compte, un lien de réinitialisation lui sera envoyé.",
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
    returnLogin: "Retour à la connexion",
    invalidEmail: "Veuillez saisir une adresse e-mail valide.",
    invalidCredentials: "Adresse e-mail ou mot de passe incorrect.",
  },
  en: {
    eyebrow: "WELCOME TO ARCHI PURE",
    title: "Welcome back.",
    description:
      "Log in to access your projects and follow their progress.",
    email: "Email address",
    password: "Password",
    button: "Log in",
    loading: "Logging in...",
    account: "Don't have an account?",
    signup: "Create an account",
    back: "Back to home",
    appDownload: "Get Archi Pure App",
    error: "Something went wrong.",
    forgot: "Forgot your password?",
    sendReset: "Send reset link",
    sending: "Sending...",
    resetSent:
      "If an account exists for this email, a password reset link will be sent.",
    show: "Show password",
    hide: "Hide password",
    returnLogin: "Back to login",
    invalidEmail: "Please enter a valid email address.",
    invalidCredentials: "Incorrect email address or password.",
  },
  ar: {
    eyebrow: "مرحباً بك في ARCHI PURE",
    title: "سعداء بعودتك.",
    description:
      "سجل الدخول للوصول إلى مشاريعك ومتابعة تقدمها.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    button: "تسجيل الدخول",
    loading: "جارٍ تسجيل الدخول...",
    account: "ليس لديك حساب؟",
    signup: "إنشاء حساب",
    back: "العودة للرئيسية",
    appDownload: "حمّل تطبيق Archi Pure",
    error: "حدث خطأ ما.",
    forgot: "هل نسيت كلمة المرور؟",
    sendReset: "إرسال رابط إعادة التعيين",
    sending: "جارٍ الإرسال...",
    resetSent:
      "إذا كان هذا البريد مرتبطاً بحساب، فسيتم إرسال رابط إعادة تعيين كلمة المرور.",
    show: "إظهار كلمة المرور",
    hide: "إخفاء كلمة المرور",
    returnLogin: "العودة لتسجيل الدخول",
    invalidEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  },
};

export default function LoginPage() {
  const router = useRouter();

  const [language, setLanguage] = useState<Language>("fr");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("archviz-language");

    if (saved === "fr" || saved === "en" || saved === "ar") {
      setLanguage(saved);
    }
  }, []);

  const t = translations[language];
  const isArabic = language === "ar";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      if (forgotMode) {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );

        if (error) throw error;

        setSuccess(true);
        setMessage(t.resetSent);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          const errorMessage = error.message.toLowerCase();

          if (
            errorMessage.includes("invalid login credentials") ||
            errorMessage.includes("invalid credentials")
          ) {
            throw new Error(t.invalidCredentials);
          }

          throw error;
        }

        const params = new URLSearchParams(window.location.search);
        const requestedPath = params.get("next");

        // Only allow safe internal paths.
        const destination =
          requestedPath &&
          requestedPath.startsWith("/") &&
          !requestedPath.startsWith("//")
            ? requestedPath
            : "/";

        router.replace(destination);
        router.refresh();
      }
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
          <span>
            <b>Archi</b> Pure
          </span>
        </Link>

        <nav>
          <Link href="/">
            {language === "fr"
              ? "Accueil"
              : language === "ar"
                ? "الرئيسية"
                : "Home"}
          </Link>

          <Link href="/#services">
            {language === "fr"
              ? "Services"
              : language === "ar"
                ? "خدماتنا"
                : "Services"}
          </Link>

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
            {language === "fr"
              ? "Soumettre un projet"
              : language === "ar"
                ? "أرسل مشروعك"
                : "Submit a project"}{" "}
            ↗
          </Link>
        </div>
      </header>

      <section className="ap-signup-main">
        <div className="ap-signup-image">
          <img
            src="/projects-watermarked/interior-renders/Scene%202.png"
            alt="Archi Pure architectural interior visualization"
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

            <h2>{forgotMode ? t.forgot : t.button}</h2>

            <p className="ap-signup-description">
              {forgotMode ? t.resetSent : t.description}
            </p>

            <form onSubmit={handleSubmit}>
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

              {!forgotMode && (
                <label>
                  {t.password}

                  <div className="ap-password-field">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder={t.password}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      className="ap-password-toggle"
                      onClick={() =>
                        setShowPassword((current) => !current)
                      }
                      aria-label={showPassword ? t.hide : t.show}
                      title={showPassword ? t.hide : t.show}
                    >
                      {showPassword ? "◉" : "◎"}
                    </button>
                  </div>
                </label>
              )}

              {!forgotMode && (
                <div className="ap-forgot-row">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setMessage("");
                      setSuccess(false);
                    }}
                  >
                    {t.forgot}
                  </button>
                </div>
              )}

              <button type="submit" disabled={loading}>
                {loading
                  ? forgotMode
                    ? t.sending
                    : t.loading
                  : forgotMode
                    ? t.sendReset
                    : t.button}

                <span>↗</span>
              </button>

              {message && (
                <div
                  className={`ap-signup-message ${
                    success ? "success" : "error"
                  }`}
                  role="status"
                  aria-live="polite"
                >
                  {message}
                </div>
              )}
            </form>

            {forgotMode ? (
              <div className="ap-signup-login">
                <button
                  type="button"
                  className="ap-return-login"
                  onClick={() => {
                    setForgotMode(false);
                    setMessage("");
                    setSuccess(false);
                  }}
                >
                  ← {t.returnLogin}
                </button>
              </div>
            ) : (
              <div className="ap-signup-login">
                {t.account}{" "}
                <Link href="/signup">{t.signup} ↗</Link>
              </div>
            )}

            <a
              href="https://fbgjavlzrhuhniqflest.supabase.co/storage/v1/object/public/app-downloads/app-release.apk"
              className="ap-app-download"
              download
            >
              <span aria-hidden="true">↓</span>
              {t.appDownload}
            </a>

            <Link href="/" className="ap-signup-back">
              ← {t.back}
            </Link>
          </div>

          <div className="ap-signup-footer">
            © 2026 ARCHI PURE. ALL RIGHTS RESERVED.
          </div>
        </div>
      </section>

      <style jsx global>{`
        .ap-password-field {
          position: relative;
          display: flex;
          align-items: center;
        }

        .ap-password-field input {
          padding-inline-end: 48px !important;
        }

        .ap-signup .ap-password-toggle {
          position: absolute;
          inset-inline-end: 12px;
          top: 50%;
          transform: translateY(-50%);
          width: 30px;
          height: 30px;
          margin: 0;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          color: #77746d;
          font-size: 19px;
          border: 0;
          cursor: pointer;
        }

        .ap-signup .ap-password-toggle:hover {
          background: transparent;
          color: #a47e55;
        }

        .ap-forgot-row {
          display: flex;
          justify-content: flex-end;
          margin-top: -10px;
          margin-bottom: 20px;
        }

        .ap-forgot-row button,
        .ap-return-login {
          border: 0;
          background: transparent;
          color: #8a7155;
          font-size: 12px;
          cursor: pointer;
          padding: 0;
        }

        .ap-forgot-row button:hover,
        .ap-return-login:hover {
          text-decoration: underline;
        }

        .ap-signup .ap-signup-message.success {
          background: #e6eee4;
          color: #31583b;
        }
      `}</style>
    </main>
  );
}
