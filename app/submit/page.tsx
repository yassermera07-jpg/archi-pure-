
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

type Language = "fr" | "en" | "ar";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const content = {
  fr: {
    back: "Retour à l'accueil",
    label: "ARCHVIZ STUDIO / NOUVEAU PROJET",
    title: "Parlons de votre projet.",
    description: "Remplissez le formulaire ci-dessous pour nous présenter votre projet architectural.",
    personal: "01 / INFORMATIONS PERSONNELLES",
    name: "Nom complet",
    email: "Adresse e-mail",
    phone: "Téléphone",
    project: "02 / INFORMATIONS DU PROJET",
    projectName: "Nom du projet",
    projectNamePlaceholder: "Ex. : Villa contemporaine à Alger",
    type: "Type de projet",
    choose: "Sélectionnez un type",
    types: ["Villa", "Appartement", "Bâtiment résidentiel", "Bâtiment commercial", "Design intérieur", "Autre"],
    location: "Localisation du projet",
    budget: "Budget estimatif (facultatif)",
    descriptionLabel: "Décrivez votre projet",
    descriptionPlaceholder: "Présentez votre projet, vos attentes, le style architectural souhaité...",
    files: "03 / DOCUMENTS ET FICHIERS",
    plans: "Plans architecturaux",
    plansHelp: "PDF, DWG, DXF — sélectionnez vos plans.",
    images: "Images de référence",
    imagesHelp: "JPG, PNG, WEBP — ajoutez vos inspirations.",
    remove: "Retirer",
    submit: "Envoyer ma demande",
    sending: "Envoi en cours...",
    required: "Les champs marqués d'un * sont obligatoires.",
    success: "Votre demande a été envoyée avec succès. Merci !",
    error: "Une erreur est survenue. Veuillez réessayer.",
    fileLimit: "Chaque fichier doit faire moins de 20 Mo.",
    invalid: "Certains fichiers dépassent la limite de 20 Mo.",
    privacy: "Vos documents seront traités de manière confidentielle.",
    copyright: "© 2026 ARCHI PURE. Tous droits réservés.",
  },

  en: {
    back: "Back to homepage",
    label: "ARCHVIZ STUDIO / NEW PROJECT",
    title: "Let's discuss your project.",
    description: "Complete the form below to tell us about your architectural project.",
    personal: "01 / PERSONAL INFORMATION",
    name: "Full name",
    email: "Email address",
    phone: "Phone number",
    project: "02 / PROJECT INFORMATION",
    projectName: "Project name",
    projectNamePlaceholder: "e.g. Contemporary Villa in Algiers",
    type: "Project type",
    choose: "Select a project type",
    types: ["Villa", "Apartment", "Residential building", "Commercial building", "Interior design", "Other"],
    location: "Project location",
    budget: "Estimated budget (optional)",
    descriptionLabel: "Describe your project",
    descriptionPlaceholder: "Tell us about your project, expectations and preferred architectural style...",
    files: "03 / DOCUMENTS AND FILES",
    plans: "Architectural plans",
    plansHelp: "PDF, DWG, DXF — select your plans.",
    images: "Reference images",
    imagesHelp: "JPG, PNG, WEBP — add your inspiration images.",
    remove: "Remove",
    submit: "Submit my request",
    sending: "Submitting...",
    required: "Fields marked with * are required.",
    success: "Your request has been submitted successfully. Thank you!",
    error: "Something went wrong. Please try again.",
    fileLimit: "Each file must be smaller than 20 MB.",
    invalid: "Some files exceed the 20 MB limit.",
    privacy: "Your documents will be treated confidentially.",
    copyright: "© 2026 ARCHI PURE. All rights reserved.",
  },

  ar: {
    back: "العودة إلى الصفحة الرئيسية",
    label: "أرشفيز ستوديو / مشروع جديد",
    title: "لنتحدث عن مشروعك.",
    description: "املأ الاستمارة التالية لتعريفنا بمشروعك المعماري.",
    personal: "01 / المعلومات الشخصية",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    project: "02 / معلومات المشروع",
    projectName: "اسم المشروع",
    projectNamePlaceholder: "مثال: فيلا عصرية في الجزائر العاصمة",
    type: "نوع المشروع",
    choose: "اختر نوع المشروع",
    types: ["فيلا", "شقة", "مبنى سكني", "مبنى تجاري", "تصميم داخلي", "أخرى"],
    location: "موقع المشروع",
    budget: "الميزانية التقديرية (اختياري)",
    descriptionLabel: "صف مشروعك",
    descriptionPlaceholder: "حدثنا عن مشروعك وتطلعاتك والطراز المعماري الذي تفضله...",
    files: "03 / الوثائق والملفات",
    plans: "المخططات المعمارية",
    plansHelp: "PDF, DWG, DXF — اختر مخططاتك.",
    images: "الصور المرجعية",
    imagesHelp: "JPG, PNG, WEBP — أضف الصور الملهمة.",
    remove: "إزالة",
    submit: "إرسال طلبي",
    sending: "جارٍ الإرسال...",
    required: "الحقول التي تحمل علامة * إجبارية.",
    success: "تم إرسال طلبك بنجاح. شكراً لك!",
    error: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    fileLimit: "يجب أن يكون حجم كل ملف أقل من 20 ميغابايت.",
    invalid: "بعض الملفات تتجاوز الحد المسموح به وهو 20 ميغابايت.",
    privacy: "سيتم التعامل مع وثائقك بسرية.",
    copyright: "© 2026 ARCHI PURE. جميع الحقوق محفوظة.",
  },
};

const MAX_SIZE = 20 * 1024 * 1024;

export default function SubmitPage() {
  const router = useRouter();

  const [language, setLanguage] = useState<Language>("fr");
  const [plans, setPlans] = useState<File[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkAccess() {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (!active) return;

      if (error || !session) {
        router.replace("/login");
        return;
      }

      setIsAuthorized(true);
    }

    checkAccess();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setIsAuthorized(false);
        router.replace("/login");
      } else {
        setIsAuthorized(true);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    const savedLanguage = localStorage.getItem("archviz-language");

    if (
      savedLanguage === "fr" ||
      savedLanguage === "en" ||
      savedLanguage === "ar"
    ) {
      setLanguage(savedLanguage);
    }
  }, []);

  const t = content[language];
  const rtl = language === "ar";

  function addFiles(
    event: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<File[]>>
  ) {
    const selected = Array.from(event.target.files || []);

    if (selected.some((file) => file.size > MAX_SIZE)) {
      setNotice(t.invalid);
      event.target.value = "";
      return;
    }

    setter((previous) => [...previous, ...selected]);
    setNotice("");
    event.target.value = "";
  }

  function removeFile(
    index: number,
    setter: React.Dispatch<React.SetStateAction<File[]>>
  ) {
    setter((previous) => previous.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    for (const file of plans) {
      formData.append("plans", file);
    }

    for (const file of images) {
      formData.append("images", file);
    }

    setIsSubmitting(true);
    setNotice("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      if (!session) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/submit", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || t.error);
      }

      setNotice(t.success);
      form.reset();
      setPlans([]);
      setImages([]);
    } catch (error) {
      console.error("Form submission error:", error);

      setNotice(
        error instanceof Error && error.message !== "Failed to fetch"
          ? error.message
          : t.error
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!isAuthorized) {
    return null;
  }

  return (
    <main className="submit-page" lang={language} dir={rtl ? "rtl" : "ltr"}>
      <header className="submit-header">
        <a href="/" className="brand">
          Archi <span>Pure</span>
          <small>ARCHITECTURE & VISUALIZATION</small>
        </a>

        <div className="submit-header-actions">
          <select
            value={language}
            onChange={(e) => {
              const newLanguage = e.target.value as Language;

              setLanguage(newLanguage);
              localStorage.setItem("archviz-language", newLanguage);
              setNotice("");
            }}
            aria-label="Language"
            className="language-select"
          >
            <option value="fr">FR</option>
            <option value="en">EN</option>
            <option value="ar">عربي</option>
          </select>

          <a href="/" className="submit-back">
            {t.back} ↗
          </a>
        </div>
      </header>

      <section className="submit-intro">
        <p className="section-label">{t.label}</p>
        <h1>{t.title}</h1>
        <p>{t.description}</p>
      </section>

      <form className="project-form" onSubmit={handleSubmit}>
        <section className="form-section">
          <h2>{t.personal}</h2>

          <div className="form-grid">
            <label>
              {t.name} *
              <input name="name" type="text" placeholder={t.name} required />
            </label>

            <label>
              {t.email} *
              <input name="email" type="email" placeholder={t.email} required />
            </label>

            <label>
              {t.phone} *
              <input name="phone" type="tel" placeholder={t.phone} required />
            </label>
          </div>
        </section>

        <section className="form-section">
          <h2>{t.project}</h2>

          <div className="form-grid">
            <label className="full-field">
              {t.projectName} *
              <input
                name="projectName"
                type="text"
                placeholder={t.projectNamePlaceholder}
                maxLength={120}
                required
              />
            </label>

            <label>
              {t.type} *
              <select name="projectType" required defaultValue="">
                <option value="" disabled>{t.choose}</option>
                {t.types.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            <label>
              {t.location}
              <input name="location" type="text" placeholder={t.location} />
            </label>

            <label className="full-field">
              {t.budget}
              <input name="budget" type="text" placeholder={t.budget} />
            </label>

            <label className="full-field">
              {t.descriptionLabel} *
              <textarea
                name="description"
                rows={6}
                required
                placeholder={t.descriptionPlaceholder}
              />
            </label>
          </div>
        </section>

        <section className="form-section">
          <h2>{t.files}</h2>

          <div className="upload-grid">
            <div className="upload-box">
              <span className="upload-symbol">↥</span>
              <h3>{t.plans}</h3>
              <p>{t.plansHelp}</p>
              <p className="upload-limit">{t.fileLimit}</p>

              <input
                id="plans"
                type="file"
                accept=".pdf,.dwg,.dxf"
                multiple
                onChange={(e) => addFiles(e, setPlans)}
              />

              <label htmlFor="plans" className="upload-button">
                + {t.plans}
              </label>

              {plans.map((file, index) => (
                <div className="file-row" key={`${file.name}-${index}`}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(index, setPlans)}
                  >
                    {t.remove}
                  </button>
                </div>
              ))}
            </div>

            <div className="upload-box">
              <span className="upload-symbol">▧</span>
              <h3>{t.images}</h3>
              <p>{t.imagesHelp}</p>
              <p className="upload-limit">{t.fileLimit}</p>

              <input
                id="images"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                multiple
                onChange={(e) => addFiles(e, setImages)}
              />

              <label htmlFor="images" className="upload-button">
                + {t.images}
              </label>

              {images.map((file, index) => (
                <div className="file-row" key={`${file.name}-${index}`}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    onClick={() => removeFile(index, setImages)}
                  >
                    {t.remove}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <p className="form-required">{t.required}</p>

        <button
          type="submit"
          className="form-submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? t.sending : t.submit} ↗
        </button>

        {notice && (
          <p className="form-notice" role="status">
            {notice}
          </p>
        )}

        <p className="form-privacy">{t.privacy}</p>
      </form>

      <footer className="submit-footer">
        {t.copyright}
      </footer>
    </main>
  );
}
