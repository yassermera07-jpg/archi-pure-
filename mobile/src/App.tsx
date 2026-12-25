
import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import "./App.css";
import { supabase } from "./supabase";
import Dashboard from "./Dashboard";
import AdminDashboard from "./AdminDashboard";
import PublicSite from "./PublicSite";
import ProjectSubmission from "./ProjectSubmission";
import FloatingProjectChat from "./FloatingProjectChat";

type Language = "en" | "fr" | "ar";
type Screen = "login" | "signup" | "forgot";
type UserRole = "admin" | "client";

export type PublicPage =
  | "home"
  | "services"
  | "projects"
  | "about"
  | "contact";

type AdminProject = {
  id: string;
};

const API_BASE = import.meta.env.DEV ? "http://localhost:3000" : "https://archi-pure.vercel.app";
const LANGUAGE_STORAGE_KEY = "archviz-language";
const LOGO_PATH = "/archi-pure-logo.jpg.png";

const logoStyle = {
  width: "150px",
  height: "auto",
  maxWidth: "60vw",
  objectFit: "contain" as const,
  display: "block",
};

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);

    if (saved === "en" || saved === "fr" || saved === "ar") {
      return saved;
    }
  } catch (error) {
    console.error("Language preference error:", error);
  }

  return "en";
}

const translations = {
  en: {
    welcome: "WELCOME TO ARCHI PURE",
    title: "Your vision,\nour expertise.",
    description:
      "Manage your architectural projects and stay connected with our team.",
    email: "Email address",
    password: "Password",
    name: "Full name",
    login: "Sign in",
    signup: "Create account",
    forgot: "Forgot password?",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    recover: "Reset password",
    recoverDescription:
      "Enter your email address and we'll send you a password reset link.",
    back: "Back to sign in",
    language: "Language",
    show: "Show",
    hide: "Hide",
    loading: "Please wait...",
    required: "Please complete all required fields.",
    loginError: "Unable to sign in. Check your email and password.",
    signupSuccess:
      "Account created. Check your email to confirm your account.",
    signupError: "Unable to create your account. Please try again.",
    resetSuccess:
      "If this email is registered, a password reset link has been sent.",
    resetError: "Unable to send the reset email. Please try again.",
    portal: "CLIENT PORTAL",
    checkingAccess: "Checking account permissions...",
    accessError: "Unable to verify your account permissions.",
    retry: "Try again",
    publicHome: "Back to website",
  },
  fr: {
    welcome: "BIENVENUE CHEZ ARCHI PURE",
    title: "Votre vision,\nnotre expertise.",
    description:
      "Gérez vos projets architecturaux et restez en contact avec notre équipe.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    name: "Nom complet",
    login: "Se connecter",
    signup: "Créer un compte",
    forgot: "Mot de passe oublié ?",
    noAccount: "Vous n'avez pas de compte ?",
    haveAccount: "Vous avez déjà un compte ?",
    recover: "Réinitialiser le mot de passe",
    recoverDescription:
      "Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation.",
    back: "Retour à la connexion",
    language: "Langue",
    show: "Afficher",
    hide: "Masquer",
    loading: "Veuillez patienter...",
    required: "Veuillez remplir tous les champs obligatoires.",
    loginError:
      "Connexion impossible. Vérifiez votre e-mail et votre mot de passe.",
    signupSuccess:
      "Compte créé. Consultez votre e-mail pour confirmer votre compte.",
    signupError: "Impossible de créer votre compte. Réessayez.",
    resetSuccess:
      "Si cette adresse existe, un lien de réinitialisation a été envoyé.",
    resetError: "Impossible d'envoyer l'e-mail. Réessayez.",
    portal: "ESPACE CLIENT",
    checkingAccess: "Vérification des autorisations...",
    accessError: "Impossible de vérifier les autorisations du compte.",
    retry: "Réessayer",
    publicHome: "Retour au site",
  },
  ar: {
    welcome: "مرحباً بكم في ARCHI PURE",
    title: "رؤيتكم،\nخبرتنا.",
    description: "أديروا مشاريعكم المعمارية وتواصلوا مع فريقنا.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    name: "الاسم الكامل",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    forgot: "نسيت كلمة المرور؟",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "لديك حساب بالفعل؟",
    recover: "إعادة تعيين كلمة المرور",
    recoverDescription:
      "أدخل بريدك الإلكتروني وسنرسل إليك رابط إعادة تعيين كلمة المرور.",
    back: "العودة إلى تسجيل الدخول",
    language: "اللغة",
    show: "إظهار",
    hide: "إخفاء",
    loading: "يرجى الانتظار...",
    required: "يرجى ملء جميع الحقول المطلوبة.",
    loginError: "تعذر تسجيل الدخول. تحقق من البريد الإلكتروني وكلمة المرور.",
    signupSuccess:
      "تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد الحساب.",
    signupError: "تعذر إنشاء حسابك. يرجى المحاولة مرة أخرى.",
    resetSuccess:
      "إذا كان البريد مسجلاً، فقد تم إرسال رابط إعادة تعيين كلمة المرور.",
    resetError: "تعذر إرسال البريد الإلكتروني. يرجى المحاولة مرة أخرى.",
    portal: "مساحة العملاء",
    checkingAccess: "جارٍ التحقق من صلاحيات الحساب...",
    accessError: "تعذر التحقق من صلاحيات الحساب.",
    retry: "إعادة المحاولة",
    publicHome: "العودة إلى الموقع",
  },
};

function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [screen, setScreen] = useState<Screen>("login");
  const [showPublicSite, setShowPublicSite] = useState(true);
  const [publicPage, setPublicPage] = useState<PublicPage>("home");

  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [showSubmission, setShowSubmission] = useState(false);
  const [pendingSubmit, setPendingSubmit] = useState(false);
  const [selectedService, setSelectedService] = useState("");

  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [roleChecking, setRoleChecking] = useState(false);
  const [roleError, setRoleError] = useState(false);
  const [roleRetry, setRoleRetry] = useState(0);
  const [adminProjects, setAdminProjects] = useState<AdminProject[]>([]);

  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const t = translations[language];
  const isArabic = language === "ar";

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch (error) {
      console.error("Could not save language preference:", error);
    }
  }, [language]);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error("Session check error:", error);
      }

      setSession(data.session);

      if (data.session) {
        setShowPublicSite(false);
      }

      setAuthChecking(false);
    }

    void checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;

      setSession(newSession);
      setAuthChecking(false);

      if (event === "SIGNED_IN") {
        setShowPublicSite(false);
      }

      if (event === "SIGNED_OUT") {
        setShowPublicSite(true);
        setPublicPage("home");
        setShowSubmission(false);
        setPendingSubmit(false);
        setSelectedService("");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session || !pendingSubmit) return;

    setPendingSubmit(false);
    setShowPublicSite(false);
    setShowSubmission(true);
  }, [session, pendingSubmit]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function checkUserRole() {
      if (!session?.access_token) {
        setUserRole(null);
        setAdminProjects([]);
        setRoleChecking(false);
        setRoleError(false);
        return;
      }

      setRoleChecking(true);
      setRoleError(false);
      setUserRole(null);
      setAdminProjects([]);

      try {
        const response = await fetch(`${API_BASE}/api/admin`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            Accept: "application/json",
          },
          signal: controller.signal,
        });

        if (cancelled) return;

        if (response.status === 401 || response.status === 403) {
          setUserRole("client");
          return;
        }

        if (!response.ok) {
          throw new Error(`Admin verification failed: ${response.status}`);
        }

        const result = await response.json();

        if (cancelled) return;

        if (!result?.success || !Array.isArray(result.projects)) {
          throw new Error("Unexpected admin API response.");
        }

        setAdminProjects(result.projects);
        setUserRole("admin");
      } catch (error) {
        if (
          cancelled ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          return;
        }

        console.error("Account role verification error:", error);
        setRoleError(true);
      } finally {
        if (!cancelled) {
          setRoleChecking(false);
        }
      }
    }

    if (!authChecking) {
      void checkUserRole();
    }

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [session?.access_token, authChecking, roleRetry]);

  function changeScreen(nextScreen: Screen) {
    setScreen(nextScreen);
    setMessage("");
    setPassword("");
    setShowPassword(false);
  }

  function openLogin() {
    setShowSubmission(false);
    setShowPublicSite(false);
    changeScreen("login");
  }

  function openSignup() {
    setShowSubmission(false);
    setShowPublicSite(false);
    changeScreen("signup");
  }

  function openDashboard() {
    if (session) {
      setShowSubmission(false);
      setShowPublicSite(false);
    }
  }

  function openSubmission(serviceId = "") {
    setSelectedService(serviceId);

    if (session) {
      setShowPublicSite(false);
      setShowSubmission(true);
      return;
    }

    setPendingSubmit(true);
    openLogin();
  }

  function closeSubmission() {
    setShowSubmission(false);
    setPendingSubmit(false);
    setSelectedService("");
    setShowPublicSite(true);
  }

  function navigatePublicPage(page: PublicPage) {
    setPublicPage(page);
    setShowSubmission(false);
    setShowPublicSite(true);
    setMessage("");
    setPassword("");
    setShowPassword(false);
  }

  function returnToWebsite() {
    setPublicPage("home");
    setShowSubmission(false);
    setPendingSubmit(false);
    setSelectedService("");
    setShowPublicSite(true);
    setMessage("");
    setPassword("");
    setShowPassword(false);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!email.trim() || !password) {
      setMessage(t.required);
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;
    } catch (error) {
      console.error("Login error:", error);
      setMessage(t.loginError);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!name.trim() || !email.trim() || password.length < 6) {
      setMessage(t.required);
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
          emailRedirectTo:
            "https://archi-pure.vercel.app/login?next=%2Fsubmit",
        },
      });

      if (error) throw error;

      setMessage(t.signupSuccess);
      setMessageType("success");
      setPassword("");
    } catch (error) {
      console.error("Signup error:", error);
      setMessage(t.signupError);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!email.trim()) {
      setMessage(t.required);
      setMessageType("error");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: "https://archi-pure.vercel.app/reset-password",
        }
      );

      if (error) throw error;

      setMessage(t.resetSuccess);
      setMessageType("success");
    } catch (error) {
      console.error("Password reset error:", error);
      setMessage(t.resetError);
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setUserRole(null);
    setAdminProjects([]);
    setRoleError(false);
    setShowSubmission(false);
    setPendingSubmit(false);
    setSelectedService("");
    setPublicPage("home");
    setShowPublicSite(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign out error:", error);
    }
  }

  if (authChecking) {
    return (
      <main className="app">
        <div className="auth-loading">
          <img src={LOGO_PATH} alt="Archi Pure" style={logoStyle} />
        </div>
      </main>
    );
  }

  if (session && !showPublicSite && showSubmission) {
    return (
      <ProjectSubmission
        language={language}
        onLanguageChange={setLanguage}
        initialService={selectedService}
        onBack={closeSubmission}
        onSuccess={() => {
          setShowSubmission(false);
          setSelectedService("");
          setShowPublicSite(false);
        }}
      />
    );
  }

  if (session && !showPublicSite) {
    if (roleChecking || (!userRole && !roleError)) {
      return (
        <main className="app">
          <div className="auth-loading">
            <img src={LOGO_PATH} alt="Archi Pure" style={logoStyle} />
            <p>{t.checkingAccess}</p>
          </div>
        </main>
      );
    }

    if (roleError) {
      return (
        <main className="app">
          <div className="auth-loading">
            <img src={LOGO_PATH} alt="Archi Pure" style={logoStyle} />
            <p>{t.accessError}</p>

            <button
              type="button"
              className="login-button"
              onClick={() => setRoleRetry((value) => value + 1)}
            >
              {t.retry}
            </button>

            <button
              type="button"
              className="forgot-link"
              onClick={handleSignOut}
            >
              {t.back}
            </button>
          </div>
        </main>
      );
    }

    if (userRole === "admin") {
      return (
        <AdminDashboard
          language={language}
          onLanguageChange={setLanguage}
          onSignOut={handleSignOut}
          onHome={openDashboard}
          onPublicNavigate={navigatePublicPage}
          onSubmitProject={openSubmission}
          initialProjects={adminProjects}
        />
      );
    }

    return (
      <Dashboard
        language={language}
        onLanguageChange={setLanguage}
        onSignOut={handleSignOut}
        onHome={openDashboard}
        onPublicNavigate={navigatePublicPage}
        onSubmitProject={openSubmission}
      />
    );
  }

  if (showPublicSite) {
    return (
      <>
        <PublicSite
          language={language}
          onLanguageChange={setLanguage}
          onLogin={openLogin}
          onSignUp={openSignup}
          isAuthenticated={Boolean(session)}
          onDashboard={openDashboard}
          onSubmitProject={openSubmission}
          page={publicPage}
          onPageChange={setPublicPage}
        />

        <FloatingProjectChat
          session={session}
          userRole={userRole}
          roleChecking={roleChecking}
          roleError={roleError}
          language={language}
          onLanguageChange={setLanguage}
        />
      </>
    );
  }

  const heading =
    screen === "login"
      ? t.login
      : screen === "signup"
        ? t.signup
        : t.recover;

  return (
    <main
      className={`app ${isArabic ? "rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <header className="app-header">
        <a
          className="brand"
          href="#"
          onClick={(event) => {
            event.preventDefault();
            returnToWebsite();
          }}
          aria-label="Archi Pure"
        >
          <img
            className="brand-logo-image"
            src={LOGO_PATH}
            alt="Archi Pure"
            style={{
              width: "104px",
              height: "auto",
              maxHeight: "68px",
              objectFit: "contain",
              display: "block",
            }}
          />
          <span className="brand-name">ARCHI PURE</span>
        </a>

        <div className="language-control">
          <button
            type="button"
            className="forgot-link"
            onClick={returnToWebsite}
          >
            {t.publicHome}
          </button>

          <span>{t.language}</span>

          <select
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as Language)
            }
            aria-label={t.language}
          >
            <option value="en">EN</option>
            <option value="fr">FR</option>
            <option value="ar">AR</option>
          </select>
        </div>
      </header>

      <section className="login-layout">
        <div className="welcome-panel">
          <div className="welcome-content">
            <span className="eyebrow">{t.welcome}</span>
            <h1>{t.title}</h1>
            <p>{t.description}</p>
          </div>

          <div className="architecture-decoration" aria-hidden="true">
            <div className="architecture-line line-one" />
            <div className="architecture-line line-two" />
            <div className="architecture-line line-three" />
            <span className="decoration-label">
              ARCHITECTURE · DESIGN · VISUALIZATION
            </span>
          </div>
        </div>

        <div className="login-panel">
          <div className="login-heading">
            <span className="eyebrow">{t.portal}</span>
            <h2>{heading}</h2>

            {screen === "forgot" && (
              <p className="form-description">{t.recoverDescription}</p>
            )}
          </div>

          <form
            className="login-form"
            onSubmit={
              screen === "login"
                ? handleLogin
                : screen === "signup"
                  ? handleSignup
                  : handlePasswordReset
            }
          >
            {screen === "signup" && (
              <>
                <label htmlFor="name">{t.name}</label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </>
            )}

            <label htmlFor="email">{t.email}</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="name@example.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            {screen !== "forgot" && (
              <>
                <label htmlFor="password">{t.password}</label>

                <div className="password-field">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    autoComplete={
                      screen === "signup"
                        ? "new-password"
                        : "current-password"
                    }
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? t.hide : t.show}
                  </button>
                </div>
              </>
            )}

            {screen === "login" && (
              <button
                type="button"
                className="forgot-link"
                onClick={() => changeScreen("forgot")}
              >
                {t.forgot}
              </button>
            )}

            {message && (
              <div
                className={`form-message ${messageType}`}
                role="status"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? t.loading : heading}
              <span aria-hidden="true">↗</span>
            </button>
          </form>

          <div className="signup-prompt">
            {screen === "login" ? (
              <>
                <span>{t.noAccount}</span>
                <button
                  type="button"
                  onClick={() => changeScreen("signup")}
                >
                  {t.signup}
                </button>
              </>
            ) : (
              <>
                <span>{screen === "signup" ? t.haveAccount : ""}</span>
                <button
                  type="button"
                  onClick={() => changeScreen("login")}
                >
                  {t.back}
                </button>
              </>
            )}
          </div>

          <p className="login-footer">© 2026 ARCHI PURE</p>
        </div>
      </section>
    </main>
  );
}

export default App;
