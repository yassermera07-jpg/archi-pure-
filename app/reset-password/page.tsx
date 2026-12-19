
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

type Language = "fr" | "en" | "ar";

const translations = {
  fr: {
    title: "Nouveau mot de passe",
    description: "Choisissez un nouveau mot de passe pour votre compte.",
    password: "Nouveau mot de passe",
    confirm: "Confirmer le mot de passe",
    button: "Enregistrer le mot de passe",
    loading: "Enregistrement...",
    success: "Votre mot de passe a été modifié avec succès.",
    mismatch: "Les mots de passe ne correspondent pas.",
    minimum: "Le mot de passe doit contenir au moins 6 caractères.",
    error: "Impossible de modifier le mot de passe. Ouvrez à nouveau le lien reçu par e-mail.",
    login: "Retour à la connexion",
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
  },
  en: {
    title: "New password",
    description: "Choose a new password for your account.",
    password: "New password",
    confirm: "Confirm new password",
    button: "Save new password",
    loading: "Saving...",
    success: "Your password has been changed successfully.",
    mismatch: "The passwords do not match.",
    minimum: "Your password must contain at least 6 characters.",
    error: "Unable to change your password. Please open the reset link from your email again.",
    login: "Back to login",
    show: "Show password",
    hide: "Hide password",
  },
  ar: {
    title: "كلمة مرور جديدة",
    description: "اختر كلمة مرور جديدة لحسابك.",
    password: "كلمة المرور الجديدة",
    confirm: "تأكيد كلمة المرور الجديدة",
    button: "حفظ كلمة المرور",
    loading: "جارٍ الحفظ...",
    success: "تم تغيير كلمة المرور بنجاح.",
    mismatch: "كلمتا المرور غير متطابقتين.",
    minimum: "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.",
    error: "تعذر تغيير كلمة المرور. يرجى فتح رابط إعادة التعيين من بريدك الإلكتروني مرة أخرى.",
    login: "العودة لتسجيل الدخول",
    show: "إظهار كلمة المرور",
    hide: "إخفاء كلمة المرور",
  },
};

export default function ResetPasswordPage() {
  const router = useRouter();

  const [language, setLanguage] = useState<Language>("fr");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    if (password.length < 6) {
      setMessage(t.minimum);
      return;
    }

    if (password !== confirmPassword) {
      setMessage(t.mismatch);
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setSuccess(true);
      setMessage(t.success);
      setPassword("");
      setConfirmPassword("");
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
            <h1>ARCHI PURE</h1>
            <p>{t.description}</p>
            <div className="ap-signup-image-bottom">
              <span>ARCHI PURE</span>
              <span>03 — 03</span>
            </div>
          </div>
        </div>

        <div className="ap-signup-panel">
          <div className="ap-signup-form-wrap">
            <span className="ap-signup-eyebrow">
              <span /> ARCHI PURE
            </span>

            <h2>{t.title}</h2>
            <p className="ap-signup-description">{t.description}</p>

            <form onSubmit={handleSubmit}>
              <label>
                {t.password}
                <div className="ap-password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    className="ap-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? t.hide : t.show}
                  >
                    {showPassword ? "◉" : "◎"}
                  </button>
                </div>
              </label>

              <label>
                {t.confirm}
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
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

            {success && (
              <div className="ap-signup-login">
                <Link href="/login">{t.login} ↗</Link>
              </div>
            )}

            <Link href="/login" className="ap-signup-back">
              ← {t.login}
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

        .ap-signup .ap-signup-message.success {
          background: #e6eee4;
          color: #31583b;
        }
      `}</style>
    </main>
  );
}
