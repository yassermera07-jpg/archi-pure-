"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { createClient } from "@supabase/supabase-js";

type Language = "fr" | "en" | "ar";

type Project = {
  id: string;
  project_name: string | null;
  full_name?: string;
  email?: string;
  project_details: {
    projectType?: string;
  } | null;
};

type Message = {
  id: string;
  project_id: string;
  sender_id: string;
  message: string;
  created_at: string;
  read_at?: string | null;
  attachment_path?: string | null;
  attachment_type?: "image" | "video" | "audio" | null;
  attachment_name?: string | null;
  edited_at?: string | null;
  reply_to_message_id?: string | null;
  deleted_at?: string | null;
};

type ClientGroup = {
  key: string;
  name: string;
  email: string;
  projects: Project[];
};

type Props = {
  projects: Project[];
  language: Language;
};

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const EDIT_WINDOW_MS = 10 * 60 * 1000;

const translations = {
  en: {
    title: "Archi Pure",
    subtitle: "Project conversations",
    placeholder: "Write a message...",
    send: "Send",
    empty: "No messages yet. Start the conversation.",
    choose: "Your projects",
    adminChoose: "Clients",
    select: "Select a client to view their projects",
    selectProject: "Select a project to open the conversation",
    open: "Chat with us",
    loading: "Loading messages...",
    error: "Something went wrong. Please try again.",
    you: "You",
    admin: "Archi Pure",
    client: "Client",
    noProjects: "You have no projects yet.",
    noAdminProjects: "No clients available.",
    noClientProjects: "This client has no projects.",
    back: "Back",
    sent: "Sent",
    seen: "Seen",
    project: "Project",
    attach: "Attach a photo or video",
    voice: "Record voice note",
    recording: "Recording voice note",
    stop: "Stop recording",
    uploading: "Sending attachment...",
    unsupported: "This file type is not supported.",
    microphoneError: "Could not access your microphone. Please check permissions.",
    attachmentError: "Could not send the attachment. Please try again.",
    cancel: "Cancel",
    voiceNote: "Voice message",
    reply: "Reply",
    replyingTo: "Replying to",
    edit: "Edit",
    delete: "Delete",
    edited: "Edited",
    editing: "Editing message",
    save: "Save",
    cancelEdit: "Cancel edit",
    deleteConfirm: "Are you sure you want to delete this message?",
    deleteDialogTitle: "Delete message",
    deleteDialogHint: "The message content will be removed, but a deletion notice will remain in the conversation.",
    editExpired: "The 10-minute editing period has expired.",
    messageDeleted: "Message deleted.",
    deletedMessage: "This message was deleted.",
  },
  fr: {
    title: "Archi Pure",
    subtitle: "Conversations des projets",
    placeholder: "Écrivez un message...",
    send: "Envoyer",
    empty: "Aucun message. Commencez la conversation.",
    choose: "Vos projets",
    adminChoose: "Clients",
    select: "Choisissez un client pour voir ses projets",
    selectProject: "Choisissez un projet pour ouvrir la conversation",
    open: "Discuter avec nous",
    loading: "Chargement des messages...",
    error: "Une erreur est survenue. Réessayez.",
    you: "Vous",
    admin: "Archi Pure",
    client: "Client",
    noProjects: "Vous n'avez pas encore de projets.",
    noAdminProjects: "Aucun client disponible.",
    noClientProjects: "Ce client n'a aucun projet.",
    back: "Retour",
    sent: "Envoyé",
    seen: "Vu",
    project: "Projet",
    attach: "Joindre une photo ou vidéo",
    voice: "Enregistrer un message vocal",
    recording: "Enregistrement vocal",
    stop: "Arrêter l'enregistrement",
    uploading: "Envoi du fichier...",
    unsupported: "Ce type de fichier n'est pas pris en charge.",
    microphoneError: "Impossible d'accéder au microphone. Vérifiez les autorisations.",
    attachmentError: "Impossible d'envoyer le fichier. Réessayez.",
    cancel: "Annuler",
    voiceNote: "Message vocal",
    reply: "Répondre",
    replyingTo: "En réponse à",
    edit: "Modifier",
    delete: "Supprimer",
    edited: "Modifié",
    editing: "Modification du message",
    save: "Enregistrer",
    cancelEdit: "Annuler la modification",
    deleteConfirm: "Voulez-vous vraiment supprimer ce message ?",
    deleteDialogTitle: "Supprimer le message",
    deleteDialogHint: "Le contenu sera supprimé, mais une indication restera visible dans la conversation.",
    editExpired: "Le délai de modification de 10 minutes est expiré.",
    messageDeleted: "Message supprimé.",
    deletedMessage: "Ce message a été supprimé.",
  },
  ar: {
    title: "Archi Pure",
    subtitle: "محادثات المشاريع",
    placeholder: "اكتب رسالتك...",
    send: "إرسال",
    empty: "لا توجد رسائل بعد. ابدأ المحادثة.",
    choose: "مشاريعك",
    adminChoose: "العملاء",
    select: "اختر عميلاً لعرض مشاريعه",
    selectProject: "اختر مشروعاً لفتح المحادثة",
    open: "تحدث معنا",
    loading: "جارٍ تحميل الرسائل...",
    error: "حدث خطأ. حاول مرة أخرى.",
    you: "أنت",
    admin: "Archi Pure",
    client: "العميل",
    noProjects: "ليس لديك مشاريع حتى الآن.",
    noAdminProjects: "لا يوجد عملاء.",
    noClientProjects: "هذا العميل ليس لديه مشاريع.",
    back: "رجوع",
    sent: "تم الإرسال",
    seen: "تمت المشاهدة",
    project: "مشروع",
    attach: "إرفاق صورة أو فيديو",
    voice: "تسجيل رسالة صوتية",
    recording: "جارٍ تسجيل رسالة صوتية",
    stop: "إيقاف التسجيل",
    uploading: "جارٍ إرسال الملف...",
    unsupported: "نوع الملف غير مدعوم.",
    microphoneError: "تعذر الوصول إلى الميكروفون. تحقق من الأذونات.",
    attachmentError: "تعذر إرسال الملف. حاول مرة أخرى.",
    cancel: "إلغاء",
    voiceNote: "رسالة صوتية",
    reply: "رد",
    replyingTo: "الرد على",
    edit: "تعديل",
    delete: "حذف",
    edited: "تم التعديل",
    editing: "تعديل الرسالة",
    save: "حفظ",
    cancelEdit: "إلغاء التعديل",
    deleteConfirm: "هل أنت متأكد أنك تريد حذف هذه الرسالة؟",
    deleteDialogTitle: "حذف الرسالة",
    deleteDialogHint: "سيتم حذف محتوى الرسالة مع إبقاء إشعار بحذفها في المحادثة.",
    editExpired: "انتهت مهلة التعديل البالغة 10 دقائق.",
    messageDeleted: "تم حذف الرسالة.",
    deletedMessage: "تم حذف هذه الرسالة.",
  },
};

function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function canModifyMessage(item: Message) {
  if (item.deleted_at) return false;

  const createdAt = new Date(item.created_at).getTime();

  if (!Number.isFinite(createdAt)) return false;

  const elapsed = Date.now() - createdAt;

  return elapsed >= 0 && elapsed <= EDIT_WINDOW_MS;
}

function VoiceNotePlayer({
  src,
  mine,
}: {
  src: string;
  mine: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  const waveform = [
    8, 13, 19, 11, 25, 17, 9, 22, 29, 14,
    8, 23, 16, 30, 12, 20, 26, 10, 18, 28,
    13, 22, 8, 26, 15, 11, 23, 31, 16, 20,
    9, 24, 14, 29, 18, 11, 22, 15, 27, 10,
  ];

  const progress =
    duration > 0 ? Math.min(currentTime / duration, 1) : 0;

  const remaining = Math.max(duration - currentTime, 0);

  useEffect(() => {
    if (!playing) {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    let active = true;

    const updateProgress = () => {
      if (!active) return;

      const audio = audioRef.current;

      if (audio && !audio.paused) {
        setCurrentTime(audio.currentTime);
      }

      animationFrameRef.current =
        requestAnimationFrame(updateProgress);
    };

    animationFrameRef.current =
      requestAnimationFrame(updateProgress);

    return () => {
      active = false;

      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [playing]);

  useEffect(() => {
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [src]);

  async function togglePlayback() {
    const audio = audioRef.current;

    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch (error) {
        console.error("Audio playback error:", error);
      }
    } else {
      audio.pause();
    }
  }

  function seekAudio(position: number) {
    const audio = audioRef.current;

    if (!audio || !duration) return;

    const safePosition = Math.max(0, Math.min(1, position));

    audio.currentTime = safePosition * duration;
    setCurrentTime(audio.currentTime);
  }

  function handleWaveformClick(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    if (!rect.width) return;

    const position = (event.clientX - rect.left) / rect.width;

    seekAudio(position);
  }

  function handleWaveformKeyDown(
    event: React.KeyboardEvent<HTMLDivElement>
  ) {
    const audio = audioRef.current;

    if (!audio || !duration) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      audio.currentTime = Math.min(duration, audio.currentTime + 5);
      setCurrentTime(audio.currentTime);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      audio.currentTime = Math.max(0, audio.currentTime - 5);
      setCurrentTime(audio.currentTime);
    }
  }

  return (
    <div className={`voice-player ${mine ? "voice-player-mine" : ""}`}>
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(event) => {
          const audioDuration = event.currentTarget.duration;
          setDuration(
            Number.isFinite(audioDuration) ? audioDuration : 0
          );
        }}
        onDurationChange={(event) => {
          const audioDuration = event.currentTarget.duration;
          setDuration(
            Number.isFinite(audioDuration) ? audioDuration : 0
          );
        }}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />

      <button
        type="button"
        className="voice-play-button"
        onClick={togglePlayback}
        aria-label={playing ? "Pause voice message" : "Play voice message"}
      >
        {playing ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M8 5h3v14H8zM14 5h3v14h-3z"
              fill="currentColor"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M8 5.5v13l11-6.5z"
              fill="currentColor"
            />
          </svg>
        )}
      </button>

      <div className="voice-player-content">
        <div
          className="voice-waveform"
          onClick={handleWaveformClick}
          onKeyDown={handleWaveformKeyDown}
          role="slider"
          aria-label="Voice message progress"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
        >
          {waveform.map((height, index) => {
            const barProgress = (index + 0.5) / waveform.length;

            return (
              <span
                key={index}
                className={
                  barProgress <= progress
                    ? "wave-bar wave-bar-played"
                    : "wave-bar"
                }
                style={{ height: `${height}px` }}
              />
            );
          })}

          <span
            className="voice-progress-dot"
            style={{ left: `${progress * 100}%` }}
          />
        </div>

        <div className="voice-player-meta">
          <span>
            {playing || currentTime > 0
              ? formatDuration(remaining)
              : formatDuration(duration)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ProjectChat({ projects, language }: Props) {
  const [portalReady, setPortalReady] = useState(false);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  const t = translations[language];
  const isArabic = language === "ar";

  const [isOpen, setIsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState("");
  const [selectedClientKey, setSelectedClientKey] = useState("");
  const [showClients, setShowClients] = useState(false);
  const [showProjects, setShowProjects] = useState(true);

  const [messages, setMessages] = useState<Message[]>([]);
  const [userId, setUserId] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [error, setError] = useState("");
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  const [replyToMessage, setReplyToMessage] = useState<Message | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [deletingMessageId, setDeletingMessageId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Message | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);
  const recordingStartedAtRef = useRef<number | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages, loading]);

  function getProjectName(project: Project, index: number) {
    return (
      project.project_name?.trim() ||
      project.project_details?.projectType?.trim() ||
      `${t.project} ${index + 1}`
    );
  }

  function getMessagePreview(item: Message) {
    if (item.deleted_at) return t.deletedMessage;

    if (item.message && !["[Photo]", "[Video]", "[Voice message]"].includes(item.message)) {
      return item.message;
    }

    if (item.attachment_type === "image") return t.attach;
    if (item.attachment_type === "video") return "Video";
    if (item.attachment_type === "audio") return t.voiceNote;

    return item.message || "";
  }

  function getSenderName(item: Message) {
    if (item.sender_id === userId) return t.you;

    return isAdmin
      ? selectedProjectData?.full_name || t.client
      : t.admin;
  }

  function cancelEditOrReply() {
    setEditingMessageId(null);
    setReplyToMessage(null);
    setDeleteTarget(null);
    setMessage("");
  }

  function startReply(item: Message) {
    setEditingMessageId(null);
    setReplyToMessage(item);
    setMessage("");
    setError("");

    window.setTimeout(() => {
      messageInputRef.current?.focus();
    }, 50);
  }

  function startEdit(item: Message) {
    if (item.sender_id !== userId) return;

    if (!canModifyMessage(item)) {
      setError(t.editExpired);
      return;
    }

    setReplyToMessage(null);
    setEditingMessageId(item.id);
    setMessage(item.message || "");
    setError("");

    window.setTimeout(() => {
      messageInputRef.current?.focus();
    }, 50);
  }

  const clientGroups = useMemo<ClientGroup[]>(() => {
    const groups = new Map<string, ClientGroup>();

    projects.forEach((project) => {
      const email = project.email?.trim().toLowerCase() || "";
      const name = project.full_name?.trim() || t.client;
      const key = email || `name:${name.toLowerCase()}`;
      const existing = groups.get(key);

      if (existing) {
        existing.projects.push(project);
      } else {
        groups.set(key, {
          key,
          name,
          email,
          projects: [project],
        });
      }
    });

    return Array.from(groups.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [projects, t.client]);

  const selectedClient = clientGroups.find(
    (client) => client.key === selectedClientKey
  );

  const selectedClientProjects = selectedClient?.projects || [];

  const selectedProjectData = projects.find(
    (project) => project.id === selectedProject
  );

  const selectedProjectIndex = projects.findIndex(
    (project) => project.id === selectedProject
  );

  useEffect(() => {
    if (!portalReady || !authReady || !userId || typeof window === "undefined") {
      return;
    }

    const url = new URL(window.location.href);
    const projectId = url.searchParams.get("openChat");

    if (!projectId) return;

    const targetProject = projects.find((project) => project.id === projectId);

    if (!targetProject) return;

    if (isAdmin) {
      const targetClient = clientGroups.find((client) =>
        client.projects.some((project) => project.id === projectId)
      );

      if (targetClient) {
        setSelectedClientKey(targetClient.key);
      }
      setShowClients(false);
    } else {
      setShowClients(false);
    }

    setSelectedProject(projectId);
    setShowProjects(false);
    setMessages([]);
    setSignedUrls({});
    setReplyToMessage(null);
    setEditingMessageId(null);
    setMessage("");
    setError("");
    setIsOpen(true);

    url.searchParams.delete("openChat");
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`
    );
  }, [portalReady, authReady, userId, projects, clientGroups, isAdmin]);

  useEffect(() => {
    if (!portalReady || !authReady || !userId) return;

    function handleOpenProjectChat(event: Event) {
      const customEvent = event as CustomEvent<{
        projectId: string;
      }>;

      const projectId = customEvent.detail?.projectId;

      if (!projectId) return;

      const targetProject = projects.find(
        (project) => project.id === projectId
      );

      if (!targetProject) return;

      if (isAdmin) {
        const targetClient = clientGroups.find((client) =>
          client.projects.some((project) => project.id === projectId)
        );

        if (targetClient) {
          setSelectedClientKey(targetClient.key);
        }

        setShowClients(false);
      } else {
        setShowClients(false);
      }

      setSelectedProject(projectId);
      setShowProjects(false);
      setMessages([]);
      setSignedUrls({});
      setReplyToMessage(null);
      setEditingMessageId(null);
      setMessage("");
      setError("");
      setIsOpen(true);
    }

    window.addEventListener("open-project-chat", handleOpenProjectChat);

    return () => {
      window.removeEventListener("open-project-chat", handleOpenProjectChat);
    };
  }, [portalReady, authReady, userId, projects, clientGroups, isAdmin]);

  useEffect(() => {
    let active = true;

    async function getUser() {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (!active) return;

      if (userError || !user) {
        setError(t.error);
        setAuthReady(true);
        return;
      }

      setUserId(user.id);

      const { data: adminRecord, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (adminError) {
        console.error("Admin verification error:", adminError);
        setIsAdmin(false);
        setShowClients(false);
        setAuthReady(true);
        return;
      }

      const admin = !!adminRecord;

      setIsAdmin(admin);
      setShowClients(admin);
      setShowProjects(true);
      setAuthReady(true);
    }

    getUser();

    return () => {
      active = false;
    };
  }, [t.error]);

  useEffect(() => {
    if (!userId) return;

    let active = true;

    async function refreshUnreadCounts() {
      const { data, error: unreadError } = await supabase
        .from("project_messages")
        .select("project_id")
        .neq("sender_id", userId)
        .is("read_at", null);

      if (!active) return;

      if (unreadError) {
        console.error("Unread messages error:", unreadError);
        return;
      }

      const counts: Record<string, number> = {};

      (data || []).forEach((item) => {
        counts[item.project_id] = (counts[item.project_id] || 0) + 1;
      });

      setUnreadCounts(counts);
    }

    refreshUnreadCounts();

    const channel = supabase
      .channel("project-chat-unread-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "project_messages",
        },
        refreshUnreadCounts
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "project_messages",
        },
        refreshUnreadCounts
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "project_messages",
        },
        refreshUnreadCounts
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [userId]);

  useEffect(() => {
    if (!recording) return;

    const interval = window.setInterval(() => {
      if (recordingStartedAtRef.current) {
        setRecordingSeconds(
          Math.floor((Date.now() - recordingStartedAtRef.current) / 1000)
        );
      }
    }, 500);

    return () => window.clearInterval(interval);
  }, [recording]);

  async function signAttachments(projectId: string, paths: string[]) {
    const uniquePaths = [...new Set(paths.filter(Boolean))];

    if (!projectId || uniquePaths.length === 0) return;

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Your session has expired.");
      }

      const response = await fetch("/api/chat/sign", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          projectId,
          paths: uniquePaths,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.attachmentError);
      }

      setSignedUrls((previous) => ({
        ...previous,
        ...(result.signedUrls || {}),
      }));
    } catch (signError) {
      console.error("Attachment signing error:", signError);
    }
  }

  async function markMessagesAsRead(projectId: string) {
    const { error: readError } = await supabase.rpc(
      "mark_project_messages_read",
      {
        p_project_id: projectId,
      }
    );

    if (readError) {
      console.error("Mark messages as read error:", readError);
      return;
    }

    setMessages((previous) =>
      previous.map((item) =>
        item.sender_id !== userId && !item.read_at
          ? { ...item, read_at: new Date().toISOString() }
          : item
      )
    );

    setUnreadCounts((previous) => ({
      ...previous,
      [projectId]: 0,
    }));
  }

  useEffect(() => {
    if (!selectedProject || !userId || !isOpen || showProjects) {
      return;
    }

    let active = true;

    async function loadMessages() {
      setLoading(true);
      setError("");
      setMessages([]);
      setSignedUrls({});

      const { data, error: loadError } = await supabase
        .from("project_messages")
        .select("*")
        .eq("project_id", selectedProject)
        .order("created_at", { ascending: true });

      if (!active) return;

      if (loadError) {
        console.error("Chat loading error:", loadError);
        setError(t.error);
        setLoading(false);
        return;
      }

      const loadedMessages = (data || []) as Message[];

      setMessages(loadedMessages);
      setLoading(false);

      const paths = loadedMessages
        .map((item) => item.attachment_path)
        .filter((path): path is string => Boolean(path));

      if (paths.length > 0) {
        await signAttachments(selectedProject, paths);
      }

      if (active) {
        await markMessagesAsRead(selectedProject);
      }
    }

    loadMessages();

    const channel = supabase
      .channel(`project-chat-${selectedProject}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "project_messages",
          filter: `project_id=eq.${selectedProject}`,
        },
        async (payload) => {
          const newMessage = payload.new as Message;

          if (!active) return;

          setMessages((previous) => {
            if (previous.some((item) => item.id === newMessage.id)) {
              return previous;
            }

            return [...previous, newMessage];
          });

          if (newMessage.attachment_path) {
            await signAttachments(selectedProject, [
              newMessage.attachment_path,
            ]);
          }

          if (newMessage.sender_id !== userId) {
            await markMessagesAsRead(selectedProject);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "project_messages",
          filter: `project_id=eq.${selectedProject}`,
        },
        (payload) => {
          const updatedMessage = payload.new as Message;

          if (!active) return;

          setMessages((previous) =>
            previous.map((item) =>
              item.id === updatedMessage.id ? updatedMessage : item
            )
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "project_messages",
          filter: `project_id=eq.${selectedProject}`,
        },
        (payload) => {
          const deletedMessage = payload.old as Partial<Message>;

          if (!active || !deletedMessage.id) return;

          setMessages((previous) =>
            previous.filter((item) => item.id !== deletedMessage.id)
          );

          setReplyToMessage((previous) =>
            previous?.id === deletedMessage.id ? null : previous
          );

          setEditingMessageId((previous) =>
            previous === deletedMessage.id ? null : previous
          );
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [selectedProject, userId, isOpen, showProjects, t.error]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanMessage = message.trim();

    if (!cleanMessage || !userId || !selectedProject || sending) {
      return;
    }

    if (editingMessageId) {
      const editedItem = messages.find(
        (item) => item.id === editingMessageId
      );

      if (!editedItem || !canModifyMessage(editedItem)) {
        setError(t.editExpired);
        setEditingMessageId(null);
        setMessage("");
        return;
      }
    }

    setSending(true);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Your session has expired.");
      }

      const isEditing = Boolean(editingMessageId);

      const response = await fetch("/api/chat/message", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(
          isEditing
            ? {
                messageId: editingMessageId,
                message: cleanMessage,
              }
            : {
                projectId: selectedProject,
                message: cleanMessage,
                replyToMessageId: replyToMessage?.id || null,
              }
        ),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.error);
      }

      if (result.message) {
        const savedMessage = result.message as Message;

        setMessages((previous) => {
          const exists = previous.some(
            (item) => item.id === savedMessage.id
          );

          if (exists) {
            return previous.map((item) =>
              item.id === savedMessage.id ? savedMessage : item
            );
          }

          return [...previous, savedMessage].sort(
            (a, b) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime()
          );
        });
      }

      setMessage("");
      setEditingMessageId(null);
      setReplyToMessage(null);
    } catch (sendError) {
      console.error("Chat sending/editing error:", sendError);
      setError(
        sendError instanceof Error ? sendError.message : t.error
      );
    } finally {
      setSending(false);
    }
  }

  function deleteMessage(item: Message) {
    if (item.sender_id !== userId || deletingMessageId) return;

    if (!canModifyMessage(item)) {
      setError(t.editExpired);
      return;
    }

    setDeleteTarget(item);
    setError("");
  }

  async function confirmDeleteMessage() {
    const item = deleteTarget;

    if (!item || item.sender_id !== userId || deletingMessageId) return;

    if (!canModifyMessage(item)) {
      setDeleteTarget(null);
      setError(t.editExpired);
      return;
    }

    setDeletingMessageId(item.id);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Your session has expired.");
      }

      const response = await fetch("/api/chat/message", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ messageId: item.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.error);
      }

      if (!result.message) {
        throw new Error(t.error);
      }

      setMessages((previous) =>
        previous.map((messageItem) =>
          messageItem.id === item.id
            ? { ...messageItem, ...result.message }
            : messageItem
        )
      );
      setReplyToMessage((previous) =>
        previous?.id === item.id ? null : previous
      );
      setEditingMessageId((previous) =>
        previous === item.id ? null : previous
      );
      setDeleteTarget(null);
      setError("");
    } catch (deleteError) {
      console.error("Message deletion error:", deleteError);
      setError(
        deleteError instanceof Error ? deleteError.message : t.error
      );
    } finally {
      setDeletingMessageId(null);
    }
  }

  async function uploadAttachment(file: File) {
    if (!selectedProject || !userId || uploading) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "video/mp4",
      "video/webm",
      "video/quicktime",
      "audio/webm",
      "audio/mp4",
      "audio/mpeg",
      "audio/ogg",
      "audio/wav",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(t.unsupported);
      return;
    }

    if (file.size > 50 * 1024 * 1024 || file.size <= 0) {
      setError(t.attachmentError);
      return;
    }

    setUploading(true);
    setError("");

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.access_token) {
        throw new Error("Your session has expired.");
      }

      const formData = new FormData();

      formData.append("projectId", selectedProject);
      formData.append("file", file);

      if (message.trim()) {
        formData.append("message", message.trim());
      }

      if (replyToMessage) {
        formData.append("replyToMessageId", replyToMessage.id);
      }

      const response = await fetch("/api/chat/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.attachmentError);
      }

      setMessage("");
      setReplyToMessage(null);
    } catch (uploadError) {
      console.error("Attachment upload error:", uploadError);
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : t.attachmentError
      );
    } finally {
      setUploading(false);
    }
  }

  function handleFileSelection(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (file) {
      uploadAttachment(file);
    }

    event.target.value = "";
  }

  async function startRecording() {
    if (recording || uploading) return;

    try {
      if (
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia ||
        typeof MediaRecorder === "undefined"
      ) {
        throw new Error("Voice recording is not supported in this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      mediaStreamRef.current = stream;
      recordingChunksRef.current = [];

      const preferredTypes = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ];

      const mimeType = preferredTypes.find((type) =>
        MediaRecorder.isTypeSupported(type)
      );

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordingChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const chunks = recordingChunksRef.current;
        const recordedType =
          recorder.mimeType || chunks[0]?.type || "audio/webm";

        const blob = new Blob(chunks, { type: recordedType });

        mediaStreamRef.current?.getTracks().forEach((track) => {
          track.stop();
        });

        mediaStreamRef.current = null;
        mediaRecorderRef.current = null;
        recordingChunksRef.current = [];

        if (blob.size > 0) {
          const baseType = recordedType.split(";")[0];

          const extension = baseType.includes("mp4")
            ? "mp4"
            : baseType.includes("ogg")
              ? "ogg"
              : baseType.includes("mpeg")
                ? "mp3"
                : baseType.includes("wav")
                  ? "wav"
                  : "webm";

          const voiceFile = new File(
            [blob],
            `voice-note-${Date.now()}.${extension}`,
            { type: baseType }
          );

          await uploadAttachment(voiceFile);
        }
      };

      recorder.start();
      recordingStartedAtRef.current = Date.now();
      setRecordingSeconds(0);
      setRecording(true);
      setError("");
    } catch (recordError) {
      console.error("Voice recording error:", recordError);

      mediaStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });

      mediaStreamRef.current = null;
      mediaRecorderRef.current = null;
      setRecording(false);
      setError(t.microphoneError);
    }
  }

  function stopRecording() {
    const recorder = mediaRecorderRef.current;

    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    }

    setRecording(false);
    recordingStartedAtRef.current = null;
  }

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current?.state !== "inactive") {
        mediaRecorderRef.current?.stop();
      }

      mediaStreamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, []);

  function openClient(clientKey: string) {
    setSelectedClientKey(clientKey);
    setShowClients(false);
    setShowProjects(true);
    setSelectedProject("");
    setMessages([]);
    setSignedUrls({});
    cancelEditOrReply();
    setError("");
  }

  function openProject(projectId: string) {
    setSelectedProject(projectId);
    setShowProjects(false);
    setMessages([]);
    setSignedUrls({});
    cancelEditOrReply();
    setError("");
  }

  function backToProjects() {
    setShowProjects(true);
    setSelectedProject("");
    setMessages([]);
    setSignedUrls({});
    cancelEditOrReply();
    setError("");
  }

  function backToClients() {
    setShowClients(true);
    setShowProjects(true);
    setSelectedClientKey("");
    setSelectedProject("");
    setMessages([]);
    setSignedUrls({});
    cancelEditOrReply();
    setError("");
  }

  function getClientUnreadCount(client: ClientGroup) {
    return client.projects.reduce(
      (total, project) => total + (unreadCounts[project.id] || 0),
      0
    );
  }

  const totalUnread = projects.reduce(
    (total, project) => total + (unreadCounts[project.id] || 0),
    0
  );

  if (!portalReady) return null;

  return createPortal(
    (
      <div
        className={`messenger-chat ${isArabic ? "chat-rtl" : ""}`}
        dir={isArabic ? "rtl" : "ltr"}
      >
        {!isOpen && (
          <button
            type="button"
            className="messenger-launcher"
            onClick={() => setIsOpen(true)}
            aria-label={t.open}
            title={t.open}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3A7.5 7.5 0 1 1 20 11.5Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="M8 11.5h8M8 14.5h5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>

            {totalUnread > 0 && (
              <span className="messenger-unread-total">
                {totalUnread > 99 ? "99+" : totalUnread}
              </span>
            )}
          </button>
        )}

        {isOpen && (
          <section className="messenger-window">
            <header className="messenger-header">
              <div className="messenger-brand">
                <div className="messenger-avatar">A</div>

                <div>
                  <h3>{t.title}</h3>
                  <p>
                    <span className="online-dot" />
                    {t.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="messenger-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
              >
                ×
              </button>
            </header>

            {showClients && isAdmin ? (
              <div className="messenger-projects">
                <div className="messenger-section-heading">
                  <h4>{t.adminChoose}</h4>
                  <p>{t.select}</p>
                </div>

                {clientGroups.length === 0 ? (
                  <p className="messenger-empty">{t.noAdminProjects}</p>
                ) : (
                  <div className="messenger-project-list">
                    {clientGroups.map((client) => {
                      const unread = getClientUnreadCount(client);

                      return (
                        <button
                          type="button"
                          key={client.key}
                          className={`messenger-project ${
                            unread > 0 ? "has-unread" : ""
                          }`}
                          onClick={() => openClient(client.key)}
                        >
                          <span className="project-avatar">
                            {client.name.charAt(0).toUpperCase()}
                          </span>

                          <span className="project-name-area">
                            <strong>{client.name}</strong>

                            {client.email && (
                              <small className="project-email">
                                {client.email}
                              </small>
                            )}

                            <small>
                              {client.projects.length}{" "}
                              {client.projects.length === 1
                                ? t.project.toLowerCase()
                                : language === "fr"
                                  ? "projets"
                                  : language === "ar"
                                    ? "مشاريع"
                                    : "projects"}
                            </small>
                          </span>

                          {unread > 0 && (
                            <span className="unread-badge">
                              {unread > 99 ? "99+" : unread}
                            </span>
                          )}

                          <span className="project-arrow">›</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : showProjects ? (
              <div className="messenger-projects">
                <div className="messenger-section-heading">
                  {isAdmin && (
                    <button
                      type="button"
                      className="conversation-back"
                      onClick={backToClients}
                    >
                      {isArabic ? "→" : "←"} {t.back} {t.adminChoose}
                    </button>
                  )}

                  <h4>
                    {isAdmin ? selectedClient?.name : t.choose}
                  </h4>

                  {isAdmin && selectedClient?.email && (
                    <p>{selectedClient.email}</p>
                  )}

                  <p>{t.selectProject}</p>
                </div>

                {(isAdmin ? selectedClientProjects : projects).length === 0 ? (
                  <p className="messenger-empty">
                    {isAdmin ? t.noClientProjects : t.noProjects}
                  </p>
                ) : (
                  <div className="messenger-project-list">
                    {(isAdmin ? selectedClientProjects : projects).map(
                      (project, index) => {
                        const unread = unreadCounts[project.id] || 0;

                        return (
                          <button
                            type="button"
                            key={project.id}
                            className={`messenger-project ${
                              unread > 0 ? "has-unread" : ""
                            }`}
                            onClick={() => openProject(project.id)}
                          >
                            <span className="project-avatar">
                              {getProjectName(project, index)
                                .charAt(0)
                                .toUpperCase()}
                            </span>

                            <span className="project-name-area">
                              <strong>
                                {getProjectName(project, index)}
                              </strong>

                              <small>{t.project}</small>
                            </span>

                            {unread > 0 && (
                              <span className="unread-badge">
                                {unread > 99 ? "99+" : unread}
                              </span>
                            )}

                            <span className="project-arrow">›</span>
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="conversation-heading">
                  <button
                    type="button"
                    className="conversation-back"
                    onClick={backToProjects}
                  >
                    {isArabic ? "→" : "←"} {t.back}
                  </button>

                  <h4>
                    {selectedProjectData
                      ? getProjectName(
                          selectedProjectData,
                          selectedProjectIndex
                        )
                      : ""}
                  </h4>

                  {isAdmin && selectedProjectData?.full_name && (
                    <p className="conversation-client">
                      {selectedProjectData.full_name}
                      {selectedProjectData.email
                        ? ` · ${selectedProjectData.email}`
                        : ""}
                    </p>
                  )}
                </div>

                <div className="messenger-messages">
                  {loading ? (
                    <p className="messenger-empty">{t.loading}</p>
                  ) : messages.length === 0 ? (
                    <p className="messenger-empty">{t.empty}</p>
                  ) : (
                    messages.map((item) => {
                      const mine = item.sender_id === userId;

                      const attachmentUrl = item.attachment_path
                        ? signedUrls[item.attachment_path]
                        : undefined;

                      const originalMessage = item.reply_to_message_id
                        ? messages.find(
                            (candidate) =>
                              candidate.id === item.reply_to_message_id
                          )
                        : undefined;

                      // Keep Edit/Delete visible on the sender's messages.
                      // The server and this UI still enforce the 10-minute window.
                      const canModify = mine && !item.deleted_at;
                      const withinEditWindow = canModifyMessage(item);

                      const senderName = mine
                        ? t.you
                        : isAdmin
                          ? selectedProjectData?.full_name || t.client
                          : t.admin;

                      return (
                        <div
                          key={item.id}
                          className={`message-row ${
                            mine ? "mine" : "theirs"
                          }`}
                        >
                          <div className="message-bubble">
                            <span className="message-sender">
                              {senderName}
                            </span>

                            {item.reply_to_message_id && (
                              <div className="message-reply-quote">
                                <strong>
                                  {originalMessage
                                    ? getSenderName(originalMessage)
                                    : t.reply}
                                </strong>
                                <span>
                                  {originalMessage
                                    ? getMessagePreview(originalMessage)
                                    : ""}
                                </span>
                              </div>
                            )}

                            {item.deleted_at ? (
                              <p className="message-deleted">
                                {t.deletedMessage}
                              </p>
                            ) : (
                              <>
                                {item.attachment_path && (
                                  <div className="message-attachment">
                                    {!attachmentUrl ? (
                                      <span className="attachment-loading">
                                        {t.loading}
                                      </span>
                                    ) : item.attachment_type === "image" ? (
                                      <a
                                        href={attachmentUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                      >
                                        <img
                                          src={attachmentUrl}
                                          alt={item.attachment_name || "Photo"}
                                          className="chat-image"
                                        />
                                      </a>
                                    ) : item.attachment_type === "video" ? (
                                      <video
                                        src={attachmentUrl}
                                        controls
                                        playsInline
                                        className="chat-video"
                                      />
                                    ) : item.attachment_type === "audio" ? (
                                      <VoiceNotePlayer
                                        src={attachmentUrl}
                                        mine={mine}
                                      />
                                    ) : null}
                                  </div>
                                )}

                                {item.message &&
                                  !(
                                    item.attachment_path &&
                                    [
                                      "[Photo]",
                                      "[Video]",
                                      "[Voice message]",
                                    ].includes(item.message)
                                  ) && <p>{item.message}</p>}
                              </>
                            )}

                            <div className="message-footer">
                              <time>
                                {new Date(item.created_at).toLocaleString(
                                  language === "fr"
                                    ? "fr-FR"
                                    : language === "ar"
                                      ? "ar-DZ"
                                      : "en-GB",
                                  {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                  }
                                )}
                              </time>

                              {item.edited_at && (
                                <span className="message-edited">
                                  {t.edited}
                                </span>
                              )}

                              {mine && (
                                <span className="message-read-status">
                                  {item.read_at ? t.seen : t.sent}
                                  {item.read_at && (
                                    <svg viewBox="0 0 16 12" aria-hidden="true">
                                      <path
                                        d="m1 6 3.5 3.5L10 2M6 6l3.5 3.5L15 2"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                      />
                                    </svg>
                                  )}
                                </span>
                              )}
                            </div>

                            {!item.deleted_at && (
                            <div className="message-actions">
                              <button
                                type="button"
                                onClick={() => startReply(item)}
                                disabled={Boolean(editingMessageId)}
                              >
                                {t.reply}
                              </button>

                              {canModify && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => startEdit(item)}
                                    disabled={!withinEditWindow}
                                    title={!withinEditWindow ? t.editExpired : t.edit}
                                  >
                                    {t.edit}
                                  </button>

                                  <button
                                    type="button"
                                    className="message-delete-action"
                                    onClick={() => deleteMessage(item)}
                                    disabled={!withinEditWindow || deletingMessageId === item.id}
                                    title={!withinEditWindow ? t.editExpired : t.delete}
                                  >
                                    {deletingMessageId === item.id
                                      ? "..."
                                      : t.delete}
                                  </button>
                                </>
                              )}
                            </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {error && <p className="messenger-error">{error}</p>}

                {uploading && (
                  <div className="uploading-indicator">
                    <span className="upload-spinner" />
                    {t.uploading}
                  </div>
                )}

                {recording && (
                  <div className="recording-panel">
                    <span className="recording-live-dot" />
                    <span className="recording-label">{t.recording}</span>
                    <strong>{formatDuration(recordingSeconds)}</strong>

                    <button
                      type="button"
                      className="recording-stop"
                      onClick={stopRecording}
                    >
                      <span className="recording-stop-icon" />
                      {t.stop}
                    </button>
                  </div>
                )}

                {(replyToMessage || editingMessageId) && (
                  <div
                    className={`composer-context ${
                      replyToMessage ? "composer-context-reply" : "composer-context-edit"
                    }`}
                  >
                    <div className="composer-context-content">
                      <span>
                        {editingMessageId
                          ? t.editing
                          : `${t.replyingTo} ${
                              replyToMessage
                                ? getSenderName(replyToMessage)
                                : ""
                            }`}
                      </span>

                      <strong>
                        {editingMessageId
                          ? messages.find(
                              (item) => item.id === editingMessageId
                            )?.message
                          : replyToMessage
                            ? getMessagePreview(replyToMessage)
                            : ""}
                      </strong>
                    </div>

                    <button
                      type="button"
                      onClick={cancelEditOrReply}
                      aria-label={t.cancel}
                      title={t.cancel}
                    >
                      ×
                    </button>
                  </div>
                )}

                <form className="messenger-input" onSubmit={sendMessage}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    onChange={handleFileSelection}
                    style={{ display: "none" }}
                  />

                  <button
                    type="button"
                    className="composer-icon-button attachment-button"
                    title={t.attach}
                    aria-label={t.attach}
                    disabled={
                      uploading ||
                      sending ||
                      recording ||
                      Boolean(editingMessageId)
                    }
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        d="M12 5v14M5 12h14"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>

                  <div className="composer-field">
                    <input
                      ref={messageInputRef}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder={recording ? t.recording : t.placeholder}
                      maxLength={5000}
                      disabled={
                        !userId || sending || uploading || recording
                      }
                    />
                  </div>

                  <button
                    type="button"
                    className={`composer-icon-button voice-button ${
                      recording ? "is-recording" : ""
                    }`}
                    title={recording ? t.stop : t.voice}
                    aria-label={recording ? t.stop : t.voice}
                    disabled={
                      uploading || sending || Boolean(editingMessageId)
                    }
                    onClick={recording ? stopRecording : startRecording}
                  >
                    {recording ? (
                      <span className="recording-stop-icon" />
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <rect
                          x="9"
                          y="3"
                          width="6"
                          height="12"
                          rx="3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                        />
                        <path
                          d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21m-3 0h6"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                        />
                      </svg>
                    )}
                  </button>

                  <button
                    type="submit"
                    className="send-button"
                    disabled={
                      sending ||
                      uploading ||
                      !message.trim() ||
                      !userId ||
                      recording
                    }
                    aria-label={editingMessageId ? t.save : t.send}
                  >
                    {sending ? (
                      <span className="send-loading">...</span>
                    ) : editingMessageId ? (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="m5 12 5 5L20 7"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          d="m4 4 16 8-16 8 3-8-3-8Zm3 8h13"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </button>
                </form>
              </>
            )}

            {deleteTarget && (
              <div
                className="message-delete-overlay"
                onClick={() => {
                  if (!deletingMessageId) setDeleteTarget(null);
                }}
              >
                <div
                  className="message-delete-dialog"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="message-delete-title"
                  onClick={(event) => event.stopPropagation()}
                >
                  <div className="message-delete-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path
                        d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                  <h3 id="message-delete-title">{t.deleteDialogTitle}</h3>
                  <p>{t.deleteConfirm}</p>
                  <small>{t.deleteDialogHint}</small>
                  <div className="message-delete-dialog-actions">
                    <button
                      type="button"
                      className="message-delete-cancel"
                      onClick={() => setDeleteTarget(null)}
                      disabled={Boolean(deletingMessageId)}
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="button"
                      className="message-delete-confirm"
                      onClick={confirmDeleteMessage}
                      disabled={Boolean(deletingMessageId)}
                    >
                      {deletingMessageId ? "..." : t.delete}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <style jsx global>{`
          .messenger-chat {
            position: fixed;
            right: 28px;
            bottom: 25px;
            z-index: 9999;
            font-family: "DM Sans", sans-serif;
            color: #242521;
          }

          .chat-rtl {
            right: auto;
            left: 28px;
          }

          .messenger-launcher {
            position: relative;
            width: 62px;
            height: 62px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: none;
            border-radius: 50%;
            background: #b69b70;
            color: #ffffff;
            cursor: pointer;
            box-shadow: 0 8px 28px rgba(36, 37, 33, 0.22);
            transition: transform 0.25s ease, background 0.25s ease;
          }

          .messenger-launcher:hover {
            background: #242521;
            transform: translateY(-4px);
          }

          .messenger-launcher svg {
            width: 27px;
            height: 27px;
          }

          .messenger-unread-total {
            position: absolute;
            top: -5px;
            right: -5px;
            min-width: 21px;
            height: 21px;
            display: grid;
            place-items: center;
            padding: 0 5px;
            border: 2px solid #ffffff;
            border-radius: 20px;
            background: #963e32;
            color: #ffffff;
            font-size: 10px;
            font-weight: 700;
          }

          .messenger-window {
            position: relative;
            width: 380px;
            height: 570px;
            max-height: calc(100vh - 40px);
            display: flex;
            flex-direction: column;
            overflow: hidden;
            background: #ffffff;
            border: 1px solid #dedbd3;
            border-radius: 18px;
            box-shadow: 0 18px 60px rgba(36, 37, 33, 0.2);
            animation: chat-enter 0.25s ease;
          }

          @keyframes chat-enter {
            from {
              opacity: 0;
              transform: translateY(12px) scale(0.98);
            }
            to {
              opacity: 1;
              transform: translateY(0) scale(1);
            }
          }

          .messenger-header {
            min-height: 78px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 17px 19px;
            background: #242521;
            color: #ffffff;
          }

          .messenger-brand {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .messenger-avatar {
            width: 43px;
            height: 43px;
            display: grid;
            place-items: center;
            border: 1px solid rgba(255, 255, 255, 0.18);
            border-radius: 50%;
            background: #b69b70;
            color: white;
            font-family: "Manrope", sans-serif;
            font-size: 20px;
            font-weight: 700;
          }

          .messenger-header h3 {
            font-family: "Manrope", sans-serif;
            font-size: 15px;
            font-weight: 700;
          }

          .messenger-header p {
            display: flex;
            align-items: center;
            gap: 6px;
            margin-top: 5px;
            color: #d1cec5;
            font-size: 10px;
          }

          .online-dot {
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: #91a77d;
            box-shadow: 0 0 0 3px rgba(145, 167, 125, 0.12);
          }

          .messenger-close {
            width: 34px;
            height: 34px;
            display: grid;
            place-items: center;
            border: 1px solid rgba(255, 255, 255, 0.15);
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.08);
            color: white;
            font-size: 23px;
            cursor: pointer;
            transition: background 0.2s ease;
          }

          .messenger-close:hover {
            background: rgba(255, 255, 255, 0.18);
          }

          .messenger-projects {
            flex: 1;
            overflow-y: auto;
          }

          .messenger-section-heading {
            padding: 22px 20px 16px;
            border-bottom: 1px solid #dedbd3;
          }

          .messenger-section-heading h4 {
            margin-top: 8px;
            font-family: "Manrope", sans-serif;
            font-size: 16px;
            font-weight: 700;
          }

          .messenger-section-heading p {
            margin-top: 6px;
            color: #77766f;
            font-size: 11px;
          }

          .messenger-project-list {
            display: flex;
            flex-direction: column;
          }

          .messenger-project {
            width: 100%;
            display: flex;
            align-items: center;
            gap: 13px;
            padding: 16px 18px;
            border: none;
            border-bottom: 1px solid #eeeae2;
            background: white;
            color: #242521;
            text-align: start;
            cursor: pointer;
            transition: background 0.2s ease;
          }

          .messenger-project:hover {
            background: #f5f4f0;
          }

          .messenger-project.has-unread {
            background: #f5f4f0;
          }

          .messenger-project.has-unread .project-name-area strong {
            font-weight: 800;
          }

          .project-avatar {
            width: 44px;
            height: 44px;
            flex-shrink: 0;
            display: grid;
            place-items: center;
            border-radius: 50%;
            background: #ebe9e2;
            color: #a58b63;
            font-family: "Manrope", sans-serif;
            font-size: 17px;
            font-weight: 700;
          }

          .project-name-area {
            min-width: 0;
            flex: 1;
          }

          .project-name-area strong {
            display: block;
            overflow: hidden;
            color: #242521;
            font-size: 12px;
            font-weight: 700;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .project-name-area small {
            display: block;
            margin-top: 5px;
            color: #77766f;
            font-size: 10px;
            overflow-wrap: anywhere;
          }

          .project-name-area .project-email {
            color: #a58b63;
            font-size: 9px;
          }

          .project-arrow {
            color: #b69b70;
            font-size: 23px;
          }

          .unread-badge {
            min-width: 21px;
            height: 21px;
            display: grid;
            place-items: center;
            padding: 0 5px;
            border-radius: 20px;
            background: #963e32;
            color: #ffffff;
            font-size: 10px;
            font-weight: 700;
          }

          .messenger-empty {
            padding: 45px 20px;
            color: #77766f;
            font-size: 12px;
            line-height: 1.8;
            text-align: center;
          }

          .conversation-heading {
            padding: 13px 17px;
            border-bottom: 1px solid #dedbd3;
            background: #f5f4f0;
          }

          .conversation-back {
            border: none;
            background: transparent;
            color: #a58b63;
            font-family: inherit;
            font-size: 10px;
            cursor: pointer;
          }

          .conversation-heading h4 {
            margin-top: 9px;
            color: #242521;
            font-family: "Manrope", sans-serif;
            font-size: 14px;
            font-weight: 700;
          }

          .conversation-client {
            margin-top: 5px;
            color: #77766f;
            font-size: 10px;
            overflow-wrap: anywhere;
          }

          .messenger-messages {
            flex: 1;
            overflow-y: auto;
            padding: 18px 15px;
            background: #f8f7f4;
            scroll-behavior: smooth;
          }

          .message-row {
            display: flex;
            margin-bottom: 14px;
          }

          .message-row.mine {
            justify-content: flex-end;
          }

          .message-row.theirs {
            justify-content: flex-start;
          }

          .message-bubble {
            max-width: 84%;
            min-width: 90px;
            padding: 11px 13px 9px;
            border: 1px solid #e8e5dd;
            border-radius: 15px 15px 15px 4px;
            background: #ffffff;
            color: #242521;
            overflow-wrap: anywhere;
            box-shadow: 0 2px 7px rgba(36, 37, 33, 0.035);
          }

          .mine .message-bubble {
            border-color: #b69b70;
            border-radius: 15px 15px 4px 15px;
            background: #b69b70;
            color: #ffffff;
          }

          .message-sender {
            display: block;
            margin-bottom: 6px;
            color: #a58b63;
            font-size: 10px;
            font-weight: 700;
          }

          .mine .message-sender {
            color: rgba(255, 255, 255, 0.8);
          }

          .message-bubble p {
            font-size: 12px;
            line-height: 1.65;
            white-space: pre-wrap;
          }

          .message-deleted {
            margin: 4px 0;
            color: inherit;
            font-size: 11px !important;
            font-style: italic;
            opacity: 0.72;
          }

          .message-attachment {
            margin: 7px 0;
            max-width: 100%;
          }

          .chat-image {
            display: block;
            width: 100%;
            max-width: 245px;
            max-height: 270px;
            object-fit: contain;
            border-radius: 10px;
            background: rgba(0, 0, 0, 0.06);
          }

          .chat-video {
            display: block;
            width: 100%;
            max-width: 260px;
            max-height: 230px;
            border-radius: 10px;
            background: #242521;
          }

          .attachment-loading {
            display: block;
            padding: 10px;
            font-size: 10px;
            opacity: 0.75;
          }

          .message-footer {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 8px;
          }

          .message-bubble time {
            display: block;
            font-size: 9px;
            opacity: 0.68;
          }

          .message-read-status {
            display: inline-flex;
            align-items: center;
            gap: 3px;
            font-size: 9px;
            opacity: 0.85;
          }

          .message-read-status svg {
            width: 13px;
            height: 10px;
          }

          .message-edited {
            font-size: 9px;
            font-style: italic;
            opacity: 0.7;
          }

          .message-reply-quote {
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin: 5px 0 9px;
            padding: 8px 10px;
            border-left: 3px solid #b69b70;
            border-radius: 4px;
            background: rgba(36, 37, 33, 0.055);
            color: #242521;
            text-align: left;
          }

          .message-reply-quote strong {
            color: #a58b63;
            font-size: 10px;
          }

          .message-reply-quote span {
            display: -webkit-box;
            overflow: hidden;
            font-size: 10px;
            line-height: 1.5;
            opacity: 0.8;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
          }

          .mine .message-reply-quote {
            border-left-color: rgba(255, 255, 255, 0.85);
            background: rgba(255, 255, 255, 0.2);
            color: #ffffff;
          }

          .mine .message-reply-quote strong {
            color: #ffffff;
          }

          .message-actions {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 8px;
            padding-top: 6px;
            border-top: 1px solid rgba(120, 110, 90, 0.13);
          }

          .message-actions button {
            padding: 2px 0;
            border: none;
            background: transparent;
            color: #8d7654;
            font-family: inherit;
            font-size: 9px;
            font-weight: 600;
            cursor: pointer;
          }

          .mine .message-actions button {
            color: rgba(255, 255, 255, 0.9);
          }

          .message-actions button:hover {
            text-decoration: underline;
          }

          .message-actions button:disabled {
            opacity: 0.45;
            cursor: not-allowed;
          }

          .message-actions .message-delete-action {
            color: #963e32;
          }

          .mine .message-actions .message-delete-action {
            color: #ffffff;
          }

          .voice-player {
            width: 265px;
            max-width: 100%;
            min-height: 68px;
            display: flex;
            align-items: center;
            gap: 11px;
            padding: 10px 12px;
            border: none;
            border-radius: 18px;
            background: #eeece6;
            color: #242521;
          }

          .voice-player-mine {
            background: rgba(255, 255, 255, 0.19);
            color: #ffffff;
          }

          .voice-player audio {
            display: none;
          }

          .voice-play-button {
            width: 43px;
            height: 43px;
            flex-shrink: 0;
            display: grid;
            place-items: center;
            border: none;
            border-radius: 50%;
            background: #242521;
            color: #ffffff;
            cursor: pointer;
            transition: transform 0.2s ease, background 0.2s ease;
          }

          .voice-play-button:hover {
            transform: scale(1.06);
            background: #a58b63;
          }

          .voice-player-mine .voice-play-button {
            background: #ffffff;
            color: #a58b63;
          }

          .voice-play-button svg {
            width: 19px;
            height: 19px;
          }

          .voice-player-content {
            min-width: 0;
            flex: 1;
          }

          .voice-waveform {
            position: relative;
            height: 38px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 2px;
            overflow: hidden;
            cursor: pointer;
            user-select: none;
          }

          .wave-bar {
            width: 3px;
            min-width: 2px;
            min-height: 4px;
            flex: 1;
            display: block;
            border-radius: 5px;
            background: #c7c2b7;
            transition: background 0.15s ease;
          }

          .wave-bar-played {
            background: #a58b63;
          }

          .voice-player-mine .wave-bar {
            background: rgba(255, 255, 255, 0.42);
          }

          .voice-player-mine .wave-bar-played {
            background: #ffffff;
          }

          .voice-progress-dot {
            position: absolute;
            top: 50%;
            width: 9px;
            height: 9px;
            border: 2px solid #a58b63;
            border-radius: 50%;
            background: #ffffff;
            transform: translate(-50%, -50%);
            pointer-events: none;
            box-shadow: 0 1px 4px rgba(0, 0, 0, 0.16);
            will-change: left;
          }

          .voice-player-mine .voice-progress-dot {
            border-color: #ffffff;
            background: #b69b70;
          }

          .voice-player-meta {
            display: flex;
            justify-content: flex-start;
            margin-top: 3px;
            color: #77766f;
            font-size: 10px;
            font-weight: 500;
            font-variant-numeric: tabular-nums;
          }

          .voice-player-mine .voice-player-meta {
            color: rgba(255, 255, 255, 0.9);
          }

          .composer-context {
            position: relative;
            display: flex;
            align-items: center;
            gap: 11px;
            margin: 0 12px;
            padding: 11px 12px;
            border: 1px solid #e7e3da;
            border-bottom: none;
            border-radius: 12px 12px 0 0;
            background: #f8f7f4;
          }

          .composer-context-content {
            min-width: 0;
            flex: 1;
            display: flex;
            flex-direction: column;
            gap: 4px;
            padding-left: 10px;
            border-left: 3px solid #b69b70;
          }

          .composer-context-content span {
            color: #a58b63;
            font-size: 9px;
            font-weight: 700;
            letter-spacing: 0.02em;
          }

          .composer-context-content strong {
            overflow: hidden;
            color: #55544e;
            font-size: 10px;
            font-weight: 500;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .composer-context-edit {
            background: #f3f1ec;
          }

          .composer-context > button {
            width: 27px;
            height: 27px;
            flex-shrink: 0;
            display: grid;
            place-items: center;
            border: 1px solid #e2ded5;
            border-radius: 50%;
            background: #ffffff;
            color: #77766f;
            font-size: 18px;
            cursor: pointer;
            transition: background 0.2s ease, color 0.2s ease;
          }

          .composer-context > button:hover {
            background: #242521;
            color: #ffffff;
          }

          .message-delete-overlay {
            position: absolute;
            inset: 0;
            z-index: 30;
            display: grid;
            place-items: center;
            padding: 20px;
            background: rgba(36, 37, 33, 0.48);
            backdrop-filter: blur(3px);
            animation: delete-overlay-enter 0.18s ease;
          }

          .message-delete-dialog {
            width: min(100%, 310px);
            padding: 25px 22px 20px;
            border: 1px solid #dedbd3;
            border-radius: 16px;
            background: #ffffff;
            color: #242521;
            text-align: center;
            box-shadow: 0 18px 55px rgba(36, 37, 33, 0.24);
            animation: delete-dialog-enter 0.2s ease;
          }

          .message-delete-icon {
            width: 43px;
            height: 43px;
            display: grid;
            place-items: center;
            margin: 0 auto 13px;
            border-radius: 50%;
            background: #f4e9e6;
            color: #963e32;
          }

          .message-delete-icon svg {
            width: 21px;
            height: 21px;
          }

          .message-delete-dialog h3 {
            margin: 0;
            color: #242521;
            font-family: "Manrope", sans-serif;
            font-size: 15px;
            font-weight: 700;
          }

          .message-delete-dialog p {
            margin: 9px 0 5px;
            color: #55544e;
            font-size: 11px;
            line-height: 1.6;
          }

          .message-delete-dialog small {
            display: block;
            color: #88867e;
            font-size: 9px;
            line-height: 1.6;
          }

          .message-delete-dialog-actions {
            display: flex;
            gap: 9px;
            margin-top: 20px;
          }

          .message-delete-dialog-actions button {
            min-height: 37px;
            flex: 1;
            padding: 0 12px;
            border-radius: 22px;
            font-family: "DM Sans", sans-serif;
            font-size: 10px;
            font-weight: 700;
            cursor: pointer;
            transition: background 0.2s ease, transform 0.2s ease;
          }

          .message-delete-cancel {
            border: 1px solid #dedbd3;
            background: #f5f4f0;
            color: #55544e;
          }

          .message-delete-confirm {
            border: 1px solid #963e32;
            background: #963e32;
            color: #ffffff;
          }

          .message-delete-dialog-actions button:hover:not(:disabled) {
            transform: translateY(-1px);
          }

          .message-delete-dialog-actions button:disabled {
            opacity: 0.55;
            cursor: not-allowed;
          }

          @keyframes delete-overlay-enter {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes delete-dialog-enter {
            from { opacity: 0; transform: translateY(7px) scale(0.98); }
            to { opacity: 1; transform: translateY(0) scale(1); }
          }

          .messenger-input {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 12px;
            border-top: 1px solid #e9e6df;
            background: #ffffff;
          }

          .composer-field {
            min-width: 0;
            flex: 1;
          }

          .composer-field input {
            width: 100%;
            height: 42px;
            padding: 0 14px;
            border: 1px solid #e7e3da;
            border-radius: 24px;
            outline: none;
            background: #f8f7f4;
            color: #242521;
            font-family: inherit;
            font-size: 11px;
            transition: border 0.2s ease, background 0.2s ease;
          }

          .composer-field input:focus {
            border-color: #b69b70;
            background: #ffffff;
          }

          .composer-field input::placeholder {
            color: #99968e;
          }

          .composer-icon-button {
            width: 38px;
            height: 38px;
            flex-shrink: 0;
            display: grid;
            place-items: center;
            border: none;
            border-radius: 50%;
            background: #f3f1ec;
            color: #a58b63;
            cursor: pointer;
            transition: background 0.2s ease, transform 0.2s ease;
          }

          .composer-icon-button:hover {
            transform: translateY(-2px);
            background: #ebe6dc;
          }

          .composer-icon-button svg {
            width: 19px;
            height: 19px;
          }

          .voice-button.is-recording {
            background: #963e32;
            color: #ffffff;
            animation: recording-pulse 1.3s infinite;
          }

          @keyframes recording-pulse {
            0% {
              box-shadow: 0 0 0 0 rgba(150, 62, 50, 0.35);
            }
            70% {
              box-shadow: 0 0 0 8px rgba(150, 62, 50, 0);
            }
            100% {
              box-shadow: 0 0 0 0 rgba(150, 62, 50, 0);
            }
          }

          .send-button {
            width: 39px;
            height: 39px;
            flex-shrink: 0;
            display: grid;
            place-items: center;
            border: none;
            border-radius: 50%;
            background: #b69b70;
            color: #ffffff;
            cursor: pointer;
            transition: background 0.2s ease, transform 0.2s ease;
          }

          .send-button:hover:not(:disabled) {
            transform: scale(1.06);
            background: #242521;
          }

          .send-button:disabled {
            opacity: 0.45;
            cursor: not-allowed;
          }

          .send-button svg {
            width: 18px;
            height: 18px;
          }

          .send-loading {
            font-size: 13px;
          }

          .recording-panel {
            display: flex;
            align-items: center;
            gap: 9px;
            padding: 10px 14px;
            border-top: 1px solid #eee7df;
            background: #fbf7f5;
            color: #242521;
          }

          .recording-live-dot {
            width: 9px;
            height: 9px;
            flex-shrink: 0;
            border-radius: 50%;
            background: #963e32;
            animation: live-blink 1s infinite;
          }

          @keyframes live-blink {
            50% {
              opacity: 0.3;
            }
          }

          .recording-label {
            min-width: 0;
            flex: 1;
            color: #77766f;
            font-size: 10px;
          }

          .recording-panel strong {
            color: #963e32;
            font-size: 11px;
            font-variant-numeric: tabular-nums;
          }

          .recording-stop {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 7px 10px;
            border: none;
            border-radius: 20px;
            background: #963e32;
            color: #ffffff;
            font-family: inherit;
            font-size: 10px;
            cursor: pointer;
          }

          .recording-stop-icon {
            width: 9px;
            height: 9px;
            display: inline-block;
            border-radius: 2px;
            background: currentColor;
          }

          .messenger-input button:disabled {
            opacity: 0.5;
            cursor: not-allowed;
          }

          .messenger-error {
            padding: 7px 12px;
            color: #963e32;
            font-size: 11px;
          }

          .uploading-indicator {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 9px 13px;
            color: #a58b63;
            font-size: 10px;
          }

          .upload-spinner {
            width: 13px;
            height: 13px;
            border: 2px solid #e8e1d5;
            border-top-color: #b69b70;
            border-radius: 50%;
            animation: spin 0.7s linear infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }

          @media (max-width: 480px) {
            .messenger-chat {
              right: 12px;
              bottom: 12px;
            }

            .chat-rtl {
              right: auto;
              left: 12px;
            }

            .messenger-window {
              width: calc(100vw - 24px);
              height: min(570px, calc(100vh - 24px));
              border-radius: 16px;
            }

            .voice-player {
              width: 245px;
            }

            .recording-panel {
              gap: 6px;
              padding: 9px;
            }

            .recording-label {
              font-size: 9px;
            }

            .recording-stop {
              padding: 7px 8px;
              font-size: 9px;
            }
          }

          .chat-rtl .message-bubble {
            text-align: right;
          }

          .chat-rtl .message-reply-quote {
            border-left: none;
            border-right: 3px solid #b69b70;
            text-align: right;
          }

          .chat-rtl .mine .message-reply-quote {
            border-right-color: rgba(255, 255, 255, 0.85);
          }

          .chat-rtl .voice-player {
            direction: ltr;
          }

          .chat-rtl .messenger-input {
            direction: rtl;
          }

          .chat-rtl .composer-context-content {
            padding-left: 0;
            padding-right: 9px;
            border-left: none;
            border-right: 3px solid #b69b70;
          }
        `}</style>
      </div>
    ),
    document.body
  );
}