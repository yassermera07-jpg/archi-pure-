"use client";

import ProjectChat from "../dashboard/ProjectChat";
import PortfolioManager from "./PortfolioManager";
import NotificationsBell from "../components/NotificationsBell";
import ProjectActivityTimeline from "../components/ProjectActivityTimeline";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Project = {
  id: string;
  project_name: string | null;
  full_name: string;
  email: string;
  phone: string | null;
  status: string;
  created_at: string;
  project_details: Record<string, any> | null;
  file_paths: string[] | null;
  deliverable_paths: string[] | null;
};

type Notification = {
  message: string;
  type: "success" | "error";
};

type Analytics = {
  website_visits: number;
  unique_visitors: number;
  apk_downloads: number;
  app_installations: number;
  registered_accounts: number;
};

type AnalyticsBreakdown = {
  name: string;
  visits: number;
};

type WeeklyMetrics = {
  website_visits: number;
  unique_visitors: number;
  apk_downloads: number;
  app_installations: number;
  new_accounts: number;
  new_requests: number;
  status_changes: number;
  deliverables: number;
};

type WeeklyAnalytics = {
  week_start: string;
  week_end: string;
  previous_week_start: string;
  previous_week_end: string;
  current: WeeklyMetrics;
  previous: WeeklyMetrics;
  daily: {
    date: string;
    visits: number;
    unique_visitors: number;
    new_requests: number;
    status_changes: number;
    deliverables: number;
  }[];
};

type AudienceAnalytics = {
  week_start: string;
  new_visitors: number;
  returning_visitors: number;
  countries: AnalyticsBreakdown[];
  cities: AnalyticsBreakdown[];
  traffic_sources: AnalyticsBreakdown[];
  devices: AnalyticsBreakdown[];
  browsers: AnalyticsBreakdown[];
};

const statusLabels: Record<string, string> = {
  new: "New Request",
  approved: "Approved",
  in_progress: "In Progress",
  design_review: "Design Review",
  revisions: "Revisions",
  completed: "Completed",
  delivered: "Delivered",
};

const serviceLabels: Record<string, string> = {
  "3d_modelling": "3D Modelling",
  interior_rendering: "Interior Rendering",
  exterior_rendering: "Exterior Rendering",
  animation: "Animation",
};

export default function AdminPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [weeklyAnalytics, setWeeklyAnalytics] = useState<WeeklyAnalytics | null>(null);
  const [audienceAnalytics, setAudienceAnalytics] = useState<AudienceAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState<Notification | null>(null);
  const [updatingProject, setUpdatingProject] = useState<string | null>(null);
  const [highlightedProjectId, setHighlightedProjectId] = useState<string | null>(
    null
  );

  const [selectedFiles, setSelectedFiles] = useState<
    Record<string, File | null>
  >({});

  const [uploadingProject, setUploadingProject] = useState<string | null>(
    null
  );

  useEffect(() => {
    async function loadProjects() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session) {
          router.replace("/login");
          return;
        }

        const response = await fetch("/api/admin", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
          cache: "no-store",
        });

        const result = await response.json();

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(result.error || "Unable to load projects.");
        }

        setProjects(result.projects || []);
        setAnalytics(result.analytics || null);
        setWeeklyAnalytics(result.weeklyAnalytics || null);
        setAudienceAnalytics(result.audienceAnalytics || null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, [router]);

  useEffect(() => {
    if (loading || error || projects.length === 0) return;

    const params = new URLSearchParams(window.location.search);
    const projectId = params.get("openProject");

    if (!projectId) return;

    const projectExists = projects.some(
      (project) => project.id === projectId
    );

    if (!projectExists) return;

    setHighlightedProjectId(projectId);

    const scrollTimer = window.setTimeout(() => {
      const projectElement = document.getElementById(
        `project-${projectId}`
      );

      if (projectElement) {
        projectElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }

      const updatedUrl = new URL(window.location.href);
      updatedUrl.searchParams.delete("openProject");

      window.history.replaceState(
        window.history.state,
        "",
        `${updatedUrl.pathname}${updatedUrl.search}${updatedUrl.hash}`
      );
    }, 300);

    const highlightTimer = window.setTimeout(() => {
      setHighlightedProjectId(null);
    }, 6000);

    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(highlightTimer);
    };
  }, [loading, error, projects]);

  function showNotification(message: string, type: "success" | "error") {
    setNotification({ message, type });

    window.setTimeout(() => {
      setNotification(null);
    }, 3500);
  }

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  async function updateProjectStatus(
    projectId: string,
    newStatus: string
  ) {
    try {
      setUpdatingProject(projectId);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/admin", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          projectId,
          status: newStatus,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Status update failed.");
      }

      setProjects((currentProjects) =>
        currentProjects.map((project) =>
          project.id === projectId
            ? { ...project, status: newStatus }
            : project
        )
      );

      showNotification(
        "Project status updated successfully.",
        "success"
      );
    } catch (err) {
      showNotification(
        err instanceof Error ? err.message : "Something went wrong.",
        "error"
      );
    } finally {
      setUpdatingProject(null);
    }
  }

  async function uploadDeliverable(projectId: string) {
    const file = selectedFiles[projectId];

    if (!file) {
      showNotification("Please select a file first.", "error");
      return;
    }

    if (file.size === 0 || file.size > 20 * 1024 * 1024) {
      showNotification("The file must be smaller than 20 MB.", "error");
      return;
    }

    try {
      setUploadingProject(projectId);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const formData = new FormData();
      formData.append("projectId", projectId);
      formData.append("file", file);

      const response = await fetch("/api/admin", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "File upload failed.");
      }

      setProjects((currentProjects) =>
        currentProjects.map((project) =>
          project.id === projectId
            ? {
                ...project,
                deliverable_paths: result.deliverable_paths || [
                  ...(project.deliverable_paths || []),
                  result.filePath,
                ],
              }
            : project
        )
      );

      setSelectedFiles((current) => ({
        ...current,
        [projectId]: null,
      }));

      const input = document.getElementById(
        `deliverable-${projectId}`
      ) as HTMLInputElement | null;

      if (input) {
        input.value = "";
      }

      showNotification(
        "Deliverable uploaded successfully.",
        "success"
      );
    } catch (err) {
      showNotification(
        err instanceof Error ? err.message : "File upload failed.",
        "error"
      );
    } finally {
      setUploadingProject(null);
    }
  }

  async function handleFileAction(
    projectId: string,
    filePath: string,
    download: boolean
  ) {
    const newTab = download
      ? null
      : window.open("about:blank", "_blank");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        newTab?.close();
        router.replace("/login");
        return;
      }

      const response = await fetch("/api/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          projectId,
          filePath,
          download,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.signedUrl) {
        throw new Error(
          result.error || "Unable to access this file."
        );
      }

      if (download) {
        window.location.href = result.signedUrl;
      } else if (newTab) {
        newTab.location.href = result.signedUrl;
      } else {
        throw new Error(
          "Your browser blocked the new tab. Please allow pop-ups."
        );
      }
    } catch (err) {
      newTab?.close();

      showNotification(
        err instanceof Error
          ? err.message
          : "Unable to access file.",
        "error"
      );
    }
  }

  const activeProjects = projects.filter(
    (project) =>
      !["completed", "delivered"].includes(project.status)
  );

  const completedProjects = projects.filter((project) =>
    ["completed", "delivered"].includes(project.status)
  );

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function getFileName(filePath: string) {
    return filePath.split("/").pop() || "Unnamed file";
  }

  function getExtension(fileName: string) {
    return fileName.includes(".")
      ? fileName.split(".").pop()?.toUpperCase()
      : "FILE";
  }

  function getRequestedServices(details: Record<string, any>) {
    const services = details.services;

    if (!Array.isArray(services)) return [];

    return services
      .filter((service): service is string => typeof service === "string")
      .map((service) => serviceLabels[service] || service.replace(/_/g, " "));
  }

  return (
    <main className="admin-page">
      {notification && (
        <div
          className={`admin-notification ${notification.type}`}
          role="status"
          aria-live="polite"
        >
          <span className="notification-icon">
            {notification.type === "success" ? "✓" : "!"}
          </span>

          <span className="notification-message">
            {notification.message}
          </span>

          <button
            onClick={() => setNotification(null)}
            aria-label="Close notification"
          >
            ×
          </button>
        </div>
      )}

      <header className="admin-header">
        <a href="/" className="admin-logo">
          <img src="/archi-pure-logo.jpg.png" alt="Archi Pure" />
        </a>

        <div className="header-right">
          <span className="admin-label">ADMINISTRATION</span>

          <NotificationsBell />

          <button onClick={logout} className="logout-button">
            Log out
          </button>
        </div>
      </header>

      <section className="admin-content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">ARCHI PURE / MANAGEMENT</p>
            <h1>Admin Dashboard</h1>
            <p className="subtitle">
              Manage client requests and follow every project.
            </p>
          </div>

          <button
            className="refresh-button"
            onClick={() => window.location.reload()}
          >
            ↻ Refresh
          </button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <span>Total Projects</span>
            <strong>{projects.length}</strong>
            <small>All client submissions</small>
          </div>

          <div className="stat-card">
            <span>Active Projects</span>
            <strong>{activeProjects.length}</strong>
            <small>Currently being processed</small>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <strong>{completedProjects.length}</strong>
            <small>Finished projects</small>
          </div>

          <div className="stat-card">
            <span>New Requests</span>
            <strong>
              {projects.filter((p) => p.status === "new").length}
            </strong>
            <small>Waiting for review</small>
          </div>
        </div>

        <section className="analytics-section">
          <div className="analytics-section-heading">
            <div>
              <p className="eyebrow">ARCHI PURE / INSIGHTS</p>
              <h2>Website Analytics</h2>
            </div>
            <span className="analytics-period">Lifetime performance</span>
          </div>

          <div className="analytics-overview-grid">
            {([
              { label: "Website visits", value: analytics?.website_visits ?? 0 },
              { label: "Unique visitors", value: analytics?.unique_visitors ?? 0 },
              { label: "APK downloads", value: analytics?.apk_downloads ?? 0 },
              { label: "App installations", value: analytics?.app_installations ?? 0 },
              { label: "Registered accounts", value: analytics?.registered_accounts ?? 0 },
            ]).map((item) => (
              <article className="analytics-overview-card" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value.toLocaleString()}</strong>
              </article>
            ))}
          </div>

          <div className="analytics-panel">
            <div className="analytics-panel-heading">
              <div>
                <p className="eyebrow">WEEKLY REPORT</p>
                <h3>Weekly Performance</h3>
              </div>
              {weeklyAnalytics && (
                <span className="analytics-date">
                  {weeklyAnalytics.week_start} — {weeklyAnalytics.week_end}
                </span>
              )}
            </div>

            {weeklyAnalytics ? (
              <>
                <div className="weekly-metrics-grid">
                  {([
                    { label: "Website visits", key: "website_visits" },
                    { label: "Unique visitors", key: "unique_visitors" },
                    { label: "New accounts", key: "new_accounts" },
                    { label: "Project requests", key: "new_requests" },
                    { label: "Status changes", key: "status_changes" },
                    { label: "Deliverables", key: "deliverables" },
                  ] as const).map((metric) => {
                    const current = weeklyAnalytics.current[metric.key];
                    const previous = weeklyAnalytics.previous[metric.key];
                    const change = previous === 0
                      ? null
                      : Math.round(((current - previous) / previous) * 100);

                    return (
                      <article className="weekly-metric-card" key={metric.key}>
                        <span>{metric.label}</span>
                        <strong>{current.toLocaleString()}</strong>
                        <div className="weekly-metric-comparison">
                          <span>Previous week: {previous.toLocaleString()}</span>
                          <span className={
                            change === null
                              ? "neutral"
                              : change > 0
                                ? "positive"
                                : change < 0
                                  ? "negative"
                                  : "neutral"
                          }>
                            {change === null
                              ? "No previous baseline"
                              : `${change > 0 ? "+" : ""}${change}%`}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="analytics-daily-panel">
                  <h4>Daily Activity</h4>
                  {(() => {
                    const maxValue = Math.max(
                      1,
                      ...weeklyAnalytics.daily.map((day) =>
                        Math.max(day.visits, day.new_requests)
                      )
                    );

                    return (
                      <div className="analytics-daily-chart">
                        {weeklyAnalytics.daily.map((day) => (
                          <div className="analytics-daily-column" key={day.date}>
                            <div className="analytics-daily-bars">
                              <div
                                className="analytics-daily-bar visits"
                                style={{ height: `${(day.visits / maxValue) * 100}%` }}
                                title={`Visits: ${day.visits}`}
                              />
                              <div
                                className="analytics-daily-bar requests"
                                style={{ height: `${(day.new_requests / maxValue) * 100}%` }}
                                title={`Project requests: ${day.new_requests}`}
                              />
                            </div>
                            <span>{day.date.slice(5)}</span>
                            <small>{day.visits + day.new_requests}</small>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                  <div className="analytics-chart-legend">
                    <span><i className="visits" />Website visits</span>
                    <span><i className="requests" />Project requests</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="analytics-empty">Weekly analytics are not available yet.</p>
            )}
          </div>

          <div className="analytics-panel audience-panel">
            <div className="analytics-panel-heading">
              <div>
                <p className="eyebrow">VISITOR PROFILE</p>
                <h3>Audience Insights</h3>
              </div>
            </div>

            {audienceAnalytics ? (
              <>
                <div className="audience-summary-grid">
                  <article>
                    <span>New visitors</span>
                    <strong>{audienceAnalytics.new_visitors.toLocaleString()}</strong>
                  </article>
                  <article>
                    <span>Returning visitors</span>
                    <strong>{audienceAnalytics.returning_visitors.toLocaleString()}</strong>
                  </article>
                </div>

                <div className="audience-breakdown-grid">
                  {([
                    { title: "Countries", items: audienceAnalytics.countries },
                    { title: "Cities", items: audienceAnalytics.cities },
                    { title: "Traffic sources", items: audienceAnalytics.traffic_sources },
                    { title: "Devices", items: audienceAnalytics.devices },
                    { title: "Browsers", items: audienceAnalytics.browsers },
                  ]).map((group) => (
                    <article className="audience-breakdown-card" key={group.title}>
                      <h4>{group.title}</h4>
                      {group.items.length > 0 ? (
                        group.items.slice(0, 6).map((item) => (
                          <div className="audience-breakdown-row" key={item.name}>
                            <span title={item.name}>{item.name}</span>
                            <strong>{item.visits.toLocaleString()}</strong>
                          </div>
                        ))
                      ) : (
                        <p>No data yet</p>
                      )}
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <p className="analytics-empty">
                Audience data will appear when website visits are recorded.
              </p>
            )}
          </div>
        </section>
        <PortfolioManager />

        <div className="projects-heading">
          <div>
            <p className="eyebrow">CLIENT OVERVIEW</p>
            <h2>Project Submissions</h2>
          </div>

          <span className="project-count">
            {projects.length} PROJECTS
          </span>
        </div>

        {loading ? (
          <div className="message">
            Loading project submissions...
          </div>
        ) : error ? (
          <div className="message error-message">{error}</div>
        ) : projects.length === 0 ? (
          <div className="message">
            <h3>No projects yet</h3>
            <p>New client submissions will appear here.</p>
          </div>
        ) : (
          <div className="projects-list">
            {projects.map((project) => {
              const details = project.project_details || {};
              const clientFiles = project.file_paths || [];
              const deliverables = project.deliverable_paths || [];
              const requestedServices = getRequestedServices(details);

              const isHighlighted =
                highlightedProjectId === project.id;

              return (
                <article
                  id={`project-${project.id}`}
                  className={`project-card ${
                    isHighlighted ? "project-card-highlighted" : ""
                  }`}
                  key={project.id}
                >
                  <div className="project-top">
                    <div>
                      <span className="project-date">
                        {formatDate(project.created_at)}
                      </span>

                      <h3>
                        {project.project_name || project.full_name || "Untitled Project"}
                      </h3>

                      <p className="client-email">
                        {project.full_name} · {project.email}
                      </p>
                    </div>

                    <div className="status-control">
                      <span className={`status status-${project.status}`}>
                        {statusLabels[project.status] || project.status}
                      </span>

                      <select
                        value={project.status}
                        disabled={updatingProject === project.id}
                        onChange={(event) =>
                          updateProjectStatus(
                            project.id,
                            event.target.value
                          )
                        }
                        className="status-select"
                        aria-label={`Update status for ${project.full_name}`}
                      >
                        <option value="new">New Request</option>
                        <option value="approved">Approved</option>
                        <option value="in_progress">In Progress</option>
                        <option value="design_review">Design Review</option>
                        <option value="revisions">Revisions</option>
                        <option value="completed">Completed</option>
                        <option value="delivered">Delivered</option>
                      </select>

                      {updatingProject === project.id && (
                        <small className="updating-label">
                          Saving...
                        </small>
                      )}
                    </div>
                  </div>

                  <div className="project-details">
                    <div>
                      <span>PROJECT TYPE</span>
                      <strong>
                        {details.projectType || "Not specified"}
                      </strong>
                    </div>

                    <div>
                      <span>LOCATION</span>
                      <strong>
                        {details.location || "Not specified"}
                      </strong>
                    </div>

                    <div>
                      <span>BUDGET</span>
                      <strong>
                        {details.budget || "Not specified"}
                      </strong>
                    </div>

                    <div>
                      <span>PHONE</span>
                      <strong>
                        {project.phone || "Not provided"}
                      </strong>
                    </div>
                  </div>

                  {/* SERVICES REQUESTED */}
                  <div className="services-requested">
                    <span className="services-heading">
                      SERVICES REQUESTED
                    </span>

                    {requestedServices.length > 0 ? (
                      <div className="services-list">
                        {requestedServices.map((service, index) => (
                          <span className="service-tag" key={`${service}-${index}`}>
                            <span className="service-check">✓</span>
                            {service}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="no-services">
                        No services recorded.
                      </p>
                    )}
                  </div>

                  {details.description && (
                    <div className="project-description">
                      <span>PROJECT DESCRIPTION</span>
                      <p>{details.description}</p>
                    </div>
                  )}

                  {clientFiles.length > 0 && (
                    <div className="project-files">
                      <div className="files-heading">
                        <span>UPLOADED PROJECT FILES</span>
                        <small>{clientFiles.length} FILE(S)</small>
                      </div>

                      <div className="files-list">
                        {clientFiles.map((filePath) => {
                          const fileName = getFileName(filePath);
                          const extension = getExtension(fileName);

                          return (
                            <div className="file-item" key={filePath}>
                              <div className="file-info">
                                <span className="file-icon">↗</span>
                                <div>
                                  <strong>{fileName}</strong>
                                  <small>{extension} FILE</small>
                                </div>
                              </div>

                              <div className="file-actions">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleFileAction(
                                      project.id,
                                      filePath,
                                      false
                                    )
                                  }
                                >
                                  View
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleFileAction(
                                      project.id,
                                      filePath,
                                      true
                                    )
                                  }
                                >
                                  Download
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="deliverables-section">
                    <div className="files-heading">
                      <span>PROJECT DELIVERABLES</span>
                      <small>{deliverables.length} FILE(S)</small>
                    </div>

                    <p className="deliverables-description">
                      Upload previews, renders, designs, or final project
                      files. These files will be made available to this
                      client in their dashboard.
                    </p>

                    <div className="upload-controls">
                      <input
                        id={`deliverable-${project.id}`}
                        type="file"
                        className="deliverable-input"
                        accept="*/*"
                        onChange={(event) => {
                          const file = event.target.files?.[0] || null;

                          setSelectedFiles((current) => ({
                            ...current,
                            [project.id]: file,
                          }));
                        }}
                        disabled={uploadingProject === project.id}
                      />

                      <button
                        type="button"
                        className="upload-button"
                        onClick={() => uploadDeliverable(project.id)}
                        disabled={
                          !selectedFiles[project.id] ||
                          uploadingProject === project.id
                        }
                      >
                        {uploadingProject === project.id
                          ? "Uploading..."
                          : "Upload Deliverable"}
                      </button>
                    </div>

                    <small className="upload-hint">
                      Maximum file size: 20 MB.
                    </small>

                    {deliverables.length > 0 && (
                      <div className="files-list deliverables-list">
                        {deliverables.map((filePath) => {
                          const fileName = getFileName(filePath);
                          const extension = getExtension(fileName);

                          return (
                            <div className="file-item" key={filePath}>
                              <div className="file-info">
                                <span className="file-icon">◆</span>
                                <div>
                                  <strong>{fileName}</strong>
                                  <small>{extension} · DELIVERABLE</small>
                                </div>
                              </div>

                              <div className="file-actions">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleFileAction(
                                      project.id,
                                      filePath,
                                      false
                                    )
                                  }
                                >
                                  View
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleFileAction(
                                      project.id,
                                      filePath,
                                      true
                                    )
                                  }
                                >
                                  Download
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <ProjectActivityTimeline
                    projectId={project.id}
                    language="en"
                  />

                  <div className="project-bottom">
                    <span>
                      {clientFiles.length} client file(s) ·{" "}
                      {deliverables.length} deliverable(s)
                    </span>

                    <span className="project-id">
                      ID: {project.id.slice(0, 8)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {!loading && !error && projects.length > 0 && (
        <ProjectChat projects={projects} language="en" />
      )}

      <footer className="admin-footer">
        <span>ARCHI PURE</span>
        <p>Architecture · 3D · Visualization</p>
      </footer>

      <style jsx>{`
        .admin-page {
          min-height: 100vh;
          background: #f5f4f0;
          color: #242521;
          font-family: "DM Sans", sans-serif;
        }

        .admin-header {
          height: 90px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #dedbd3;
          background: #f5f4f0;
        }

        .admin-logo img {
          width: 145px;
          height: auto;
          display: block;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 28px;
        }

        .admin-label,
        .eyebrow {
          font-size: 10px;
          letter-spacing: 2px;
          color: #b69b70;
          font-weight: 700;
        }

        button {
          font-family: inherit;
          cursor: pointer;
        }

        .logout-button,
        .refresh-button {
          border: 1px solid #dedbd3;
          background: transparent;
          color: #242521;
          padding: 11px 19px;
          font-size: 12px;
          transition: 0.2s ease;
        }

        .logout-button:hover,
        .refresh-button:hover {
          background: #242521;
          color: #fff;
        }

        .admin-content {
          max-width: 1250px;
          width: 86%;
          margin: 0 auto;
          padding: 75px 0 100px;
        }

        .page-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 20px;
          margin-bottom: 45px;
        }

        h1,
        h2,
        h3 {
          font-family: "Manrope", sans-serif;
        }

        h1 {
          font-size: clamp(34px, 5vw, 54px);
          font-weight: 600;
          letter-spacing: -2px;
          margin: 13px 0;
        }

        .subtitle {
          color: #77766f;
          font-size: 14px;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 17px;
          margin-bottom: 75px;
        }

        .stat-card {
          background: #ebe9e2;
          padding: 27px 24px;
          min-height: 145px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .stat-card span {
          font-size: 12px;
          color: #77766f;
        }

        .stat-card strong {
          font-family: "Manrope", sans-serif;
          font-size: 35px;
          font-weight: 600;
        }

        .stat-card small {
          color: #77766f;
          font-size: 11px;
        }

        .projects-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          border-bottom: 1px solid #dedbd3;
          padding-bottom: 22px;
          margin-bottom: 25px;
        }

        .projects-heading h2 {
          font-size: 27px;
          font-weight: 600;
          margin: 10px 0 0;
        }

        .project-count {
          font-size: 10px;
          letter-spacing: 1.5px;
          color: #77766f;
        }

        .projects-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .project-card {
          background: #fff;
          border: 1px solid #dedbd3;
          padding: 28px;
          scroll-margin-top: 30px;
          transition: border-color 0.3s ease, box-shadow 0.3s ease;
        }

        .project-card-highlighted {
          border-color: #b69b70;
          box-shadow: 0 0 0 3px rgba(182, 155, 112, 0.22);
          animation: projectHighlight 1.5s ease-in-out 2;
        }

        @keyframes projectHighlight {
          0% {
            box-shadow: 0 0 0 0 rgba(182, 155, 112, 0.1);
          }

          50% {
            box-shadow: 0 0 0 5px rgba(182, 155, 112, 0.3);
          }

          100% {
            box-shadow: 0 0 0 3px rgba(182, 155, 112, 0.22);
          }
        }

        .project-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
        }

        .project-date {
          font-size: 10px;
          color: #77766f;
        }

        .project-top h3 {
          font-size: 21px;
          font-weight: 600;
          margin: 9px 0 4px;
        }

        .client-email {
          font-size: 12px;
          color: #77766f;
          margin: 0;
        }

        .status-control {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 10px;
        }

        .status-select {
          min-width: 155px;
          padding: 10px 12px;
          border: 1px solid #dedbd3;
          background: #f5f4f0;
          color: #242521;
          font-family: "DM Sans", sans-serif;
          font-size: 11px;
          outline: none;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .status-select:focus,
        .status-select:hover {
          border-color: #b69b70;
        }

        .status-select:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .updating-label {
          font-size: 10px;
          color: #77766f;
        }

        .status {
          padding: 8px 12px;
          font-size: 10px;
          background: #ebe9e2;
          color: #242521;
          white-space: nowrap;
        }

        .status-new {
          background: #f4eadb;
          color: #8a673d;
        }

        .status-completed,
        .status-delivered {
          background: #e5eee5;
          color: #426b48;
        }

        .project-details {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          padding: 25px 0;
          margin-top: 20px;
          border-top: 1px solid #dedbd3;
          border-bottom: 1px solid #dedbd3;
        }

        .project-details div {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .project-details span,
        .project-description span {
          font-size: 9px;
          letter-spacing: 1.3px;
          color: #77766f;
        }

        .project-details strong {
          font-size: 12px;
          font-weight: 600;
          overflow-wrap: anywhere;
        }

        /* SERVICES REQUESTED */

        .services-requested {
          padding: 23px 0;
          border-bottom: 1px solid #dedbd3;
        }

        .services-heading {
          display: block;
          font-size: 9px;
          letter-spacing: 1.3px;
          color: #77766f;
          margin-bottom: 14px;
        }

        .services-list {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .service-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 13px;
          background: #ebe9e2;
          border: 1px solid #dedbd3;
          color: #242521;
          font-size: 11px;
          font-weight: 600;
        }

        .service-check {
          color: #b69b70;
          font-size: 13px;
          font-weight: 700;
        }

        .no-services {
          color: #77766f;
          font-size: 12px;
          margin: 0;
        }

        .project-description {
          padding-top: 22px;
        }

        .project-description p {
          color: #77766f;
          font-size: 13px;
          line-height: 1.8;
          margin-bottom: 0;
        }

        .project-files {
          padding: 24px 0 5px;
          border-bottom: 1px solid #dedbd3;
        }

        .files-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          gap: 10px;
        }

        .files-heading span {
          font-size: 9px;
          letter-spacing: 1.3px;
          color: #77766f;
        }

        .files-heading small {
          font-size: 10px;
          color: #77766f;
        }

        .files-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 20px;
        }

        .file-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 14px;
          background: #f5f4f0;
          border: 1px solid #dedbd3;
        }

        .file-info {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .file-icon {
          color: #b69b70;
          font-size: 20px;
        }

        .file-info div {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
        }

        .file-info strong {
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .file-info small {
          font-size: 9px;
          color: #77766f;
          letter-spacing: 1px;
        }

        .file-actions {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }

        .file-actions button {
          padding: 9px 13px;
          background: transparent;
          border: 1px solid #b69b70;
          color: #242521;
          font-size: 10px;
          transition: 0.2s ease;
        }

        .file-actions button:hover {
          background: #b69b70;
          color: #ffffff;
        }

        .deliverables-section {
          padding: 25px 0 5px;
          border-bottom: 1px solid #dedbd3;
        }

        .deliverables-description {
          color: #77766f;
          font-size: 12px;
          line-height: 1.8;
          margin: 0 0 18px;
          max-width: 650px;
        }

        .upload-controls {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
        }

        .deliverable-input {
          max-width: 100%;
          font-family: "DM Sans", sans-serif;
          font-size: 11px;
          color: #77766f;
        }

        .deliverable-input::file-selector-button {
          padding: 10px 14px;
          margin-right: 10px;
          border: 1px solid #dedbd3;
          background: #f5f4f0;
          color: #242521;
          font-family: "DM Sans", sans-serif;
          font-size: 11px;
          cursor: pointer;
        }

        .deliverable-input::file-selector-button:hover {
          border-color: #b69b70;
        }

        .upload-button {
          padding: 11px 17px;
          border: 1px solid #b69b70;
          background: #b69b70;
          color: #ffffff;
          font-size: 11px;
          transition: 0.2s ease;
        }

        .upload-button:hover:not(:disabled) {
          background: #242521;
          border-color: #242521;
        }

        .upload-button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        .upload-hint {
          display: block;
          margin-top: 10px;
          color: #77766f;
          font-size: 10px;
        }

        .deliverables-list {
          margin-top: 20px;
        }

        .project-bottom {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          margin-top: 22px;
          color: #77766f;
          font-size: 10px;
        }

        .project-id {
          letter-spacing: 1px;
        }

        .message {
          padding: 55px 25px;
          text-align: center;
          background: #ebe9e2;
          color: #77766f;
          font-size: 13px;
        }

        .message h3 {
          color: #242521;
          font-size: 20px;
        }

        .error-message {
          color: #a33b32;
        }

        .admin-footer {
          padding: 35px 7%;
          border-top: 1px solid #dedbd3;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #77766f;
          font-size: 11px;
        }

        .admin-footer span {
          color: #b69b70;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .admin-notification {
          position: fixed;
          top: 25px;
          right: 25px;
          z-index: 1000;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 17px 20px;
          background: #ffffff;
          border: 1px solid #dedbd3;
          border-left: 3px solid #b69b70;
          box-shadow: 0 8px 30px rgba(36, 37, 33, 0.08);
          color: #242521;
          font-family: "DM Sans", sans-serif;
          font-size: 12px;
          animation: notificationIn 0.3s ease;
        }

        .admin-notification.success {
          border-left-color: #8b9b78;
        }

        .admin-notification.error {
          border-left-color: #b45d50;
        }

        .notification-icon {
          color: #b69b70;
          font-size: 17px;
          font-weight: 700;
        }

        .admin-notification.error .notification-icon {
          color: #b45d50;
        }

        .notification-message {
          line-height: 1.5;
        }

        .admin-notification button {
          border: none;
          background: transparent;
          color: #77766f;
          font-size: 20px;
          cursor: pointer;
          margin-left: 8px;
          padding: 0 3px;
        }

        .admin-notification button:hover {
          color: #242521;
        }

        @keyframes notificationIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 800px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .project-details {
            grid-template-columns: repeat(2, 1fr);
          }

          .admin-content {
            width: 90%;
            padding-top: 50px;
          }
        }

        @media (max-width: 500px) {
          .admin-header {
            height: 75px;
            padding: 0 5%;
          }

          .admin-logo img {
            width: 115px;
          }

          .admin-label {
            display: none;
          }

          .page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .stats-grid {
            gap: 10px;
          }

          .stat-card {
            padding: 18px;
          }

          .project-card {
            padding: 19px;
          }

          .project-top {
            flex-direction: column;
          }

          .status-control {
            align-items: flex-start;
          }

          .projects-heading h2 {
            font-size: 21px;
          }

          .admin-footer {
            flex-direction: column;
            gap: 10px;
          }

          .admin-notification {
            left: 15px;
            right: 15px;
            top: 15px;
          }

          .file-item {
            align-items: flex-start;
            flex-direction: column;
          }

          .file-actions {
            width: 100%;
          }

          .upload-controls {
            align-items: flex-start;
            flex-direction: column;
          }

          .upload-button {
            width: 100%;
          }
        }

        /* WEBSITE ANALYTICS */

        .analytics-section {
          margin-bottom: 75px;
        }

        .analytics-section-heading,
        .analytics-panel-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
        }

        .analytics-section-heading {
          margin-bottom: 22px;
        }

        .analytics-section-heading h2,
        .analytics-panel-heading h3 {
          margin: 7px 0 0;
          color: #242521;
          font-family: Manrope, sans-serif;
          font-weight: 500;
        }

        .analytics-section-heading h2 {
          font-size: 25px;
        }

        .analytics-panel-heading h3 {
          font-size: 21px;
        }

        .analytics-period,
        .analytics-date {
          color: #77766f;
          font-size: 11px;
        }

        .analytics-overview-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
        }

        .analytics-overview-card,
        .weekly-metric-card,
        .audience-summary-grid article,
        .audience-breakdown-card {
          min-width: 0;
          padding: 19px;
          border: 1px solid #dedbd3;
          background: rgba(255,255,255,.38);
        }

        .analytics-overview-card span,
        .weekly-metric-card > span,
        .audience-summary-grid article > span {
          display: block;
          color: #77766f;
          font-size: 11px;
        }

        .analytics-overview-card strong,
        .weekly-metric-card > strong,
        .audience-summary-grid article > strong {
          display: block;
          margin-top: 12px;
          color: #242521;
          font-family: Manrope, sans-serif;
          font-size: 29px;
          font-weight: 500;
          letter-spacing: -.04em;
        }

        .analytics-panel {
          margin-top: 22px;
          padding: 27px;
          border: 1px solid #dedbd3;
          background: rgba(255,255,255,.38);
        }

        .analytics-panel-heading {
          margin-bottom: 22px;
        }

        .weekly-metrics-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
        }

        .weekly-metric-comparison {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 7px;
          margin-top: 13px;
          color: #77766f;
          font-size: 10px;
        }

        .weekly-metric-comparison .positive {
          color: #527b5b;
        }

        .weekly-metric-comparison .negative {
          color: #a45e51;
        }

        .weekly-metric-comparison .neutral {
          color: #77766f;
        }

        .analytics-daily-panel {
          margin-top: 28px;
          padding-top: 23px;
          border-top: 1px solid #dedbd3;
        }

        .analytics-daily-panel h4,
        .audience-breakdown-card h4 {
          margin: 0 0 20px;
          color: #242521;
          font-size: 14px;
          font-weight: 500;
        }

        .analytics-daily-chart {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 12px;
          min-height: 155px;
        }

        .analytics-daily-column {
          display: flex;
          min-width: 0;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          color: #77766f;
          font-size: 10px;
        }

        .analytics-daily-bars {
          display: flex;
          width: 100%;
          height: 105px;
          align-items: flex-end;
          justify-content: center;
          gap: 4px;
          border-bottom: 1px solid #dedbd3;
        }

        .analytics-daily-bar {
          width: min(18px, 38%);
          border-radius: 3px 3px 0 0;
        }

        .analytics-daily-bar.visits,
        .analytics-chart-legend i.visits {
          background: #b69b70;
        }

        .analytics-daily-bar.requests,
        .analytics-chart-legend i.requests {
          background: #242521;
        }

        .analytics-daily-column small {
          font-size: 9px;
        }

        .analytics-chart-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 18px;
          margin-top: 18px;
          color: #77766f;
          font-size: 10px;
        }

        .analytics-chart-legend span {
          display: inline-flex;
          align-items: center;
          gap: 7px;
        }

        .analytics-chart-legend i {
          width: 8px;
          height: 8px;
          border-radius: 2px;
        }

        .audience-summary-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
        }

        .audience-breakdown-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 12px;
          margin-top: 14px;
        }

        .audience-breakdown-card h4 {
          margin-bottom: 14px;
        }

        .audience-breakdown-row {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 9px 0;
          border-top: 1px solid #dedbd3;
          color: #77766f;
          font-size: 11px;
        }

        .audience-breakdown-row span {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .audience-breakdown-row strong {
          color: #242521;
          font-weight: 500;
        }

        .audience-breakdown-card > p,
        .analytics-empty {
          color: #77766f;
          font-size: 12px;
          line-height: 1.7;
        }

        @media (max-width: 1000px) {
          .analytics-overview-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .audience-breakdown-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 800px) {
          .weekly-metrics-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 500px) {
          .analytics-section-heading,
          .analytics-panel-heading {
            align-items: flex-start;
            flex-direction: column;
            gap: 8px;
          }

          .analytics-overview-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 9px;
          }

          .analytics-overview-card,
          .weekly-metric-card,
          .audience-summary-grid article {
            padding: 14px;
          }

          .analytics-overview-card strong,
          .weekly-metric-card > strong,
          .audience-summary-grid article > strong {
            font-size: 23px;
          }

          .analytics-panel {
            padding: 17px;
          }

          .weekly-metrics-grid {
            gap: 8px;
          }

          .weekly-metric-comparison {
            flex-direction: column;
            font-size: 9px;
          }

          .analytics-daily-chart {
            gap: 5px;
            min-height: 135px;
          }

          .analytics-daily-bars {
            height: 85px;
          }

          .analytics-daily-column {
            font-size: 8px;
          }

          .audience-breakdown-grid {
            grid-template-columns: 1fr;
          }

          .audience-summary-grid {
            gap: 8px;
          }
        }
      `}</style>
    </main>
  );
}