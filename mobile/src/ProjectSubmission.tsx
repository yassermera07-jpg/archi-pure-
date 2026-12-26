
import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { supabase } from "./supabase";
import NotificationsBell from "./NotificationsBell";
import "./ProjectSubmission.css";

type Language = "en" | "fr" | "ar";
type FileCategory = "plans" | "images";

type SelectedFile = {
  file: File;
  category: FileCategory;
};

type Props = {
  language: Language;
  onLanguageChange: (language: Language) => void;
  initialService?: string;
  onBack: () => void;
  onSuccess: (submissionId: string) => void;
  onNavigate?: (link: string) => void;
};

const API_BASE = "https://archi-pure.vercel.app";
const LOGO_PATH = "/archi-pure-logo.jpg.png";

const MAX_FILES = 10;
const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MAX_TOTAL_SIZE = 100 * 1024 * 1024;

const services = [
  {
    id: "3d_modelling",
    label: {
      en: "3D Modelling",
      fr: "Modélisation 3D",
      ar: "النمذجة ثلاثية الأبعاد",
    },
  },
  {
    id: "interior_rendering",
    label: {
      en: "Interior Rendering",
      fr: "Rendu intérieur",
      ar: "الإظهار الداخلي",
    },
  },
  {
    id: "exterior_rendering",
    label: {
      en: "Exterior Rendering",
      fr: "Rendu extérieur",
      ar: "الإظهار الخارجي",
    },
  },
  {
    id: "animation",
    label: {
      en: "Architectural Animation",
      fr: "Animation architecturale",
      ar: "الرسوم المتحركة المعمارية",
    },
  },
] as const;

type ServiceId = (typeof services)[number]["id"];

const translations = {
  en: {
    eyebrow: "ARCHI PURE STUDIO",
    title: "Start your project.",
    intro: "Tell us about your vision. We'll take it from here.",
    back: "Back",
    projectInfo: "PROJECT INFORMATION",
    contactInfo: "CONTACT INFORMATION",
    serviceTitle: "SELECT YOUR SERVICES",
    serviceHint: "You can select more than one service.",
    serviceRequired: "Please select at least one service.",
    selectedServices: "Selected services",
    filesTitle: "PROJECT FILES",
    name: "Full name",
    email: "Email address",
    phone: "Phone number",
    projectName: "Project name",
    projectType: "Project type",
    projectTypePlaceholder: "e.g. Residential, commercial, apartment...",
    location: "Project location",
    locationPlaceholder: "City, country or address",
    budget: "Estimated budget",
    budgetPlaceholder: "Your estimated budget",
    description: "Tell us about your project",
    descriptionPlaceholder:
      "Describe your project, requirements, dimensions, ideas and anything else we should know...",
    plans: "Architectural plans",
    plansDescription: "PDF, DWG or DXF",
    images: "Reference images",
    imagesDescription: "JPG, JPEG, PNG or WEBP",
    chooseFiles: "Choose files",
    noFiles: "No files selected",
    fileRules: "Maximum 10 files · 20 MB per file · 100 MB total",
    submit: "Submit project",
    submitting: "Submitting your project...",
    uploading: "Uploading your files...",
    required: "Please complete all required fields.",
    invalidEmail: "Please enter a valid email address.",
    tooManyFiles: "You can upload a maximum of 10 files.",
    fileTooLarge: "Each file must be 20 MB or smaller.",
    totalTooLarge: "The total size of all files must not exceed 100 MB.",
    invalidPlan: "Only PDF, DWG and DXF files are accepted as plans.",
    invalidImage: "Only JPG, JPEG, PNG and WEBP images are accepted.",
    uploadError: "Unable to upload your files. Please try again.",
    submitError: "Unable to submit your project. Please try again.",
    successTitle: "Project submitted successfully.",
    successText:
      "Thank you for choosing Archi Pure. Our team will review your project.",
    remove: "Remove",
  },

  fr: {
    eyebrow: "ARCHI PURE STUDIO",
    title: "Démarrez votre projet.",
    intro: "Parlez-nous de votre vision. Nous nous occupons du reste.",
    back: "Retour",
    projectInfo: "INFORMATIONS DU PROJET",
    contactInfo: "COORDONNÉES",
    serviceTitle: "CHOISISSEZ VOS SERVICES",
    serviceHint: "Vous pouvez sélectionner plusieurs services.",
    serviceRequired: "Veuillez sélectionner au moins un service.",
    selectedServices: "Services sélectionnés",
    filesTitle: "FICHIERS DU PROJET",
    name: "Nom complet",
    email: "Adresse e-mail",
    phone: "Numéro de téléphone",
    projectName: "Nom du projet",
    projectType: "Type de projet",
    projectTypePlaceholder: "Ex. Résidentiel, commercial, appartement...",
    location: "Emplacement du projet",
    locationPlaceholder: "Ville, pays ou adresse",
    budget: "Budget estimé",
    budgetPlaceholder: "Votre budget estimé",
    description: "Parlez-nous de votre projet",
    descriptionPlaceholder:
      "Décrivez votre projet, vos besoins, les dimensions, vos idées et toute information utile...",
    plans: "Plans architecturaux",
    plansDescription: "PDF, DWG ou DXF",
    images: "Images de référence",
    imagesDescription: "JPG, JPEG, PNG ou WEBP",
    chooseFiles: "Choisir des fichiers",
    noFiles: "Aucun fichier sélectionné",
    fileRules: "10 fichiers maximum · 20 Mo par fichier · 100 Mo au total",
    submit: "Envoyer le projet",
    submitting: "Envoi de votre projet...",
    uploading: "Téléversement des fichiers...",
    required: "Veuillez remplir tous les champs obligatoires.",
    invalidEmail: "Veuillez saisir une adresse e-mail valide.",
    tooManyFiles: "Vous pouvez envoyer 10 fichiers maximum.",
    fileTooLarge: "Chaque fichier doit faire 20 Mo maximum.",
    totalTooLarge:
      "La taille totale des fichiers ne doit pas dépasser 100 Mo.",
    invalidPlan:
      "Seuls les fichiers PDF, DWG et DXF sont acceptés pour les plans.",
    invalidImage:
      "Seules les images JPG, JPEG, PNG et WEBP sont acceptées.",
    uploadError:
      "Impossible de téléverser vos fichiers. Veuillez réessayer.",
    submitError: "Impossible d'envoyer votre projet. Veuillez réessayer.",
    successTitle: "Projet envoyé avec succès.",
    successText:
      "Merci d'avoir choisi Archi Pure. Notre équipe étudiera votre projet.",
    remove: "Supprimer",
  },

  ar: {
    eyebrow: "ARCHI PURE STUDIO",
    title: "ابدأ مشروعك.",
    intro: "أخبرنا عن رؤيتك، وسنتولى الباقي.",
    back: "رجوع",
    projectInfo: "معلومات المشروع",
    contactInfo: "معلومات الاتصال",
    serviceTitle: "اختر الخدمات المطلوبة",
    serviceHint: "يمكنك اختيار أكثر من خدمة.",
    serviceRequired: "يرجى اختيار خدمة واحدة على الأقل.",
    selectedServices: "الخدمات المختارة",
    filesTitle: "ملفات المشروع",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "رقم الهاتف",
    projectName: "اسم المشروع",
    projectType: "نوع المشروع",
    projectTypePlaceholder: "مثال: سكني، تجاري، شقة...",
    location: "موقع المشروع",
    locationPlaceholder: "المدينة أو البلد أو العنوان",
    budget: "الميزانية التقديرية",
    budgetPlaceholder: "الميزانية المتوقعة",
    description: "أخبرنا عن مشروعك",
    descriptionPlaceholder:
      "صف مشروعك ومتطلباتك وأبعاده وأفكارك وأي معلومات أخرى...",
    plans: "المخططات المعمارية",
    plansDescription: "PDF أو DWG أو DXF",
    images: "الصور المرجعية",
    imagesDescription: "JPG أو JPEG أو PNG أو WEBP",
    chooseFiles: "اختيار الملفات",
    noFiles: "لم يتم اختيار ملفات",
    fileRules:
      "10 ملفات كحد أقصى · 20 ميغابايت لكل ملف · 100 ميغابايت إجمالاً",
    submit: "إرسال المشروع",
    submitting: "جارٍ إرسال مشروعك...",
    uploading: "جارٍ رفع الملفات...",
    required: "يرجى ملء جميع الحقول المطلوبة.",
    invalidEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    tooManyFiles: "يمكنك إرسال 10 ملفات كحد أقصى.",
    fileTooLarge: "يجب ألا يتجاوز حجم الملف الواحد 20 ميغابايت.",
    totalTooLarge:
      "يجب ألا يتجاوز الحجم الإجمالي للملفات 100 ميغابايت.",
    invalidPlan: "يُسمح فقط بملفات PDF وDWG وDXF للمخططات.",
    invalidImage: "يُسمح فقط بصور JPG وJPEG وPNG وWEBP.",
    uploadError: "تعذر رفع الملفات. يرجى المحاولة مرة أخرى.",
    submitError: "تعذر إرسال المشروع. يرجى المحاولة مرة أخرى.",
    successTitle: "تم إرسال المشروع بنجاح.",
    successText:
      "شكراً لاختيارك Archi Pure. سيقوم فريقنا بمراجعة مشروعك.",
    remove: "حذف",
  },
};

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(0)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isServiceId(value: string): value is ServiceId {
  return services.some((service) => service.id === value);
}

export default function ProjectSubmission({
  language,
  onLanguageChange,
  initialService = "",
  onBack,
  onSuccess,
  onNavigate,
}: Props) {
  const t = translations[language];
  const rtl = language === "ar";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectType, setProjectType] = useState("");

  const [selectedServices, setSelectedServices] = useState<ServiceId[]>(
    isServiceId(initialService) ? [initialService] : []
  );

  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    setSelectedServices(
      isServiceId(initialService) ? [initialService] : []
    );
  }, [initialService]);

  const totalSize = useMemo(
    () => files.reduce((total, item) => total + item.file.size, 0),
    [files]
  );

  function toggleService(serviceId: ServiceId) {
    setSelectedServices((current) =>
      current.includes(serviceId)
        ? current.filter((item) => item !== serviceId)
        : [...current, serviceId]
    );

    setError("");
  }

  function addFiles(
    event: ChangeEvent<HTMLInputElement>,
    category: FileCategory
  ) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (!selected.length) return;

    setError("");

    const newFiles = selected.map((file) => ({ file, category }));
    const combined = [...files, ...newFiles];

    if (combined.length > MAX_FILES) {
      setError(t.tooManyFiles);
      return;
    }

    if (
      newFiles.some(
        ({ file }) => file.size <= 0 || file.size > MAX_FILE_SIZE
      )
    ) {
      setError(t.fileTooLarge);
      return;
    }

    if (
      combined.reduce((sum, item) => sum + item.file.size, 0) >
      MAX_TOTAL_SIZE
    ) {
      setError(t.totalTooLarge);
      return;
    }

    const invalidPlan = newFiles.some(
      ({ file, category: type }) =>
        type === "plans" &&
        !["pdf", "dwg", "dxf"].includes(
          file.name.split(".").pop()?.toLowerCase() ?? ""
        )
    );

    if (invalidPlan) {
      setError(t.invalidPlan);
      return;
    }

    const invalidImage = newFiles.some(
      ({ file, category: type }) =>
        type === "images" &&
        !["jpg", "jpeg", "png", "webp"].includes(
          file.name.split(".").pop()?.toLowerCase() ?? ""
        )
    );

    if (invalidImage) {
      setError(t.invalidImage);
      return;
    }

    setFiles(combined);
  }

  function removeFile(index: number) {
    setFiles((current) => current.filter((_, i) => i !== index));
    setError("");
  }

  async function uploadProjectFiles(userId: string) {
    const uploadedPaths: string[] = [];

    try {
      const uploadedFiles: {
        path: string;
        category: FileCategory;
        size: number;
      }[] = [];

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session?.access_token || session.user.id !== userId) {
        throw new Error("Your login session is invalid. Please log in again.");
      }

      for (const item of files) {
        // Ask the website server to authorize and prepare the upload.
        const prepareResponse = await fetch(
          `${API_BASE}/api/submit/upload`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              category: item.category,
              fileName: item.file.name,
            }),
          }
        );

        const prepared = await prepareResponse.json().catch(() => null);

        if (
          !prepareResponse.ok ||
          !prepared?.success ||
          !prepared?.path ||
          !prepared?.token
        ) {
          throw new Error(
            prepared?.error || "Could not prepare file upload."
          );
        }

        // Upload using the signed URL generated by the server.
        const { error: uploadError } = await supabase.storage
          .from("Project Files")
          .uploadToSignedUrl(
            prepared.path,
            prepared.token,
            item.file,
            {
              contentType: item.file.type || undefined,
            }
          );

        if (uploadError) throw uploadError;

        uploadedPaths.push(prepared.path);

        uploadedFiles.push({
          path: prepared.path,
          category: item.category,
          size: item.file.size,
        });
      }

      return uploadedFiles;
    } catch (uploadError) {
      if (uploadedPaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from("Project Files")
          .remove(uploadedPaths);

        if (cleanupError) {
          console.error("Upload cleanup error:", cleanupError);
        }
      }

      throw uploadError;
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !projectName.trim() ||
      !projectType.trim() ||
      !description.trim()
    ) {
      setError(t.required);
      return;
    }

    if (selectedServices.length === 0) {
      setError(t.serviceRequired);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.invalidEmail);
      return;
    }

    if (
      name.trim().length > 120 ||
      email.trim().length > 254 ||
      phone.trim().length > 40 ||
      projectName.trim().length > 120 ||
      projectType.trim().length > 80 ||
      location.trim().length > 200 ||
      budget.trim().length > 100 ||
      description.trim().length > 10000
    ) {
      setError(t.required);
      return;
    }

    if (files.length > MAX_FILES) {
      setError(t.tooManyFiles);
      return;
    }

    if (
      files.some(
        ({ file }) => file.size <= 0 || file.size > MAX_FILE_SIZE
      )
    ) {
      setError(t.fileTooLarge);
      return;
    }

    if (totalSize > MAX_TOTAL_SIZE) {
      setError(t.totalTooLarge);
      return;
    }

    setLoading(true);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (!session?.access_token || !session.user?.id) {
        throw new Error("Authentication required.");
      }

      setUploading(true);

      const uploadedFiles =
        files.length > 0
          ? await uploadProjectFiles(session.user.id)
          : [];

      setUploading(false);

      const payload = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        projectName: projectName.trim(),
        projectType: projectType.trim(),
        location: location.trim(),
        budget: budget.trim(),
        description: description.trim(),
        services: selectedServices,
        files: uploadedFiles,
      };

      const response = await fetch(`${API_BASE}/api/submit`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success || !result?.submissionId) {
        throw new Error(
          result?.error || result?.message || "Submission failed."
        );
      }

      setSuccess(true);
      onSuccess(result.submissionId);
    } catch (submitError) {
      console.error("Project submission error:", submitError);
      setUploading(false);
      const errorMessage =
        submitError instanceof Error
          ? submitError.message
          : typeof submitError === "string"
            ? submitError
            : submitError &&
                typeof submitError === "object" &&
                "message" in submitError &&
                typeof submitError.message === "string"
              ? submitError.message
              : t.submitError;

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="project-submission" dir={rtl ? "rtl" : "ltr"}>
      <div className="submission-topbar">
        <button
          type="button"
          className="submission-back"
          onClick={onBack}
          disabled={loading}
        >
          <span aria-hidden="true">{rtl ? "→" : "←"}</span>
          {t.back}
        </button>

        <a
          className="submission-brand"
          href="#"
          onClick={(event) => event.preventDefault()}
          aria-label="Archi Pure"
        >
          <img src={LOGO_PATH} alt="Archi Pure" />
        </a>

        <NotificationsBell language={language} onNavigate={onNavigate} />

        <select
          className="shared-language-select"
          value={language}
          onChange={(event) =>
            onLanguageChange(event.target.value as Language)
          }
          aria-label="Select language"
        >
          <option value="en">EN</option>
          <option value="fr">FR</option>
          <option value="ar">AR</option>
        </select>
      </div>

      <div className="submission-container">
        <header className="submission-heading">
          <span className="submission-eyebrow">{t.eyebrow}</span>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </header>

        {success ? (
          <section className="submission-success" role="status">
            <span className="submission-success-mark">✓</span>
            <h2>{t.successTitle}</h2>
            <p>{t.successText}</p>
          </section>
        ) : (
          <form className="submission-form" onSubmit={handleSubmit}>
            <section className="submission-section">
              <h2>{t.contactInfo}</h2>

              <div className="submission-grid">
                <label>
                  {t.name} <span>*</span>
                  <input
                    className="submission-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    maxLength={120}
                    autoComplete="name"
                    required
                    disabled={loading}
                  />
                </label>

                <label>
                  {t.email} <span>*</span>
                  <input
                    className="submission-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    maxLength={254}
                    autoComplete="email"
                    required
                    disabled={loading}
                  />
                </label>

                <label>
                  {t.phone} <span>*</span>
                  <input
                    className="submission-input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    maxLength={40}
                    autoComplete="tel"
                    required
                    disabled={loading}
                  />
                </label>
              </div>
            </section>

            <section className="submission-section">
              <h2>{t.projectInfo}</h2>

              <div className="submission-grid">
                <label>
                  {t.projectName} <span>*</span>
                  <input
                    className="submission-input"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    maxLength={120}
                    required
                    disabled={loading}
                  />
                </label>

                <label>
                  {t.projectType} <span>*</span>
                  <input
                    className="submission-input"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    placeholder={t.projectTypePlaceholder}
                    maxLength={80}
                    required
                    disabled={loading}
                  />
                </label>

                <label>
                  {t.location}
                  <input
                    className="submission-input"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={t.locationPlaceholder}
                    maxLength={200}
                    disabled={loading}
                  />
                </label>

                <label>
                  {t.budget}
                  <input
                    className="submission-input"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder={t.budgetPlaceholder}
                    maxLength={100}
                    disabled={loading}
                  />
                </label>

                <label className="submission-full-width">
                  {t.description} <span>*</span>
                  <textarea
                    className="submission-input"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.descriptionPlaceholder}
                    maxLength={10000}
                    rows={6}
                    required
                    disabled={loading}
                  />
                </label>
              </div>
            </section>

            <section className="submission-section">
              <h2>{t.serviceTitle}</h2>
              <p className="submission-service-hint">{t.serviceHint}</p>

              <div className="submission-service-grid">
                {services.map((service) => {
                  const checked = selectedServices.includes(service.id);

                  return (
                    <label
                      key={service.id}
                      className={`submission-service-option ${
                        checked ? "selected" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        value={service.id}
                        checked={checked}
                        onChange={() => toggleService(service.id)}
                        disabled={loading}
                      />

                      <span
                        className="submission-service-check"
                        aria-hidden="true"
                      >
                        {checked ? "✓" : ""}
                      </span>

                      <span className="submission-service-label">
                        {service.label[language]}
                      </span>
                    </label>
                  );
                })}
              </div>

              <p className="submission-selected-count" aria-live="polite">
                {t.selectedServices}: {selectedServices.length}/4
              </p>
            </section>

            <section className="submission-section">
              <h2>{t.filesTitle}</h2>

              <div className="submission-upload-grid">
                <div className="submission-upload-card">
                  <strong>{t.plans}</strong>
                  <p>{t.plansDescription}</p>

                  <label className="submission-file-button">
                    {t.chooseFiles}
                    <input
                      type="file"
                      accept=".pdf,.dwg,.dxf"
                      multiple
                      onChange={(e) => addFiles(e, "plans")}
                      disabled={loading}
                    />
                  </label>
                </div>

                <div className="submission-upload-card">
                  <strong>{t.images}</strong>
                  <p>{t.imagesDescription}</p>

                  <label className="submission-file-button">
                    {t.chooseFiles}
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      multiple
                      onChange={(e) => addFiles(e, "images")}
                      disabled={loading}
                    />
                  </label>
                </div>
              </div>

              <p className="submission-file-rules">{t.fileRules}</p>

              {files.length === 0 ? (
                <p className="submission-no-files">{t.noFiles}</p>
              ) : (
                <div className="submission-file-list">
                  {files.map((item, index) => (
                    <div
                      className="submission-file-row"
                      key={`${item.file.name}-${index}`}
                    >
                      <div>
                        <strong>{item.file.name}</strong>
                        <small>
                          {item.category === "plans" ? t.plans : t.images}
                          {" · "}
                          {formatFileSize(item.file.size)}
                        </small>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        disabled={loading}
                      >
                        {t.remove}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="submission-total">
                {files.length}/10 · {formatFileSize(totalSize)} / 100 MB
              </p>
            </section>

            {error && (
              <div className="submission-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="submission-submit"
              disabled={loading || selectedServices.length === 0}
            >
              {loading
                ? uploading
                  ? t.uploading
                  : t.submitting
                : t.submit}

              {!loading && <span aria-hidden="true">↗</span>}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
