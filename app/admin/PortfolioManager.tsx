"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Category = "interior" | "exterior" | "competitions" | "animations";

type PortfolioProject = {
  id: string;
  slug: string;
  category: Category;
  title: Record<string, string>;
  description: Record<string, string>;
  featured: boolean;
  published: boolean;
  sort_order: number;
};

type PortfolioMedia = {
  id: string;
  project_id: string;
  media_type: "image" | "video";
  storage_path: string | null;
  external_url: string | null;
  sort_order: number;
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  border: "1px solid #dedbd3",
  background: "#fff",
  color: "#242521",
  font: "12px 'DM Sans', sans-serif",
  boxSizing: "border-box",
};

const buttonStyle: React.CSSProperties = {
  padding: "11px 16px",
  border: "1px solid #b69b70",
  background: "#b69b70",
  color: "#fff",
  font: "11px 'DM Sans', sans-serif",
  cursor: "pointer",
};

const secondaryButtonStyle: React.CSSProperties = {
  ...buttonStyle,
  background: "transparent",
  color: "#242521",
};

function makeSlug(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function PortfolioManager() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [media, setMedia] = useState<Record<string, PortfolioMedia[]>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [titleEn, setTitleEn] = useState("");
  const [titleFr, setTitleFr] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionFr, setDescriptionFr] = useState("");
  const [descriptionAr, setDescriptionAr] = useState("");
  const [category, setCategory] = useState<Category>("interior");
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState(0);

  const loadPortfolio = useCallback(async () => {
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase
      .from("portfolio_projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(`Unable to load portfolio: ${error.message}`);
      setLoading(false);
      return;
    }

    const loadedProjects = (data || []) as PortfolioProject[];
    setProjects(loadedProjects);

    if (loadedProjects.length) {
      const { data: mediaData, error: mediaError } = await supabase
        .from("portfolio_media")
        .select("*")
        .in(
          "project_id",
          loadedProjects.map((project) => project.id)
        )
        .order("sort_order", { ascending: true });

      if (mediaError) {
        setMessage(`Projects loaded, but media could not be loaded: ${mediaError.message}`);
      } else {
        const grouped: Record<string, PortfolioMedia[]> = {};

        for (const item of (mediaData || []) as PortfolioMedia[]) {
          if (!grouped[item.project_id]) grouped[item.project_id] = [];
          grouped[item.project_id].push(item);
        }

        setMedia(grouped);
      }
    } else {
      setMedia({});
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  function resetForm() {
    setEditingId(null);
    setTitleEn("");
    setTitleFr("");
    setTitleAr("");
    setDescriptionEn("");
    setDescriptionFr("");
    setDescriptionAr("");
    setCategory("interior");
    setFeatured(false);
    setPublished(true);
    setSortOrder(0);
  }

  function startEditing(project: PortfolioProject) {
    setEditingId(project.id);
    setTitleEn(project.title?.en || "");
    setTitleFr(project.title?.fr || "");
    setTitleAr(project.title?.ar || "");
    setDescriptionEn(project.description?.en || "");
    setDescriptionFr(project.description?.fr || "");
    setDescriptionAr(project.description?.ar || "");
    setCategory(project.category);
    setFeatured(project.featured);
    setPublished(project.published);
    setSortOrder(project.sort_order || 0);

    document
      .getElementById("portfolio-editor")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function saveProject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!titleEn.trim()) {
      setMessage("Please enter an English project title.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) throw new Error("Your session has expired. Please sign in again.");

      const projectData = {
        slug: makeSlug(titleEn),
        category,
        title: {
          en: titleEn.trim(),
          fr: titleFr.trim(),
          ar: titleAr.trim(),
        },
        description: {
          en: descriptionEn.trim(),
          fr: descriptionFr.trim(),
          ar: descriptionAr.trim(),
        },
        featured,
        published,
        sort_order: sortOrder,
        ...(!editingId ? { created_by: session.user.id } : {}),
      };

      const result = editingId
        ? await supabase
            .from("portfolio_projects")
            .update(projectData)
            .eq("id", editingId)
        : await supabase
            .from("portfolio_projects")
            .insert(projectData);

      if (result.error) throw result.error;

      setMessage(editingId ? "Project updated successfully." : "Project added successfully.");
      resetForm();
      await loadPortfolio();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save project.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadImages(projectId: string, files: FileList | null) {
    if (!files?.length) return;

    const selected = Array.from(files);

    if (selected.some((file) => !file.type.startsWith("image/"))) {
      setMessage("Please select image files only.");
      return;
    }

    if (selected.some((file) => file.size > 20 * 1024 * 1024)) {
      setMessage("Each image must be smaller than 20 MB.");
      return;
    }

    try {
      setUploading(projectId);
      setMessage("");

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) throw new Error("Please sign in again.");

      for (const file of selected) {
        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${projectId}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("portfolio-images")
          .upload(path, file, { upsert: false });

        if (uploadError) throw uploadError;

        const { error: insertError } = await supabase
          .from("portfolio_media")
          .insert({
            project_id: projectId,
            media_type: "image",
            storage_path: path,
            external_url: null,
            sort_order: (media[projectId]?.length || 0) + 1,
            alt_text: {
              en: file.name,
              fr: file.name,
              ar: file.name,
            },
          });

        if (insertError) {
          await supabase.storage.from("portfolio-images").remove([path]);
          throw insertError;
        }
      }

      setMessage("Images uploaded successfully.");
      await loadPortfolio();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(null);
    }
  }

  async function addVideo(projectId: string) {
    const url = window.prompt("Paste the video URL (YouTube or Vimeo):");
    if (!url?.trim()) return;

    try {
      const { error } = await supabase.from("portfolio_media").insert({
        project_id: projectId,
        media_type: "video",
        storage_path: null,
        external_url: url.trim(),
        sort_order: (media[projectId]?.length || 0) + 1,
      });

      if (error) throw error;

      setMessage("Video added successfully.");
      await loadPortfolio();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to add video.");
    }
  }

  async function deleteMedia(item: PortfolioMedia) {
    if (!window.confirm("Delete this portfolio media?")) return;

    try {
      if (item.storage_path) {
        const { error: storageError } = await supabase.storage
          .from("portfolio-images")
          .remove([item.storage_path]);

        if (storageError) throw storageError;
      }

      const { error } = await supabase
        .from("portfolio_media")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      setMessage("Media deleted.");
      await loadPortfolio();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to delete media.");
    }
  }

  async function deleteProject(project: PortfolioProject) {
    if (!window.confirm(`Delete "${project.title?.en || project.slug}" and all its portfolio media?`)) {
      return;
    }

    try {
      const projectMedia = media[project.id] || [];
      const paths = projectMedia
        .map((item) => item.storage_path)
        .filter((path): path is string => Boolean(path));

      if (paths.length) {
        const { error: storageError } = await supabase.storage
          .from("portfolio-images")
          .remove(paths);

        if (storageError) throw storageError;
      }

      const { error } = await supabase
        .from("portfolio_projects")
        .delete()
        .eq("id", project.id);

      if (error) throw error;

      if (editingId === project.id) resetForm();

      setMessage("Portfolio project deleted.");
      await loadPortfolio();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to delete project.");
    }
  }

  function getMediaUrl(item: PortfolioMedia) {
    if (!item.storage_path) return item.external_url || "";

    return supabase.storage
      .from("portfolio-images")
      .getPublicUrl(item.storage_path).data.publicUrl;
  }

  return (
    <section style={{ marginBottom: 75 }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        gap: 15,
        borderBottom: "1px solid #dedbd3",
        paddingBottom: 22,
        marginBottom: 25,
      }}>
        <div>
          <p style={{ color: "#b69b70", fontSize: 10, letterSpacing: 2, fontWeight: 700 }}>
            ARCHI PURE CONTENT
          </p>
          <h2 style={{ color: "#242521", font: "600 27px Manrope, sans-serif", margin: "10px 0 0" }}>
            Portfolio Management
          </h2>
          <p style={{ color: "#77766f", fontSize: 12 }}>
            Changes here will use the shared portfolio database.
          </p>
        </div>
        <button type="button" style={secondaryButtonStyle} onClick={() => void loadPortfolio()}>
          Refresh
        </button>
      </div>

      {message && (
        <p style={{
          padding: 14,
          background: "#ebe9e2",
          color: "#242521",
          fontSize: 12,
          lineHeight: 1.6,
        }}>
          {message}
        </p>
      )}

      <div
        id="portfolio-editor"
        style={{
          background: "#fff",
          border: "1px solid #dedbd3",
          padding: 25,
          marginBottom: 25,
        }}
      >
        <h3 style={{ margin: "0 0 20px", color: "#242521", font: "600 19px Manrope, sans-serif" }}>
          {editingId ? "Edit portfolio project" : "Add a portfolio project"}
        </h3>

        <form onSubmit={saveProject}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 15 }}>
            <label style={{ color: "#77766f", fontSize: 11 }}>
              English title *
              <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} style={{ ...inputStyle, marginTop: 7 }} />
            </label>
            <label style={{ color: "#77766f", fontSize: 11 }}>
              French title
              <input value={titleFr} onChange={(e) => setTitleFr(e.target.value)} style={{ ...inputStyle, marginTop: 7 }} />
            </label>
            <label style={{ color: "#77766f", fontSize: 11 }}>
              Arabic title
              <input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} dir="rtl" style={{ ...inputStyle, marginTop: 7 }} />
            </label>
            <label style={{ color: "#77766f", fontSize: 11 }}>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value as Category)} style={{ ...inputStyle, marginTop: 7 }}>
                <option value="interior">Interior</option>
                <option value="exterior">Exterior</option>
                <option value="competitions">Competitions</option>
                <option value="animations">Animations</option>
              </select>
            </label>
            <label style={{ color: "#77766f", fontSize: 11 }}>
              Sort order
              <input type="number" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} style={{ ...inputStyle, marginTop: 7 }} />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 15, marginTop: 15 }}>
            <label style={{ color: "#77766f", fontSize: 11 }}>
              English description
              <textarea value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} rows={3} style={{ ...inputStyle, marginTop: 7, resize: "vertical" }} />
            </label>
            <label style={{ color: "#77766f", fontSize: 11 }}>
              French description
              <textarea value={descriptionFr} onChange={(e) => setDescriptionFr(e.target.value)} rows={3} style={{ ...inputStyle, marginTop: 7, resize: "vertical" }} />
            </label>
            <label style={{ color: "#77766f", fontSize: 11 }}>
              Arabic description
              <textarea value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} rows={3} dir="rtl" style={{ ...inputStyle, marginTop: 7, resize: "vertical" }} />
            </label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 22, margin: "20px 0", color: "#242521", fontSize: 12 }}>
            <label><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> Featured project</label>
            <label><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} /> Published on website and app</label>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button disabled={saving} type="submit" style={{ ...buttonStyle, opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving..." : editingId ? "Save changes" : "Add project"}
            </button>
            {editingId && (
              <button type="button" style={secondaryButtonStyle} onClick={resetForm}>
                Cancel editing
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h3 style={{ color: "#242521", font: "600 19px Manrope, sans-serif" }}>
          Existing portfolio projects
        </h3>
        <span style={{ color: "#77766f", fontSize: 10, letterSpacing: 1 }}>
          {projects.length} PROJECTS
        </span>
      </div>

      {loading ? (
        <p style={{ color: "#77766f", padding: 25 }}>Loading portfolio...</p>
      ) : projects.length === 0 ? (
        <p style={{ color: "#77766f", padding: 25, background: "#ebe9e2", fontSize: 12 }}>
          No portfolio projects yet. Add your first project above.
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
          {projects.map((project) => (
            <article key={project.id} style={{ border: "1px solid #dedbd3", background: "#fff", padding: 22 }}>
              <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 15 }}>
                <div>
                  <p style={{ color: "#b69b70", fontSize: 9, letterSpacing: 1.5, textTransform: "uppercase" }}>
                    {project.category}
                  </p>
                  <h4 style={{ color: "#242521", font: "600 17px Manrope, sans-serif", margin: "6px 0" }}>
                    {project.title?.en || project.slug}
                  </h4>
                  <p style={{ color: "#77766f", fontSize: 11 }}>
                    {project.published ? "Published" : "Draft"} · {project.featured ? "Featured" : "Standard"} · Order {project.sort_order}
                  </p>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                  <button type="button" style={secondaryButtonStyle} onClick={() => startEditing(project)}>Edit</button>
                  <button type="button" style={secondaryButtonStyle} onClick={() => void deleteProject(project)}>Delete</button>
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 15 }}>
                {(media[project.id] || []).map((item) => (
                  <div key={item.id} style={{ width: 115, border: "1px solid #dedbd3", padding: 5 }}>
                    {item.media_type === "image" ? (
                      <img
                        src={getMediaUrl(item)}
                        alt=""
                        style={{ width: "100%", height: 85, objectFit: "cover", display: "block" }}
                      />
                    ) : (
                      <div style={{ height: 85, display: "grid", placeItems: "center", background: "#ebe9e2", fontSize: 11 }}>
                        VIDEO
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => void deleteMedia(item)}
                      style={{ ...secondaryButtonStyle, width: "100%", padding: "7px 4px", marginTop: 5, fontSize: 9 }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
                <label style={{ ...secondaryButtonStyle, display: "inline-block" }}>
                  {uploading === project.id ? "Uploading..." : "Add images"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    multiple
                    disabled={uploading === project.id}
                    onChange={(e) => {
                      void uploadImages(project.id, e.target.files);
                      e.currentTarget.value = "";
                    }}
                    style={{ display: "none" }}
                  />
                </label>
                <button type="button" style={secondaryButtonStyle} onClick={() => void addVideo(project.id)}>
                  Add video URL
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}