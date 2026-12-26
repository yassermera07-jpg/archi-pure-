
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";

type Language = "en" | "fr" | "ar";

type NotificationRecord = {
  id: string;
  created_at?: string;
  read_at?: string | null;
  title?: string;
  subject?: string;
  message?: string;
  body?: string;
  content?: string;
  type?: string;
  link?: string;
  data?: Record<string, unknown> | null;
  [key: string]: unknown;
};

type Props = {
  language: Language;
  onNavigate?: (link: string) => void;
};

const API_BASE = "https://archi-pure.vercel.app";

const labels = {
  en: {
    notifications: "Notifications",
    empty: "You're all caught up.",
    loading: "Loading notifications...",
    error: "Unable to load notifications.",
    retry: "Try again",
    markRead: "Mark as read",
    unread: "unread",
    notification: "Notification",
  },
  fr: {
    notifications: "Notifications",
    empty: "Vous êtes à jour.",
    loading: "Chargement des notifications...",
    error: "Impossible de charger les notifications.",
    retry: "Réessayer",
    markRead: "Marquer comme lu",
    unread: "non lues",
    notification: "Notification",
  },
  ar: {
    notifications: "?????????",
    empty: "?? ???? ??????? ?????.",
    loading: "???? ????? ?????????...",
    error: "???? ????? ?????????.",
    retry: "????? ????????",
    markRead: "????? ??????",
    unread: "??? ?????",
    notification: "?????",
  },
};

function getNotificationTitle(
  item: NotificationRecord,
  fallback: string
) {
  return (
    item.title ||
    item.subject ||
    (typeof item.data?.title === "string" ? item.data.title : "") ||
    item.type ||
    fallback
  );
}

function getNotificationMessage(item: NotificationRecord) {
  return (
    item.message ||
    item.body ||
    item.content ||
    (typeof item.data?.message === "string"
      ? item.data.message
      : "") ||
    ""
  );
}

function formatNotificationDate(
  value: string | undefined,
  language: Language
) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat(
    language === "ar"
      ? "ar"
      : language === "fr"
        ? "fr-FR"
        : "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(date);
}

function BellIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M18 8.5C18 5.19 15.31 2.5 12 2.5S6 5.19 6 8.5c0 7-2.5 7.5-2.5 9h17c0-1.5-2.5-2-2.5-9Z"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20.5a2.5 2.5 0 0 0 5 0"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function NotificationsBell({ language, onNavigate }: Props) {
  const t = labels[language];
  const rtl = language === "ar";

  const [notifications, setNotifications] = useState<
    NotificationRecord[]
  >([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(
    (item) => !item.read_at
  ).length;

  const loadNotifications = useCallback(async () => {
    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const token = session?.access_token;

      if (!token) {
        setNotifications([]);
        setError(false);
        return;
      }

      setLoading(true);
      setError(false);

      const response = await fetch(
        `${API_BASE}/api/notifications`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Notification request failed: ${response.status}`
        );
      }

      const result = await response.json();

      const records =
        result?.notifications ??
        result?.data?.notifications ??
        (Array.isArray(result?.data) ? result.data : null);

      if (!Array.isArray(records)) {
        throw new Error("Unexpected notifications API response.");
      }

      setNotifications(records);
    } catch (err) {
      console.error("Notification loading error:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications();

    const interval = window.setInterval(() => {
      void loadNotifications();
    }, 30000);

    return () => window.clearInterval(interval);
  }, [loadNotifications]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        panelRef.current &&
        !panelRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function markAsRead(item: NotificationRecord) {
    if (item.read_at || markingId === item.id) return;

    setMarkingId(item.id);

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      const token = session?.access_token;

      if (!token) {
        throw new Error("No active session.");
      }

      const response = await fetch(
        `${API_BASE}/api/notifications`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            notificationId: item.id,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          `Unable to mark notification as read: ${response.status}`
        );
      }

      const result = await response.json();

      const readAt =
        result?.notification?.read_at ||
        new Date().toISOString();

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === item.id
            ? { ...notification, read_at: readAt }
            : notification
        )
      );
    } catch (err) {
      console.error("Mark notification as read error:", err);
    } finally {
      setMarkingId(null);
    }
  }

  return (
    <div
      ref={panelRef}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
      }}
    >
      <button
        type="button"
        className="notification-bell-button"
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);

          if (nextOpen) {
            void loadNotifications();
          }
        }}
        aria-label={`${t.notifications}${
          unreadCount ? `, ${unreadCount} ${t.unread}` : ""
        }`}
        aria-expanded={open}
        title={t.notifications}
        style={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: "38px",
          height: "38px",
          padding: 0,
          border: 0,
          borderRadius: 0,
          outlineOffset: "3px",
          background: "transparent",
          color: "#242521",
          cursor: "pointer",
          transition: "color 160ms ease, opacity 160ms ease",
        }}
      >
        <BellIcon />

        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              top: "5px",
              right: "5px",
              width: "7px",
              height: "7px",
              borderRadius: "50%",
              background: "#b69b70",
              border: "1px solid #f5f4f0",
            }}
          />
        )}
      </button>

      {open && (
        <section
          dir={rtl ? "rtl" : "ltr"}
          aria-label={t.notifications}
          style={{
            position: "fixed",
            top: "76px",
            left: "max(16px, env(safe-area-inset-left))",
            right: "max(16px, env(safe-area-inset-right))",
            zIndex: 10000,
            width: "auto",
            maxWidth: "360px",
            marginLeft: "auto",
            maxHeight: "min(420px, calc(100dvh - 100px))",
            overflowY: "auto",
            overscrollBehavior: "contain",
            boxSizing: "border-box",
            background: "#fff",
            border: "1px solid #dedbd3",
            boxShadow: "0 10px 28px rgba(36,37,33,0.10)",
            color: "#242521",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "13px 15px",
              borderBottom: "1px solid #dedbd3",
            }}
          >
            <strong
              style={{
                fontSize: "12px",
                fontWeight: 600,
                letterSpacing: "0.04em",
              }}
            >
              {t.notifications}
            </strong>

            {unreadCount > 0 && (
              <span
                style={{
                  fontSize: "10px",
                  color: "#8c704b",
                }}
              >
                {unreadCount} {t.unread}
              </span>
            )}
          </div>

          {loading && notifications.length === 0 ? (
            <p
              style={{
                padding: "18px 15px",
                margin: 0,
                fontSize: "12px",
                color: "#77766f",
              }}
            >
              {t.loading}
            </p>
          ) : error && notifications.length === 0 ? (
            <div
              style={{
                padding: "18px 15px",
                fontSize: "12px",
                color: "#77766f",
              }}
            >
              <p style={{ margin: "0 0 10px" }}>{t.error}</p>
              <button
                type="button"
                onClick={() => void loadNotifications()}
                style={{
                  padding: 0,
                  border: 0,
                  background: "transparent",
                  color: "#8c704b",
                  fontSize: "11px",
                  cursor: "pointer",
                }}
              >
                {t.retry}
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <p
              style={{
                padding: "18px 15px",
                margin: 0,
                fontSize: "12px",
                color: "#77766f",
              }}
            >
              {t.empty}
            </p>
          ) : (
            notifications.map((item) => (
              <article
                key={item.id}
                style={{
                  padding: "12px 15px",
                  borderBottom: "1px solid #eeeae2",
                  borderLeft: item.read_at ? "3px solid transparent" : "3px solid #b69b70",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "9px",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      flex: "0 0 6px",
                      width: "6px",
                      height: "6px",
                      marginTop: "5px",
                      borderRadius: "50%",
                      background: item.read_at ? "#dedbd3" : "#b69b70",
                    }}
                  />

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <strong
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: item.read_at ? 500 : 700,
                        overflowWrap: "anywhere",
                      }}
                    >
                      {getNotificationTitle(item, t.notification)}
                    </strong>

                    {getNotificationMessage(item) && (
                      <p
                        style={{
                          margin: "5px 0",
                          fontSize: "11px",
                          lineHeight: 1.5,
                          color: item.read_at ? "#aaa69c" : "#77766f",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {getNotificationMessage(item)}
                      </p>
                    )}

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        marginTop: "7px",
                        flexWrap: "wrap",
                      }}
                    >
                      {item.link && onNavigate && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              const target = new URL(item.link!, API_BASE);
                              if (
                                target.origin !== API_BASE ||
                                !["/dashboard", "/admin"].includes(target.pathname)
                              ) return;
                              const projectId =
                                target.searchParams.get("openProject") ||
                                target.searchParams.get("openChat");

                              const destination = target.searchParams.has("openChat")
                                ? "openChat"
                                : "openProject";
                              await markAsRead(item);
                              setOpen(false);
                              onNavigate(`${target.pathname}?${destination}=${encodeURIComponent(projectId!)}`);
                            } catch (error) {
                              console.error("Invalid notification link:", error);
                            }
                          }}
                          style={{
                            padding: 0,
                            border: 0,
                            background: "transparent",
                            color: "#8c704b",
                            fontSize: "10px",
                            cursor: "pointer",
                            fontWeight: item.read_at ? 500 : 700,
                          }}
                        >
                          {language === "fr" ? "Ouvrir le projet" : language === "ar" ? "??? ???????" : "Open project"}
                        </button>
                      )}
                      <small
                        style={{
                          color: "#99958b",
                          fontSize: "10px",
                        }}
                      >
                        {formatNotificationDate(item.created_at, language)}
                      </small>

                      {!item.read_at && (
                        <button
                          type="button"
                          onClick={() => void markAsRead(item)}
                          disabled={markingId === item.id}
                          style={{
                            padding: 0,
                            border: 0,
                            background: "transparent",
                            color: "#8c704b",
                            fontSize: "10px",
                            cursor: "pointer",
                          }}
                        >
                          {markingId === item.id ? "…" : t.markRead}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  );
}
