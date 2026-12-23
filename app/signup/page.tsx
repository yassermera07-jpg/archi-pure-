"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

type Language = "fr" | "en" | "ar";

const translations = {
  fr: {
    home: "Accueil",
    services: "Services",
    portfolio: "Portfolio",
    start: "Soumettre un projet",
    eyebrow: "VOTRE ESPACE PERSONNEL",
    title: "Donnez vie",
    title2: "à vos projets.",
    description:
      "Créez votre compte pour suivre vos projets architecturaux et rester informé de chaque étape.",
    name: "Nom complet",
    email: "Adresse e-mail",
    password: "Mot de passe",
    button: "Créer mon compte",
    loading: "Création en cours...",
    account: "Vous avez déjà un compte ?",
    login: "Se connecter",
    back: "Retour à l'accueil",
    note: "Un espace dédié à vos projets architecturaux.",
    success:
      "Compte créé ! Consultez votre boîte e-mail pour confirmer votre adresse. Vous pourrez ensuite vous connecter.",
    error: "Une erreur est survenue. Veuillez réessayer.",
    min: "Minimum 6 caractères",
    benefitsTitle: "Votre espace client vous permet de :",
    benefit1: "Soumettre vos projets architecturaux.",
    benefit2: "Retrouver vos demandes au même endroit.",
    benefit3: "Suivre les échanges et l'évolution de vos projets.",
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
    invalidEmail: "Veuillez saisir une adresse e-mail valide.",
    shortPassword: "Le mot de passe doit contenir au moins 6 caractères.",
    duplicate:
      "Un compte existe déjà avec cette adresse e-mail. Essayez de vous connecter.",
  },
  en: {
    home: "Home",
    services: "Services",
    portfolio: "Portfolio",
    start: "Submit a project",
    eyebrow: "YOUR PERSONAL SPACE",
    title: "Bring your vision",
    title2: "to life.",
    description:
      "Create your account to follow your architectural projects and stay informed at every stage.",
    name: "Full name",
    email: "Email address",
    password: "Password",
    button: "Create account",
    loading: "Creating account...",
    account: "Already have an account?",
    login: "Log in",
    back: "Back to home",
    note: "A dedicated space for your architectural projects.",
    success:
      "Account created! Check your inbox to confirm your email address. You can then log in.",
    error: "Something went wrong. Please try again.",
    min: "At least 6 characters",
    benefitsTitle: "Your client space allows you to:",
    benefit1: "Submit your architectural projects.",
    benefit2: "Keep your project requests in one place.",
    benefit3: "Follow communications and project progress.",
    show: "Show password",
    hide: "Hide password",
    invalidEmail: "Please enter a valid email address.",
    shortPassword: "Your password must contain at least 6 characters.",
    duplicate:
      "An account already exists with this email address. Try logging in.",
  },
  ar: {
    home: "الرئيسية",
    services: "خدماتنا",
    portfolio: "أعمالنا",
    start: "أرسل مشروعك",
    eyebrow: "مساحتك الشخصية",
    title: "حوّل رؤيتك",
    title2: "إلى واقع.",
    description:
      "أنشئ حسابك لمتابعة مشاريعك المعمارية والبقاء على اطلاع بكل مرحلة.",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    button: "إنشاء حساب",
    loading: "جارٍ إنشاء الحساب...",
    account: "لديك حساب بالفعل؟",
    login: "تسجيل الدخول",
    back: "العودة للرئيسية",
    note: "مساحة مخصصة لمشاريعك المعمارية.",
    success:
      "تم إنشاء الحساب! تحقق من بريدك لتأكيد عنوانك الإلكتروني، ثم يمكنك تسجيل الدخول.",
    error: "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
    min: "6 أحرف على الأقل",
    benefitsTitle: "تتيح لك مساحة العميل:",
    benefit1: "إرسال مشاريعك المعمارية.",
    benefit2: "الاحتفاظ بطلبات مشاريعك في مكان واحد.",
    benefit3: "متابعة التواصل وتطور مشاريعك.",
    show: "إظهار كلمة المرور",
    hide: "إخفاء كلمة المرور",
    invalidEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    shortPassword: "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.",
    duplicate: "يوجد حساب بهذا البريد الإلكتروني بالفعل. حاول تسجيل الدخول.",
  },
};

export default function SignupPage() {
  const [language, setLanguage] = useState<Language>("fr");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("archviz-language");

    if (saved === "fr" || saved === "en" || saved === "ar") {
      setLanguage(saved);
    }
  }, []);

  const t = translations[language];
  const isArabic = language === "ar";

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    if (password.length < 6) {
      setMessage(t.shortPassword);
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/login?next=%2Fsubmit`,
        },
      });

      if (error) {
        const errorMessage = error.message.toLowerCase();

        if (
          errorMessage.includes("already registered") ||
          errorMessage.includes("already exists") ||
          errorMessage.includes("user already")
        ) {
          throw new Error(t.duplicate);
        }

        throw error;
      }

      setSuccess(true);
      setMessage(t.success);
      setName("");
      setEmail("");
      setPassword("");
      setShowPassword(false);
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
          <Link href="/">{t.home}</Link>
          <Link href="/#services">{t.services}</Link>
          <Link href="/#portfolio">{t.portfolio}</Link>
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
            {t.start} ↗
          </Link>
        </div>
      </header>

      <section className="ap-signup-main">
        <div className="ap-signup-image">
          <img
            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1800&q=90"
            alt="Contemporary architectural residence"
          />

          <div className="ap-signup-image-overlay" />

          <div className="ap-signup-image-text">
            <span>ARCHITECTURE · 3D · VISUALISATION</span>

            <h1>
              {t.title}
              <br />
              <i>{t.title2}</i>
            </h1>

            <p>{t.note}</p>

            <div className="ap-signup-image-bottom">
              <span>ARCHI PURE</span>
              <span>01 — 03</span>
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

            <div className="ap-signup-benefits">
              <p>{t.benefitsTitle}</p>

              <ul>
                <li>{t.benefit1}</li>
                <li>{t.benefit2}</li>
                <li>{t.benefit3}</li>
              </ul>
            </div>

            <form onSubmit={handleSignup}>
              <label>
                {t.name}

                <input
                  type="text"
                  placeholder={t.name}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </label>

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

                <div className="ap-signup-password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder={t.min}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="ap-signup-password-toggle"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={showPassword ? t.hide : t.show}
                    title={showPassword ? t.hide : t.show}
                  >
                    {showPassword ? "◉" : "◎"}
                  </button>
                </div>
              </label>

              <button type="submit" disabled={loading}>
                {loading ? t.loading : t.button}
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

            <div className="ap-signup-login">
              {t.account} <Link href="/login">{t.login} ↗</Link>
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

      <style jsx global>{`
        .ap-signup-benefits {
          margin: -12px 0 28px;
          padding: 16px 18px;
          background: #ebe9e2;
          border-left: 2px solid #a47e55;
        }

        .ap-signup-benefits p {
          margin: 0 0 10px;
          color: #38372f;
          font-size: 12px;
          font-weight: 600;
        }

        .ap-signup-benefits ul {
          margin: 0;
          padding-inline-start: 18px;
          color: #77746d;
          font-size: 11px;
          line-height: 1.9;
        }

        .ap-signup-password-field {
          position: relative;
          display: flex;
          align-items: center;
        }

        .ap-signup-password-field input {
          padding-inline-end: 48px !important;
        }

        .ap-signup .ap-signup-password-toggle {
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

        .ap-signup .ap-signup-password-toggle:hover {
          background: transparent;
          color: #a47e55;
        }

        .ap-signup[dir="rtl"] .ap-signup-benefits {
          border-left: 0;
          border-right: 2px solid #a47e55;
        }

        @media (max-width: 480px) {
          .ap-signup-benefits {
            padding: 13px;
          }
        }
      `}</style>
    </main>
  );
}