import { useState, type FormEvent } from "react";
import { supabase } from "./supabase";
import "./MobilePortfolioManager.css";

type Language = "en" | "fr" | "ar";
type Category = "interior" | "exterior" | "competitions" | "animations";

const copy = {
  en: {
    title: "Portfolio Manager",
    subtitle: "Publish projects to the website and mobile app.",
    add: "Add portfolio project",
    category: "Category",
    interior: "Interior",
    exterior: "Exterior",
    competitions: "Competitions",
    animations: "Animations",
    source: "Text language",
    titleLabel: "Project title",
    description: "Project description",
    images: "Project images",
    video: "YouTube video URL",
    publish: "Publish project",
    publishing: "Translating and publishing...",
    success: "Project published successfully.",
    error: "Could not publish the project.",
    required: "Please complete the required fields.",
    imageHelp: "Select multiple images. Maximum 20 MB per image.",
    videoHelp: "Paste the YouTube link for this animation.",
  },
  fr: {
    title: "Gestion du portfolio",
    subtitle: "Publiez vos projets sur le site et l'application mobile.",
    add: "Ajouter un projet",
    category: "Catégorie",
    interior: "Intérieur",
    exterior: "Extérieur",
    competitions: "Concours",
    animations: "Animations",
    source: "Langue du texte",
    titleLabel: "Titre du projet",
    description: "Description du projet",
    images: "Images du projet",
    video: "Lien vidéo YouTube",
    publish: "Publier le projet",
    publishing: "Traduction et publication...",
    success: "Projet publié avec succès.",
    error: "Impossible de publier le projet.",
    required: "Veuillez remplir les champs obligatoires.",
    imageHelp: "Sélectionnez plusieurs images. Maximum 20 Mo par image.",
    videoHelp: "Collez le lien YouTube de cette animation.",
  },
  ar: {
    title: "إدارة معرض الأعمال",
    subtitle: "انشر مشاريعك على الموقع وتطبيق الهاتف.",
    add: "إضافة مشروع",
    category: "الفئة",
    interior: "تصميم داخلي",
    exterior: "تصميم خارجي",
    competitions: "المسابقات",
    animations: "الرسوم المتحركة",
    source: "لغة النص",
    titleLabel: "عنوان المشروع",
    description: "وصف المشروع",
    images: "صور المشروع",
    video: "رابط فيديو YouTube",
    publish: "نشر المشروع",
    publishing: "جارٍ الترجمة والنشر...",
    success: "تم نشر المشروع بنجاح.",
    error: "تعذر نشر المشروع.",
    required: "يرجى إكمال الحقول المطلوبة.",
    imageHelp: "يمكنك اختيار عدة صور. الحد الأقصى 20 ميغابايت للصورة.",
    videoHelp: "أدخل رابط YouTube الخاص بهذا الفيديو.",
  },
};

const MAX_IMAGE_SIZE = 20 * 1024 * 1024;

async function translateText(
  value: string,
  source: Language,
  target: Language
): Promise<string> {
  if (!value.trim() || source === target) return value;

  const params = new URLSearchParams({
    q: value,
    langpair: `${source}|${target}`,
  });

  const response = await fetch(
    `https://api.mymemory.translated.net/get?${params.toString()}`
  );

  if (!response.ok) throw new Error("Translation service unavailable.");

  const result = await response.json();

  if (
    result.responseStatus !== 200 ||
    !result.responseData?.translatedText
  ) {
    throw new Error("Translation failed.");
  }

  return result.responseData.translatedText;
}

async function translateAll(
  value: string,
  source: Language
): Promise<Record<Language, string>> {
  const languages: Language[] = ["en", "fr", "ar"];
  const output = {} as Record<Language, string>;

  output[source] = value.trim();

  await Promise.all(
    languages
      .filter((language) => language !== source)
      .map(async (language) => {
        try {
          output[language] = await translateText(
            value,
            source,
            language
          );
        } catch (error) {
          console.warn(`Translation to ${language} failed:`, error);
          output[language] = value.trim();
        }
      })
  );

  return output;
}

export default function MobilePortfolioManager({
  language,
}: {
  language: Language;
}) {
  const t = copy[language];
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<Category>("interior");
  const [sourceLanguage, setSourceLanguage] = useState<Language>("en");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState("");
  const [messageError, setMessageError] = useState(false);

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (
      !projectTitle.trim() ||
      (category === "animations"
        ? !videoUrl.trim()
        : files.length === 0)
    ) {
      setMessage(t.required);
      setMessageError(true);
      return;
    }

    if (files.some((file) => file.size > MAX_IMAGE_SIZE)) {
      setMessage(t.error + " " + t.imageHelp);
      setMessageError(true);
      return;
    }

    if (
      category === "animations" &&
      !/(youtube\.com|youtu\.be)/i.test(videoUrl)
    ) {
      setMessage(t.error);
      setMessageError(true);
      return;
    }

    setPublishing(true);

    let projectId: string | null = null;
    const uploadedPaths: string[] = [];

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("No authenticated admin session.");
      }

      const [translatedTitle, translatedDescription] = await Promise.all([
        translateAll(projectTitle, sourceLanguage),
        translateAll(projectDescription, sourceLanguage),
      ]);

      const id = crypto.randomUUID();
      projectId = id;

      const slugBase = projectTitle
        .trim()
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 55) || "portfolio-project";

      const { error: projectError } = await supabase
        .from("portfolio_projects")
        .insert({
          id,
          slug: `${slugBase}-${id.slice(0, 8)}`,
          category,
          title: translatedTitle,
          description: translatedDescription,
          featured: false,
          published: true,
          sort_order: 0,
          created_by: userData.user.id,
        });

      if (projectError) throw projectError;

      const mediaRows: Array<Record<string, unknown>> = [];

      if (category === "animations") {
        mediaRows.push({
          project_id: id,
          media_type: "video",
          external_url: videoUrl.trim(),
          alt_text: translatedTitle,
          sort_order: 0,
        });
      } else {
        for (const [index, file] of files.entries()) {
          const safeName = file.name
            .normalize("NFKD")
            .replace(/[^a-zA-Z0-9._-]/g, "-");

          const path = `${id}/${Date.now()}-${index}-${safeName}`;

          const { error: uploadError } = await supabase.storage
            .from("portfolio-images")
            .upload(path, file, {
              cacheControl: "31536000",
              upsert: false,
              contentType: file.type,
            });

          if (uploadError) throw uploadError;

          uploadedPaths.push(path);

          mediaRows.push({
            project_id: id,
            media_type: "image",
            storage_path: path,
            alt_text: translatedTitle,
            sort_order: index,
          });
        }
      }

      const { error: mediaError } = await supabase
        .from("portfolio_media")
        .insert(mediaRows);

      if (mediaError) throw mediaError;

      setProjectTitle("");
      setProjectDescription("");
      setVideoUrl("");
      setFiles([]);

      const fileInput = document.getElementById(
        "mobile-portfolio-files"
      ) as HTMLInputElement | null;

      if (fileInput) fileInput.value = "";

      setMessage(t.success);
      setMessageError(false);
    } catch (error) {
      if (uploadedPaths.length > 0) {
        await supabase.storage
          .from("portfolio-images")
          .remove(uploadedPaths);
      }

      if (projectId) {
        await supabase
          .from("portfolio_projects")
          .delete()
          .eq("id", projectId);
      }

      console.error("Portfolio publishing error:", error);
      setMessage(t.error);
      setMessageError(true);
    } finally {
      setPublishing(false);
    }
  }

  return (
    <section
      className="mobile-portfolio-manager"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      <div className="mobile-portfolio-heading">
        <div>
          <span className="admin-eyebrow">ARCHI PURE</span>
          <h2>{t.title}</h2>
          <p>{t.subtitle}</p>
        </div>

        <button
          type="button"
          className="mobile-portfolio-toggle"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "−" : "+"} {t.add}
        </button>
      </div>

      {open && (
        <form className="mobile-portfolio-form" onSubmit={handlePublish}>
          <label>
            {t.category}
            <select
              value={category}
              onChange={(event) =>
                setCategory(event.target.value as Category)
              }
            >
              <option value="interior">{t.interior}</option>
              <option value="exterior">{t.exterior}</option>
              <option value="competitions">{t.competitions}</option>
              <option value="animations">{t.animations}</option>
            </select>
          </label>

          <label>
            {t.source}
            <select
              value={sourceLanguage}
              onChange={(event) =>
                setSourceLanguage(event.target.value as Language)
              }
            >
              <option value="en">English</option>
              <option value="fr">Français</option>
              <option value="ar">العربية</option>
            </select>
          </label>

          <label>
            {t.titleLabel}
            <input
              value={projectTitle}
              onChange={(event) => setProjectTitle(event.target.value)}
              required
            />
          </label>

          <label>
            {t.description}
            <textarea
              value={projectDescription}
              onChange={(event) =>
                setProjectDescription(event.target.value)
              }
            />
          </label>

          {category === "animations" ? (
            <label>
              {t.video}
              <input
                type="url"
                value={videoUrl}
                onChange={(event) => setVideoUrl(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                required
              />
              <small>{t.videoHelp}</small>
            </label>
          ) : (
            <div className="portfolio-upload-field">
  <span className="portfolio-upload-label">{t.images}</span>

  <input
    id="mobile-portfolio-files"
    className="portfolio-file-input"
    type="file"
    accept="image/jpeg,image/png,image/webp,image/gif"
    multiple
    onChange={(event) =>
      setFiles(Array.from(event.target.files || []))
    }
    required
  />

  <label
    htmlFor="mobile-portfolio-files"
    className="portfolio-custom-upload"
  >
    <span>＋</span>
    <span>{t.images}</span>
  </label>

  <small>{t.imageHelp}</small>
</div>
          )}

          <button
            type="submit"
            className="mobile-portfolio-publish"
            disabled={publishing}
          >
            {publishing ? t.publishing : t.publish}
          </button>

          {message && (
            <p
              className={
                messageError
                  ? "mobile-portfolio-error"
                  : "mobile-portfolio-success"
              }
              role="status"
            >
              {message}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
