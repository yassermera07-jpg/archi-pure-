
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";

type Notification = {
  id: string;
  project_id: string | null;
  title: string;
  message: string;
  type: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function NotificationsBell() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [newNotificationIds, setNewNotificationIds] = useState<Set<string>>(
    new Set()
  );

  const notificationsRef = useRef<Notification[]>([]);
  const initializedRef = useRef(false);
  const timers = useRef<Map<string, number>>(new Map());

  const unreadCount = notifications.filter(
    (notification) => !notification.read_at
  ).length;

  const registerNewNotification = useCallback((id: string) => {
    setNewNotificationIds((current) => {
      const updated = new Set(current);
      updated.add(id);
      return updated;
    });

    const previousTimer = timers.current.get(id);

    if (previousTimer) {
      window.clearTimeout(previousTimer);
    }

    const timer = window.setTimeout(() => {
      setNewNotificationIds((current) => {
        const updated = new Set(current);
        updated.delete(id);
        return updated;
      });

      timers.current.delete(id);
    }, 10000);

    timers.current.set(id, timer);
  }, []);

  const loadNotifications = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) return;

    try {
      setLoading(true);

      const response = await fetch("/api/notifications", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Could not load notifications");
      }

      const result = await response.json();
      const incoming: Notification[] = result.notifications || [];

      if (initializedRef.current) {
        incoming.forEach((item) => {
          const alreadyExists = notificationsRef.current.some(
            (existing) => existing.id === item.id
          );

          if (!alreadyExists) {
            registerNewNotification(item.id);
          }
        });
      }

      setNotifications((current) => {
        const merged = new Map<string, Notification>();

        current.forEach((item) => merged.set(item.id, item));
        incoming.forEach((item) => merged.set(item.id, item));

        const updated = Array.from(merged.values()).sort(
          (a, b) =>
            new Date(b.created_at).getTime() -
            new Date(a.created_at).getTime()
        );

        notificationsRef.current = updated;
        return updated;
      });

      initializedRef.current = true;
    } catch (error) {
      console.error("Notification loading error:", error);
    } finally {
      setLoading(false);
    }
  }, [registerNewNotification]);

  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let active = true;

    const subscribeToNotifications = (userId: string) => {
      if (channel) {
        supabase.removeChannel(channel);
      }

      channel = supabase
        .channel(`notifications-${userId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "notifications",
            filter: `user_id=eq.${userId}`,
          },
          (payload) => {
            const notification = payload.new as Notification;

            if (
              notificationsRef.current.some(
                (item) => item.id === notification.id
              )
            ) {
              return;
            }

            registerNewNotification(notification.id);

            setNotifications((current) => {
              const updated = [notification, ...current];
              notificationsRef.current = updated;
              return updated;
            });
          }
        )
        .subscribe();
    };

    const initialize = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;

      if (session) {
        subscribeToNotifications(session.user.id);
      }

      await loadNotifications();
    };

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      if (session) {
        subscribeToNotifications(session.user.id);
        initializedRef.current = false;
        loadNotifications();
      } else {
        if (channel) {
          supabase.removeChannel(channel);
          channel = null;
        }

        notificationsRef.current = [];
        setNotifications([]);
        initializedRef.current = false;
      }
    });

    const interval = window.setInterval(() => {
      loadNotifications();
    }, 5000);

    return () => {
      active = false;
      subscription.unsubscribe();
      window.clearInterval(interval);

      if (channel) {
        supabase.removeChannel(channel);
      }

      timers.current.forEach((timer) => {
        window.clearTimeout(timer);
      });

      timers.current.clear();
    };
  }, [loadNotifications, registerNewNotification]);

  async function markAsRead(notification: Notification) {
    if (notification.read_at) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) return;

    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          notificationId: notification.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not mark notification as read");
      }

      setNotifications((current) => {
        const updated = current.map((item) =>
          item.id === notification.id
            ? { ...item, read_at: new Date().toISOString() }
            : item
        );

        notificationsRef.current = updated;
        return updated;
      });
    } catch (error) {
      console.error("Notification update error:", error);
    }
  }

  async function openNotification(notification: Notification) {
    await markAsRead(notification);
    setIsOpen(false);

    if (notification.type === "message" && notification.project_id) {
      window.dispatchEvent(
        new CustomEvent("open-project-chat", {
          detail: {
            projectId: notification.project_id,
          },
        })
      );

      return;
    }

    if (notification.project_id) {
      if (window.location.pathname === "/dashboard") {
        window.dispatchEvent(
          new CustomEvent("open-project-details", {
            detail: {
              projectId: notification.project_id,
            },
          })
        );

        return;
      }
    }

    if (notification.link) {
      router.push(notification.link, { scroll: false });
    }
  }

  async function toggleNotifications() {
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    setIsOpen(true);
    await loadNotifications();
  }

  return (
    <div className="ap-notifications">
      <button
        type="button"
        className="ap-notification-trigger"
        onClick={toggleNotifications}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
      >
        <svg
          viewBox="0 0 24 24"
          width="21"
          height="21"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {unreadCount > 0 && (
          <span className="ap-notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            className="ap-notification-backdrop"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
          />

          <div className="ap-notification-panel">
            <div className="ap-notification-heading">
              <h3>Notifications</h3>

              <button
                type="button"
                onClick={loadNotifications}
                aria-label="Refresh notifications"
              >
                ↻
              </button>
            </div>

            {loading && notifications.length === 0 ? (
              <p className="ap-notification-empty">Loading...</p>
            ) : notifications.length === 0 ? (
              <p className="ap-notification-empty">
                You're all caught up.
              </p>
            ) : (
              <div className="ap-notification-list">
                {notifications.map((notification) => {
                  const isNew = newNotificationIds.has(notification.id);

                  return (
                    <button
                      type="button"
                      key={notification.id}
                      className={`ap-notification-item ${
                        !notification.read_at ? "unread" : ""
                      } ${isNew ? "new-arrival" : ""}`}
                      style={
                        isNew
                          ? {
                              background: "rgba(182, 155, 112, 0.13)",
                              borderLeft: "3px solid #b69b70",
                            }
                          : undefined
                      }
                      onClick={() => openNotification(notification)}
                    >
                      <span className="ap-notification-dot" />

                      <span className="ap-notification-content">
                        <strong
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "10px",
                          }}
                        >
                          {notification.title}

                          {isNew && (
                            <span
                              style={{
                                background: "#b69b70",
                                color: "#ffffff",
                                fontSize: "9px",
                                fontWeight: 700,
                                letterSpacing: "0.7px",
                                padding: "3px 6px",
                                borderRadius: "3px",
                                flexShrink: 0,
                              }}
                            >
                              NEW
                            </span>
                          )}
                        </strong>

                        <span>{notification.message}</span>

                        <small>
                          {new Date(
                            notification.created_at
                          ).toLocaleString()}
                        </small>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
