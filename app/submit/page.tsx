
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

type Language = "fr" | "en" | "ar";
type Category = "plans" | "images";

type Service =
  | "3d_modelling"
  | "interior_rendering"
  | "exterior_rendering"
  | "animation";

type SelectedFile = {
  file: File;
  category: Category;
};

const SERVICES: Service[] = [
  "3d_modelling",
  "interior_rendering",
  "exterior_rendering",
  "animation",
];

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
    services: "03 / SERVICES SOUHAITÉS",
    servicesHelp: "Sélectionnez au moins un service. Vous pouvez en choisir plusieurs.",
    service3d: "Modélisation 3D",
    interiorRendering: "Rendu intérieur",
    exteriorRendering: "Rendu extérieur",
    animation: "Animation architecturale",
    allServices: "Tous les services",
    servicesRequired: "Veuillez sélectionner au moins un service.",
    files: "04 / DOCUMENTS ET FICHIERS",
    plans: "Plans architecturaux",
    plansHelp: "PDF, DWG, DXF — sélectionnez vos plans.",
    images: "Images de référence",
    imagesHelp: "JPG, PNG, WEBP — ajoutez vos inspirations.",
    remove: "Retirer",
    submit: "Envoyer ma demande",
    sending: "Envoi en cours...",
    uploading: "Téléversement des fichiers...",
    required: "Les champs marqués d'un * sont obligatoires.",
    success: "Votre demande a été envoyée avec succès. Merci !",
    viewProject: "Voir mon projet",
    error: "Une erreur est survenue. Veuillez réessayer.",
    fileLimit: "Chaque fichier doit faire moins de 20 Mo.",
    invalid: "Certains fichiers dépassent la limite de 20 Mo.",
    totalLimit: "Le total des fichiers ne peut pas dépasser 100 Mo.",
    countLimit: "Vous pouvez sélectionner 10 fichiers maximum.",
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
    services: "03 / REQUIRED SERVICES",
    servicesHelp: "Select at least one service. You can choose multiple services.",
    service3d: "3D Modelling",
    interiorRendering: "Interior Rendering",
    exteriorRendering: "Exterior Rendering",
    animation: "Architectural Animation",
    allServices: "All services",
    servicesRequired: "Please select at least one service.",
    files: "04 / DOCUMENTS AND FILES",
    plans: "Architectural plans",
    plansHelp: "PDF, DWG, DXF — select your plans.",
    images: "Reference images",
    imagesHelp: "JPG, PNG, WEBP — add your inspiration images.",
    remove: "Remove",
    submit: "Submit my request",
    sending: "Submitting...",
    uploading: "Uploading files...",
    required: "Fields marked with * are required.",
    success: "Your request has been submitted successfully. Thank you!",
    viewProject: "View My Project",
    error: "Something went wrong. Please try again.",
    fileLimit: "Each file must be smaller than 20 MB.",
    invalid: "Some files exceed the 20 MB limit.",
    totalLimit: "The total upload size cannot exceed 100 MB.",
    countLimit: "You can select a maximum of 10 files.",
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
    services: "03 / الخدمات المطلوبة",
    servicesHelp: "يرجى اختيار خدمة واحدة على الأقل. يمكنك اختيار عدة خدمات.",
    service3d: "النمذجة ثلاثية الأبعاد",
    interiorRendering: "الإظهار الداخلي",
    exteriorRendering: "الإظهار الخارجي",
    animation: "الرسوم المتحركة المعمارية",
    allServices: "جميع الخدمات",
    servicesRequired: "يرجى اختيار خدمة واحدة على الأقل.",
    files: "04 / الوثائق والملفات",
    plans: "المخططات المعمارية",
    plansHelp: "PDF, DWG, DXF — اختر مخططاتك.",
    images: "الصور المرجعية",
    imagesHelp: "JPG, PNG, WEBP — أضف الصور الملهمة.",
    remove: "إزالة",
    submit: "إرسال طلبي",
    sending: "جارٍ الإرسال...",
    uploading: "جارٍ رفع الملفات...",
    required: "الحقول التي تحمل علامة * إجبارية.",
    success: "تم إرسال طلبك بنجاح. شكراً لك!",
    viewProject: "عرض مشروعي",
    error: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    fileLimit: "يجب أن يكون حجم كل ملف أقل من 20 ميغابايت.",
    invalid: "بعض الملفات تتجاوز الحد المسموح به وهو 20 ميغابايت.",
    totalLimit: "لا يمكن أن يتجاوز الحجم الإجمالي للملفات 100 ميغابايت.",
    countLimit: "يمكنك اختيار 10 ملفات كحد أقصى.",
    privacy: "سيتم التعامل مع وثائقك بسرية.",
    copyright: "© 2026 ARCHI PURE. جميع الحقوق محفوظة.",
  },
};

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_TOTAL_SIZE = 100 * 1024 * 1024;
const MAX_FILES = 10;

const ALLOWED_EXTENSIONS: Record<Category, string[]> = {
  plans: ["pdf", "dwg", "dxf"],
  images: ["jpg", "jpeg", "png", "webp"],
};

function getExtension(fileName: string) {
  return fileName.split(".").pop()?.toLowerCase() || "";
}

async function validateFileSignature(file: File, extension: string) {
  const bytes = new Uint8Array(
    await file.slice(0, 8192).arrayBuffer()
  );

  if (bytes.length === 0) return false;

  if (["jpg", "jpeg"].includes(extension)) {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (extension === "png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (extension === "webp") {
    return (
      bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    );
  }

  if (extension === "pdf") {
    return new TextDecoder()
      .decode(bytes.slice(0, 1024))
      .includes("%PDF-");
  }

  if (extension === "dwg") {
    const signature = String.fromCharCode(...bytes.slice(0, 6));
    return /^AC10\d{2}$/.test(signature);
  }

  if (extension === "dxf") {
    const beginning = new TextDecoder()
      .decode(bytes)
      .replace(/^\uFEFF/, "")
      .trimStart();

    const binarySignature = "AutoCAD Binary DXF\r\n\u001a\u0000";

    return (
      beginning.startsWith(binarySignature) ||
      (/^0\s*[\r\n]+\s*SECTION\b/i.test(beginning) &&
        /\$ACADVER/i.test(beginning))
    );
  }

  return false;
}

export default function SubmitPage() {
  const router = useRouter();

  const [language, setLanguage] = useState<Language>("fr");
  const [plans, setPlans] = useState<File[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  // Stores the ID returned by the API after successful submission.
  const [submittedProjectId, setSubmittedProjectId] = useState<string | null>(
    null
  );

  useEffect(() => {
    // Automatically select the service requested from the homepage.
    const params = new URLSearchParams(window.location.search);
    const requestedService = params.get("service");

    if (
      requestedService &&
      SERVICES.includes(requestedService as Service)
    ) {
      setSelectedServices([requestedService as Service]);
    }
  }, []);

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

  function toggleService(service: Service) {
    setSelectedServices((previous) =>
      previous.includes(service)
        ? previous.filter((item) => item !== service)
        : [...previous, service]
    );

    setNotice("");
  }

  function toggleAllServices() {
    setSelectedServices((previous) =>
      previous.length === SERVICES.length ? [] : [...SERVICES]
    );

    setNotice("");
  }

  function addFiles(
    event: React.ChangeEvent<HTMLInputElement>,
    category: Category
  ) {
    const selected = Array.from(event.target.files || []);

    if (selected.length === 0) return;

    const currentFiles = [
      ...plans.map((file) => ({ file, category: "plans" as Category })),
      ...images.map((file) => ({ file, category: "images" as Category })),
    ];

    if (currentFiles.length + selected.length > MAX_FILES) {
      setNotice(t.countLimit);
      event.target.value = "";
      return;
    }

    if (selected.some((file) => file.size > MAX_FILE_SIZE)) {
      setNotice(t.invalid);
      event.target.value = "";
      return;
    }

    const totalSize =
      currentFiles.reduce((sum, item) => sum + item.file.size, 0) +
      selected.reduce((sum, file) => sum + file.size, 0);

    if (totalSize > MAX_TOTAL_SIZE) {
      setNotice(t.totalLimit);
      event.target.value = "";
      return;
    }

    const invalidExtension = selected.some(
      (file) => !ALLOWED_EXTENSIONS[category].includes(getExtension(file.name))
    );

    if (invalidExtension) {
      setNotice(t.error);
      event.target.value = "";
      return;
    }

    if (category === "plans") {
      setPlans((previous) => [...previous, ...selected]);
    } else {
      setImages((previous) => [...previous, ...selected]);
    }

    setNotice("");
    event.target.value = "";
  }

  function removeFile(
    index: number,
    setter: React.Dispatch<React.SetStateAction<File[]>>
  ) {
    setter((previous) => previous.filter((_, i) => i !== index));
    setNotice("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    if (selectedServices.length === 0) {
      setNotice(t.servicesRequired);
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);

    const allFiles: SelectedFile[] = [
      ...plans.map((file) => ({ file, category: "plans" as Category })),
      ...images.map((file) => ({ file, category: "images" as Category })),
    ];

    if (allFiles.length > MAX_FILES) {
      setNotice(t.countLimit);
      return;
    }

    const totalSize = allFiles.reduce(
      (sum, item) => sum + item.file.size,
      0
    );

    if (totalSize > MAX_TOTAL_SIZE) {
      setNotice(t.totalLimit);
      return;
    }

    if (allFiles.some((item) => item.file.size > MAX_FILE_SIZE)) {
      setNotice(t.invalid);
      return;
    }

    setIsSubmitting(true);
    setNotice("");
    setSubmittedProjectId(null);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session) {
        router.replace("/login");
        return;
      }

      for (const item of allFiles) {
        const extension = getExtension(item.file.name);

        const valid = await validateFileSignature(
          item.file,
          extension
        );

        if (!valid) {
          throw new Error(
            `The contents of ${item.file.name} do not match its file type.`
          );
        }
      }

      const uploadedFiles: {
        path: string;
        category: Category;
        size: number;
      }[] = [];

      const contentTypes: Record<string, string> = {
        pdf: "application/pdf",
        dwg: "application/acad",
        dxf: "application/dxf",
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
      };

      for (const item of allFiles) {
        setNotice(t.uploading);

        const preparationResponse = await fetch("/api/submit/upload", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            category: item.category,
            fileName: item.file.name,
          }),
        });

        const preparation = await preparationResponse.json();

        if (!preparationResponse.ok || !preparation.success) {
          throw new Error(preparation.error || t.error);
        }

        const extension = getExtension(item.file.name);

        const { error: uploadError } = await supabase.storage
          .from("Project Files")
          .uploadToSignedUrl(
            preparation.path,
            preparation.token,
            item.file,
            {
              contentType: contentTypes[extension],
              upsert: false,
            }
          );

        if (uploadError) throw uploadError;

        uploadedFiles.push({
          path: preparation.path,
          category: item.category,
          size: item.file.size,
        });
      }

      setNotice(t.sending);

      const submissionData = {
        name: String(formData.get("name") || ""),
        email: String(formData.get("email") || ""),
        phone: String(formData.get("phone") || ""),
        projectName: String(formData.get("projectName") || ""),
        projectType: String(formData.get("projectType") || ""),
        location: String(formData.get("location") || ""),
        budget: String(formData.get("budget") || ""),
        description: String(formData.get("description") || ""),
        services: selectedServices,
        files: uploadedFiles,
      };

      const response = await fetch("/api/submit", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || t.error);
      }

      // The API returns the ID of the newly created project.
      if (
        typeof result.submissionId !== "string" ||
        !result.submissionId
      ) {
        throw new Error(t.error);
      }

      setSubmittedProjectId(result.submissionId);
      setNotice(t.success);

      form.reset();
      setPlans([]);
      setImages([]);
      setSelectedServices([]);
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

  // Opens the exact project just submitted by this client.
  function handleViewProject() {
    if (!submittedProjectId) return;

    router.push(
      `/dashboard?openProject=${encodeURIComponent(submittedProjectId)}`
    );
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
              <input name="name" type="text" placeholder={t.name} required maxLength={120} />
            </label>

            <label>
              {t.email} *
              <input name="email" type="email" placeholder={t.email} required maxLength={254} />
            </label>

            <label>
              {t.phone} *
              <input name="phone" type="tel" placeholder={t.phone} required maxLength={40} />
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
              <input name="location" type="text" placeholder={t.location} maxLength={200} />
            </label>

            <label className="full-field">
              {t.budget}
              <input name="budget" type="text" placeholder={t.budget} maxLength={100} />
            </label>

            <label className="full-field">
              {t.descriptionLabel} *
              <textarea
                name="description"
                rows={6}
                required
                maxLength={10000}
                placeholder={t.descriptionPlaceholder}
              />
            </label>
          </div>
        </section>

        <section className="form-section">
          <h2>{t.services} *</h2>

          <p style={{ marginBottom: "20px", color: "var(--muted)" }}>
            {t.servicesHelp}
          </p>

          <div
            className="services-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "14px",
            }}
          >
            {SERVICES.map((service) => {
              const labels: Record<Service, string> = {
                "3d_modelling": t.service3d,
                interior_rendering: t.interiorRendering,
                exterior_rendering: t.exteriorRendering,
                animation: t.animation,
              };

              const checked = selectedServices.includes(service);

              return (
                <label
                  key={service}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "18px",
                    border: `1px solid ${
                      checked ? "var(--gold)" : "var(--line)"
                    }`,
                    background: checked ? "rgba(182, 155, 112, 0.08)" : "transparent",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={isSubmitting}
                    onChange={() => toggleService(service)}
                    style={{
                      width: "18px",
                      height: "18px",
                      accentColor: "var(--gold)",
                      cursor: "pointer",
                      flexShrink: 0,
                    }}
                  />

                  <span>{labels[service]}</span>
                </label>
              );
            })}
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              marginTop: "16px",
              padding: "16px 18px",
              border: "1px solid var(--line)",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={selectedServices.length === SERVICES.length}
              disabled={isSubmitting}
              onChange={toggleAllServices}
              style={{
                width: "18px",
                height: "18px",
                accentColor: "var(--gold)",
                cursor: "pointer",
                flexShrink: 0,
              }}
            />

            <strong>{t.allServices}</strong>
          </label>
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
                disabled={isSubmitting}
                onChange={(e) => addFiles(e, "plans")}
              />

              <label htmlFor="plans" className="upload-button">
                + {t.plans}
              </label>

              {plans.map((file, index) => (
                <div className="file-row" key={`${file.name}-${index}`}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    disabled={isSubmitting}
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
                disabled={isSubmitting}
                onChange={(e) => addFiles(e, "images")}
              />

              <label htmlFor="images" className="upload-button">
                + {t.images}
              </label>

              {images.map((file, index) => (
                <div className="file-row" key={`${file.name}-${index}`}>
                  <span>{file.name}</span>
                  <button
                    type="button"
                    disabled={isSubmitting}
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
          {isSubmitting
            ? notice === t.uploading
              ? t.uploading
              : t.sending
            : t.submit}{" "}
          ↗
        </button>

        {notice && (
          <p className="form-notice" role="status">
            {notice}
          </p>
        )}

        {/* Show this button only after the API confirms a successful submission. */}
        {submittedProjectId && (
          <button
            type="button"
            className="form-submit"
            onClick={handleViewProject}
            style={{ marginTop: "16px" }}
          >
            {t.viewProject} ↗
          </button>
        )}

        <p className="form-privacy">{t.privacy}</p>
      </form>

      <footer className="submit-footer">
        {t.copyright}
      </footer>
    </main>
  );
}
