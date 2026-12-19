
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
    description: "Créez votre compte pour suivre vos projets architecturaux et rester informé de chaque étape.",
    name: "Nom complet",
    email: "Adresse e-mail",
    password: "Mot de passe",
    button: "Créer mon compte",
    loading: "Création en cours...",
    account: "Vous avez déjà un compte ?",
    login: "Se connecter",
    back: "Retour à l'accueil",
    note: "Un espace dédié à vos projets architecturaux.",
    success: "Compte créé ! Consultez votre boîte e-mail pour confirmer votre adresse.",
    error: "Une erreur est survenue.",
    min: "Minimum 6 caractères",
  },
  en: {
    home: "Home",
    services: "Services",
    portfolio: "Portfolio",
    start: "Submit a project",
    eyebrow: "YOUR PERSONAL SPACE",
    title: "Bring your vision",
    title2: "to life.",
    description: "Create your account to follow your architectural projects and stay informed at every stage.",
    name: "Full name",
    email: "Email address",
    password: "Password",
    button: "Create account",
    loading: "Creating account...",
    account: "Already have an account?",
    login: "Log in",
    back: "Back to home",
    note: "A dedicated space for your architectural projects.",
    success: "Account created! Check your inbox to confirm your email address.",
    error: "Something went wrong.",
    min: "At least 6 characters",
  },
  ar: {
    home: "الرئيسية",
    services: "خدماتنا",
    portfolio: "أعمالنا",
    start: "أرسل مشروعك",
    eyebrow: "مساحتك الشخصية",
    title: "حوّل رؤيتك",
    title2: "إلى واقع.",
    description: "أنشئ حسابك لمتابعة مشاريعك المعمارية والبقاء على اطلاع بكل مرحلة.",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    button: "إنشاء حساب",
    loading: "جارٍ إنشاء الحساب...",
    account: "لديك حساب بالفعل؟",
    login: "تسجيل الدخول",
    back: "العودة للرئيسية",
    note: "مساحة مخصصة لمشاريعك المعمارية.",
    success: "تم إنشاء الحساب! تحقق من بريدك لتأكيد عنوانك الإلكتروني.",
    error: "حدث خطأ ما.",
    min: "6 أحرف على الأقل",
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

    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) throw error;

      setSuccess(true);
      setMessage(t.success);
      setName("");
      setEmail("");
      setPassword("");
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
            <h1>{t.title}<br /><i>{t.title2}</i></h1>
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

            <form onSubmit={handleSignup}>
              <label>
                {t.name}
                <input
                  type="text"
                  placeholder={t.name}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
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
                <input
                  type="password"
                  placeholder={t.min}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={6}
                  autoComplete="new-password"
                  required
                />
              </label>

              <button type="submit" disabled={loading}>
                {loading ? t.loading : t.button}
                <span>↗</span>
              </button>

              {message && (
                <div className={`ap-signup-message ${success ? "success" : "error"}`}>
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
        .ap-signup {
          min-height: 100vh;
          background: #f4f2ed;
          color: #252520;
          font-family: Arial, Helvetica, sans-serif;
        }

        .ap-signup * { box-sizing: border-box; }

        .ap-signup-nav {
          height: 86px;
          padding: 0 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #dedbd3;
          background: #f4f2ed;
        }

        .ap-signup-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #252520;
          text-decoration: none;
          font-size: 22px;
          letter-spacing: -1px;
        }

        .ap-signup-brand img {
          width: 39px;
          height: 39px;
          object-fit: contain;
        }

        .ap-signup-brand b { font-weight: 700; }

        .ap-signup-nav nav {
          display: flex;
          gap: 34px;
        }

        .ap-signup-nav nav a,
        .ap-signup-nav-right a {
          color: #55534e;
          font-size: 12px;
          text-decoration: none;
          transition: color .2s;
        }

        .ap-signup-nav nav a:hover { color: #a47e55; }

        .ap-signup-nav-right {
          display: flex;
          align-items: center;
          gap: 22px;
        }

        .ap-signup-nav-right select {
          border: 0;
          background: transparent;
          color: #252520;
          font-size: 12px;
          cursor: pointer;
        }

        .ap-signup-nav-right .ap-signup-nav-button {
          background: #292923;
          color: white;
          padding: 13px 18px;
        }

        .ap-signup-main {
          display: grid;
          grid-template-columns: 1.08fr .92fr;
          min-height: calc(100vh - 86px);
        }

        .ap-signup-image {
          position: relative;
          min-height: 690px;
          overflow: hidden;
          background: #393832;
        }

        .ap-signup-image > img {
          position: absolute;
          width: 100%;
          height: 100%;
          object-fit: cover;
          inset: 0;
        }

        .ap-signup-image-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(0,0,0,.12), rgba(0,0,0,.66));
        }

        .ap-signup-image-text {
          position: absolute;
          inset: auto 9% 8%;
          color: white;
        }

        .ap-signup-image-text > span,
        .ap-signup-eyebrow,
        .ap-signup-image-bottom {
          font-size: 10px;
          letter-spacing: 2px;
        }

        .ap-signup-image-text h1 {
          font-family: Georgia, serif;
          font-size: clamp(46px, 5.4vw, 78px);
          font-weight: 400;
          line-height: 1.05;
          letter-spacing: -2px;
          margin: 25px 0 18px;
        }

        .ap-signup-image-text h1 i {
          color: #d9c5aa;
          font-weight: 400;
        }

        .ap-signup-image-text p {
          max-width: 380px;
          color: #e4e0d8;
          font-size: 14px;
          line-height: 1.8;
        }

        .ap-signup-image-bottom {
          display: flex;
          justify-content: space-between;
          border-top: 1px solid rgba(255,255,255,.4);
          padding-top: 20px;
          margin-top: 50px;
        }

        .ap-signup-panel {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 65px 9%;
          position: relative;
        }

        .ap-signup-form-wrap {
          width: 100%;
          max-width: 420px;
        }

        .ap-signup-eyebrow {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #82745f;
        }

        .ap-signup-eyebrow span {
          width: 23px;
          height: 1px;
          background: #a47e55;
        }

        .ap-signup-form-wrap h2 {
          font-family: Georgia, serif;
          font-weight: 400;
          font-size: 43px;
          letter-spacing: -1.5px;
          margin: 23px 0 12px;
        }

        .ap-signup-description {
          font-size: 13px;
          line-height: 1.8;
          color: #77746d;
          margin-bottom: 36px;
        }

        .ap-signup form label {
          display: block;
          color: #4b4943;
          font-size: 11px;
          letter-spacing: .5px;
          margin-bottom: 21px;
        }

        .ap-signup form input {
          display: block;
          width: 100%;
          height: 49px;
          border: 1px solid #d9d5cc;
          background: rgba(255,255,255,.5);
          padding: 0 15px;
          margin-top: 9px;
          outline: none;
          color: #292923;
          font-size: 13px;
          transition: border .2s, background .2s;
        }

        .ap-signup form input:focus {
          border-color: #947653;
          background: white;
        }

        .ap-signup form button {
          width: 100%;
          height: 53px;
          margin-top: 8px;
          padding: 0 19px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border: 0;
          background: #292923;
          color: white;
          cursor: pointer;
          font-size: 12px;
          transition: background .2s;
        }

        .ap-signup form button:hover { background: #8a7155; }
        .ap-signup form button:disabled { opacity: .6; cursor: wait; }

        .ap-signup form button span { font-size: 19px; }

        .ap-signup-message {
          padding: 13px;
          margin-top: 17px;
          font-size: 12px;
          line-height: 1.6;
        }

        .ap-signup-message.success {
          background: #e6eee4;
          color: #31583b;
        }

        .ap-signup-message.error {
          background: #f5e5e2;
          color: #963e32;
        }

        .ap-signup-login {
          margin-top: 28px;
          color: #77746d;
          font-size: 12px;
        }

        .ap-signup-login a,
        .ap-signup-back {
          color: #38372f;
          font-weight: 600;
          text-decoration: none;
        }

        .ap-signup-back {
          display: inline-block;
          margin-top: 30px;
          font-size: 11px;
        }

        .ap-signup-footer {
          position: absolute;
          bottom: 23px;
          color: #99948a;
          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .ap-signup[dir="rtl"] .ap-signup-image-text h1,
        .ap-signup[dir="rtl"] .ap-signup-form-wrap,
        .ap-signup[dir="rtl"] .ap-signup form label {
          text-align: right;
        }

        @media (max-width: 850px) {
          .ap-signup-nav { padding: 0 5%; }
          .ap-signup-nav nav { display: none; }
          .ap-signup-main { grid-template-columns: 1fr; }
          .ap-signup-image { min-height: 390px; }
          .ap-signup-image-text { inset: auto 7% 8%; }
          .ap-signup-image-text h1 { font-size: 52px; }
          .ap-signup-image-bottom { margin-top: 25px; }
          .ap-signup-panel { min-height: 650px; padding: 65px 8% 90px; }
          .ap-signup-footer { bottom: 20px; }
        }

        @media (max-width: 480px) {
          .ap-signup-nav { height: 72px; }
          .ap-signup-brand { font-size: 19px; }
          .ap-signup-brand img { width: 32px; height: 32px; }
          .ap-signup-nav-right { gap: 12px; }
          .ap-signup-nav-right .ap-signup-nav-button { padding: 11px; font-size: 10px; }
          .ap-signup-image { min-height: 340px; }
          .ap-signup-image-text h1 { font-size: 43px; }
          .ap-signup-form-wrap h2 { font-size: 36px; }
        }
      `}</style>
    </main>
  );
}
