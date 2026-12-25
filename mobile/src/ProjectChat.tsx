
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { supabase } from "./supabase";
import "./ProjectChat.css";

type Language = "en" | "fr" | "ar";
type AttachmentType = "image" | "video" | "audio";

type Message = {
  id: string;
  project_id: string;
  sender_id: string;
  message: string;
  original_message?: string | null;
  created_at: string;
  read_at: string | null;
  attachment_path?: string | null;
  attachment_type?: AttachmentType | null;
  attachment_name?: string | null;
  edited_at?: string | null;
  deleted_at?: string | null;
};

type ProjectChatProps = {
  projectId: string;
  projectName: string;
  language: Language;
  onLanguageChange: (language: Language) => void;
  onBack: () => void;
  showLanguageSelector?: boolean;
};

const API_BASE = "https://archi-pure.vercel.app";
const LOGO_PATH = "/archi-pure-logo.jpg.png";
const EDIT_DELETE_LIMIT = 10 * 60 * 1000;

const translations = {
  en: {
    title: "Project conversation",
    subtitle: "Archi Pure team",
    back: "Back to projects",
    placeholder: "Write a message...",
    send: "Send",
    loading: "Loading messages...",
    sending: "Sending...",
    uploading: "Uploading...",
    empty: "No messages yet",
    emptyText: "Start a conversation with the Archi Pure team.",
    error: "Something went wrong. Please try again.",
    retry: "Try again",
    you: "You",
    team: "Archi Pure",
    sent: "Sent",
    seen: "Seen",
    conversation: "YOUR CONVERSATION",
    photo: "Photo",
    video: "Video",
    voice: "Voice message",
    attach: "Attach a file",
    record: "Record voice message",
    stop: "Stop recording",
    recording: "Recording...",
    uploadError: "Unable to upload this file. Please try again.",
    recordingError: "Microphone access is unavailable or was denied.",
    unsupported: "Voice recording is not supported by this browser.",
    fileTooLarge: "The file must be smaller than 50 MB.",
    edit: "Edit",
    delete: "Delete",
    save: "Save changes",
    cancel: "Cancel",
    edited: "Edited",
    showOriginal: "View original message",
    hideOriginal: "Hide original message",
    originalMessage: "Original message",
    deleted: "This message was deleted",
    deleteTitle: "Delete message?",
    deleteDescription:
      "This message will be deleted for everyone. This action cannot be undone.",
    confirmDelete: "Delete message",
    editPlaceholder: "Edit your message...",
    editError: "Unable to edit this message. Please try again.",
    deleteError: "Unable to delete this message. Please try again.",
    expired: "Messages can only be edited or deleted within 10 minutes.",
    playVoice: "Play voice message",
    pauseVoice: "Pause voice message",
    audioProgress: "Audio progress",
    playVideo: "Play video",
    pauseVideo: "Pause video",
    videoProgress: "Video progress",
  },
  fr: {
    title: "Conversation du projet",
    subtitle: "Équipe Archi Pure",
    back: "Retour aux projets",
    placeholder: "Écrivez un message...",
    send: "Envoyer",
    loading: "Chargement des messages...",
    sending: "Envoi...",
    uploading: "Téléversement...",
    empty: "Aucun message pour le moment",
    emptyText: "Commencez une conversation avec l'équipe Archi Pure.",
    error: "Une erreur est survenue. Veuillez réessayer.",
    retry: "Réessayer",
    you: "Vous",
    team: "Archi Pure",
    sent: "Envoyé",
    seen: "Vu",
    conversation: "VOTRE CONVERSATION",
    photo: "Photo",
    video: "Vidéo",
    voice: "Message vocal",
    attach: "Joindre un fichier",
    record: "Enregistrer un message vocal",
    stop: "Arrêter l'enregistrement",
    recording: "Enregistrement...",
    uploadError: "Impossible d'envoyer ce fichier. Veuillez réessayer.",
    recordingError: "L'accès au microphone est indisponible ou refusé.",
    unsupported: "L'enregistrement vocal n'est pas pris en charge.",
    fileTooLarge: "Le fichier doit faire moins de 50 Mo.",
    edit: "Modifier",
    delete: "Supprimer",
    save: "Enregistrer",
    cancel: "Annuler",
    edited: "Modifié",
    showOriginal: "Voir le message original",
    hideOriginal: "Masquer le message original",
    originalMessage: "Message original",
    deleted: "Ce message a été supprimé",
    deleteTitle: "Supprimer le message ?",
    deleteDescription:
      "Ce message sera supprimé pour tout le monde. Cette action est irréversible.",
    confirmDelete: "Supprimer le message",
    editPlaceholder: "Modifier votre message...",
    editError: "Impossible de modifier ce message. Veuillez réessayer.",
    deleteError: "Impossible de supprimer ce message. Veuillez réessayer.",
    expired:
      "Les messages ne peuvent être modifiés ou supprimés que pendant 10 minutes.",
    playVoice: "Lire le message vocal",
    pauseVoice: "Mettre en pause le message vocal",
    audioProgress: "Progression audio",
    playVideo: "Lire la vidéo",
    pauseVideo: "Mettre en pause la vidéo",
    videoProgress: "Progression vidéo",
  },
  ar: {
    title: "محادثة المشروع",
    subtitle: "فريق Archi Pure",
    back: "العودة إلى المشاريع",
    placeholder: "اكتب رسالتك...",
    send: "إرسال",
    loading: "جارٍ تحميل الرسائل...",
    sending: "جارٍ الإرسال...",
    uploading: "جارٍ رفع الملف...",
    empty: "لا توجد رسائل بعد",
    emptyText: "ابدأ محادثة مع فريق Archi Pure.",
    error: "حدث خطأ. يرجى المحاولة مرة أخرى.",
    retry: "إعادة المحاولة",
    you: "أنت",
    team: "Archi Pure",
    sent: "تم الإرسال",
    seen: "تمت المشاهدة",
    conversation: "محادثتك",
    photo: "صورة",
    video: "فيديو",
    voice: "رسالة صوتية",
    attach: "إرفاق ملف",
    record: "تسجيل رسالة صوتية",
    stop: "إيقاف التسجيل",
    recording: "جارٍ التسجيل...",
    uploadError: "تعذر رفع الملف. يرجى المحاولة مرة أخرى.",
    recordingError: "الميكروفون غير متاح أو تم رفض الوصول إليه.",
    unsupported: "تسجيل الصوت غير مدعوم في هذا المتصفح.",
    fileTooLarge: "يجب أن يكون حجم الملف أقل من 50 ميغابايت.",
    edit: "تعديل",
    delete: "حذف",
    save: "حفظ التغييرات",
    cancel: "إلغاء",
    edited: "تم التعديل",
    showOriginal: "عرض الرسالة الأصلية",
    hideOriginal: "إخفاء الرسالة الأصلية",
    originalMessage: "الرسالة الأصلية",
    deleted: "تم حذف هذه الرسالة",
    deleteTitle: "حذف الرسالة؟",
    deleteDescription:
      "سيتم حذف هذه الرسالة لدى الجميع. لا يمكن التراجع عن هذا الإجراء.",
    confirmDelete: "حذف الرسالة",
    editPlaceholder: "قم بتعديل رسالتك...",
    editError: "تعذر تعديل الرسالة. يرجى المحاولة مرة أخرى.",
    deleteError: "تعذر حذف الرسالة. يرجى المحاولة مرة أخرى.",
    expired: "يمكن تعديل الرسائل أو حذفها خلال 10 دقائق فقط.",
    playVoice: "تشغيل الرسالة الصوتية",
    pauseVoice: "إيقاف الرسالة الصوتية مؤقتاً",
    audioProgress: "تقدم الصوت",
    playVideo: "تشغيل الفيديو",
    pauseVideo: "إيقاف الفيديو مؤقتاً",
    videoProgress: "تقدم الفيديو",
  },
};

type MediaTranslations = {
  playVoice: string;
  pauseVoice: string;
  audioProgress: string;
  playVideo: string;
  pauseVideo: string;
  videoProgress: string;
};

function formatMediaTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);

  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function AudioAttachment({
  url,
  labels,
}: {
  url: string;
  labels: MediaTranslations;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const progress =
    duration > 0
      ? Math.min((currentTime / duration) * 100, 100)
      : 0;

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio || !playing) return;

    const updateProgress = () => {
      if (!audio.paused && !audio.ended) {
        setCurrentTime(audio.currentTime);
        animationFrameRef.current =
          requestAnimationFrame(updateProgress);
      }
    };

    animationFrameRef.current =
      requestAnimationFrame(updateProgress);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [playing]);

  async function togglePlayback() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setPlaying(true);
      } catch (error) {
        console.error("Audio playback error:", error);
        setPlaying(false);
      }
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  function seek(event: ChangeEvent<HTMLInputElement>) {
    const audio = audioRef.current;
    if (!audio || !duration) return;

    const nextTime = (Number(event.target.value) / 100) * duration;

    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  return (
    <div className="project-audio-player">
      <audio
        ref={audioRef}
        src={url}
        preload="metadata"
        onLoadedMetadata={(event) => {
          const value = event.currentTarget.duration;
          if (Number.isFinite(value)) setDuration(value);
        }}
        onDurationChange={(event) => {
          const value = event.currentTarget.duration;
          if (Number.isFinite(value)) setDuration(value);
        }}
        onTimeUpdate={(event) =>
          setCurrentTime(event.currentTarget.currentTime)
        }
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
      />

      <button
        type="button"
        className="project-audio-play"
        onClick={togglePlayback}
        aria-label={playing ? labels.pauseVoice : labels.playVoice}
      >
        {playing ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5h3v14H8zM14 5h3v14h-3z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        )}
      </button>

      <div className="project-audio-content">
        <div className="project-audio-waveform" aria-hidden="true">
          {[
            12, 20, 15, 26, 18, 30, 22, 15, 25, 18,
            32, 21, 14, 26, 18, 30, 16, 24, 13, 20,
            28, 17, 23, 14, 26, 19, 30, 16, 22, 12,
          ].map((height, index) => (
            <span
              key={index}
              className={index / 30 <= progress / 100 ? "played" : ""}
              style={{ height: `${height}px` }}
            />
          ))}
        </div>

        <div className="project-audio-bottom">
          <span>{formatMediaTime(currentTime)}</span>

          <input
            className="project-audio-progress"
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={progress}
            onChange={seek}
            aria-label={labels.audioProgress}
            style={
              { "--audio-progress": `${progress}%` } as React.CSSProperties
            }
          />

          <span>{formatMediaTime(duration)}</span>
        </div>
      </div>

      <span className="project-audio-symbol" aria-hidden="true">
        ♪
      </span>
    </div>
  );
}

function VideoAttachment({
  url,
  labels,
}: {
  url: string;
  labels: MediaTranslations;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const progress =
    duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
        setPlaying(true);
      } catch (error) {
        console.error("Video playback error:", error);
        setPlaying(false);
      }
    } else {
      video.pause();
      setPlaying(false);
    }
  }

  function seek(event: ChangeEvent<HTMLInputElement>) {
    const video = videoRef.current;
    if (!video || !duration) return;

    const nextTime = (Number(event.target.value) / 100) * duration;
    video.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  return (
    <div className="project-video-player">
      <video
        ref={videoRef}
        className="project-attachment-video"
        src={url}
        playsInline
        preload="metadata"
        onLoadedMetadata={(event) => {
          const value = event.currentTarget.duration;
          if (Number.isFinite(value)) setDuration(value);
        }}
        onDurationChange={(event) => {
          const value = event.currentTarget.duration;
          if (Number.isFinite(value)) setDuration(value);
        }}
        onTimeUpdate={(event) =>
          setCurrentTime(event.currentTarget.currentTime)
        }
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onClick={togglePlayback}
      />

      {!playing && (
        <button
          type="button"
          className="project-video-center-play"
          onClick={togglePlayback}
          aria-label={labels.playVideo}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </button>
      )}

      <div className="project-video-controls">
        <button
          type="button"
          className="project-video-toggle"
          onClick={togglePlayback}
          aria-label={playing ? labels.pauseVideo : labels.playVideo}
        >
          {playing ? "Ⅱ" : "▶"}
        </button>

        <span>{formatMediaTime(currentTime)}</span>

        <input
          className="project-video-progress"
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={seek}
          aria-label={labels.videoProgress}
          style={{ "--video-progress": `${progress}%` } as React.CSSProperties}
        />

        <span>{formatMediaTime(duration)}</span>
      </div>
    </div>
  );
}

export default function ProjectChat({
  projectId,
  projectName,
  language,
  onLanguageChange,
  onBack,
  showLanguageSelector = true,
}: ProjectChatProps) {
  const t = translations[language];
  const isArabic = language === "ar";

  const [messages, setMessages] = useState<Message[]>([]);
  const [userId, setUserId] = useState("");
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const [signedUrls, setSignedUrls] = useState<Record<string, string>>({});

  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [savingMessage, setSavingMessage] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Message | null>(null);
  const [deletingMessage, setDeletingMessage] = useState(false);

  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(
    null
  );

  const bottomRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef(true);
  const userIdRef = useRef("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recordingChunksRef = useRef<Blob[]>([]);

  async function getAccessToken() {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!session?.access_token) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    return session.access_token;
  }

  async function signAttachmentPaths(paths: string[]) {
    const uniquePaths = [...new Set(paths.filter(Boolean))];

    if (uniquePaths.length === 0) return;

    try {
      const token = await getAccessToken();

      const response = await fetch(`${API_BASE}/api/chat/sign`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectId,
          paths: uniquePaths,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || t.error);
      }

      if (activeRef.current && result.signedUrls) {
        setSignedUrls((previous) => ({
          ...previous,
          ...result.signedUrls,
        }));
      }
    } catch (err) {
      console.error("Attachment signing error:", err);
    }
  }

  async function markAsRead() {
    const { error: readError } = await supabase.rpc(
      "mark_project_messages_read",
      { p_project_id: projectId }
    );

    if (readError) {
      console.error("Mark messages as read error:", readError);
    }
  }

  async function loadMessages() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("No authenticated user.");

      if (!activeRef.current) return;

      userIdRef.current = user.id;
      setUserId(user.id);

      const { data, error: messagesError } = await supabase
        .from("project_messages")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: true });

      if (messagesError) throw messagesError;

      if (!activeRef.current) return;

      const loadedMessages = (data ?? []) as Message[];
      setMessages(loadedMessages);

      const paths = loadedMessages
        .filter((item) => !item.deleted_at)
        .map((item) => item.attachment_path)
        .filter((path): path is string => Boolean(path));

      await signAttachmentPaths(paths);
      await markAsRead();
    } catch (err) {
      console.error("Project chat loading error:", err);

      if (activeRef.current) {
        setError(t.error);
      }
    } finally {
      if (activeRef.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    activeRef.current = true;
    userIdRef.current = "";

    loadMessages();

    const channel = supabase
      .channel(`mobile-project-chat-${projectId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "project_messages",
          filter: `project_id=eq.${projectId}`,
        },
        async (payload) => {
          const newMessage = payload.new as Message;

          if (!activeRef.current) return;

          setMessages((previous) => {
            if (previous.some((item) => item.id === newMessage.id)) {
              return previous;
            }

            return [...previous, newMessage].sort(
              (a, b) =>
                new Date(a.created_at).getTime() -
                new Date(b.created_at).getTime()
            );
          });

          if (newMessage.attachment_path && !newMessage.deleted_at) {
            await signAttachmentPaths([newMessage.attachment_path]);
          }

          if (
            newMessage.sender_id !== userIdRef.current &&
            userIdRef.current
          ) {
            await markAsRead();
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "project_messages",
          filter: `project_id=eq.${projectId}`,
        },
        (payload) => {
          const updatedMessage = payload.new as Message;

          if (!activeRef.current) return;

          setMessages((previous) =>
            previous.map((item) =>
              item.id === updatedMessage.id ? updatedMessage : item
            )
          );

          if (updatedMessage.deleted_at) {
            setSignedUrls((previous) => {
              const next = { ...previous };
              if (updatedMessage.attachment_path) {
                delete next[updatedMessage.attachment_path];
              }
              return next;
            });
          }
        }
      )
      .subscribe();

    return () => {
      activeRef.current = false;
      userIdRef.current = "";
      supabase.removeChannel(channel);
      stopMediaStream();
    };
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  function stopMediaStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  function isDeleted(item: Message) {
    return Boolean(item.deleted_at) || item.message === "[deleted]";
  }

  function canManageMessage(item: Message) {
    if (item.sender_id !== userId || isDeleted(item)) return false;

    const age = Date.now() - new Date(item.created_at).getTime();

    return (
      Number.isFinite(age) &&
      age >= 0 &&
      age <= EDIT_DELETE_LIMIT
    );
  }

  function toggleOriginalMessage(item: Message) {
    if (!item.original_message || item.original_message === item.message) {
      return;
    }

    setExpandedHistoryId((previous) =>
      previous === item.id ? null : item.id
    );
  }

  async function uploadAttachment(file: File) {
    if (file.size > 50 * 1024 * 1024) {
      setError(t.fileTooLarge);
      return;
    }

    setUploading(true);
    setError("");

    try {
      const token = await getAccessToken();
      const formData = new FormData();

      formData.append("projectId", projectId);
      formData.append("file", file);

      const response = await fetch(`${API_BASE}/api/chat/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.message) {
        throw new Error(result.error || t.uploadError);
      }

      const uploadedMessage = result.message as Message;

      setMessages((previous) => {
        if (previous.some((item) => item.id === uploadedMessage.id)) {
          return previous;
        }

        return [...previous, uploadedMessage].sort(
          (a, b) =>
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
        );
      });

      if (uploadedMessage.attachment_path) {
        await signAttachmentPaths([uploadedMessage.attachment_path]);
      }
    } catch (err) {
      console.error("Attachment upload error:", err);
      setError(err instanceof Error ? err.message : t.uploadError);
    } finally {
      setUploading(false);
    }
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (file) {
      await uploadAttachment(file);
    }

    event.target.value = "";
  }

  async function startVoiceRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError(t.unsupported);
      return;
    }

    try {
      setError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      streamRef.current = stream;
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

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordingChunksRef.current.push(event.data);
        }
      };

      recorder.onerror = () => {
        setError(t.recordingError);
        setRecording(false);
        stopMediaStream();
      };

      recorder.onstop = async () => {
        const blobType = recorder.mimeType || "audio/webm";
        const blob = new Blob(recordingChunksRef.current, {
          type: blobType,
        });

        recordingChunksRef.current = [];
        stopMediaStream();

        if (blob.size > 0) {
          const extension = blobType.includes("mp4") ? "mp4" : "webm";

          const file = new File(
            [blob],
            `voice-message-${Date.now()}.${extension}`,
            { type: blobType }
          );

          await uploadAttachment(file);
        }
      };

      recorder.start();
      setRecording(true);
    } catch (err) {
      console.error("Voice recording error:", err);
      setError(t.recordingError);
      stopMediaStream();
    }
  }

  function stopVoiceRecording() {
    if (recorderRef.current?.state === "recording") {
      recorderRef.current.stop();
    }

    setRecording(false);
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanMessage = draft.trim();

    if (!cleanMessage || !userId || sending || uploading) return;

    setSending(true);
    setError("");

    try {
      const { error: sendError } = await supabase
        .from("project_messages")
        .insert({
          project_id: projectId,
          sender_id: userId,
          message: cleanMessage,
        });

      if (sendError) throw sendError;

      setDraft("");
    } catch (err) {
      console.error("Message sending error:", err);
      setError(t.error);
    } finally {
      setSending(false);
    }
  }

  function startEditing(item: Message) {
    if (!canManageMessage(item)) {
      setError(t.expired);
      return;
    }

    if (item.attachment_path) return;

    setEditingMessageId(item.id);
    setEditDraft(item.message);
    setError("");
  }

  function cancelEditing() {
    setEditingMessageId(null);
    setEditDraft("");
  }

  async function saveEditedMessage(messageId: string) {
    const cleanMessage = editDraft.trim();

    if (!cleanMessage || savingMessage) return;

    const target = messages.find((item) => item.id === messageId);

    if (!target || !canManageMessage(target)) {
      setError(t.expired);
      cancelEditing();
      return;
    }

    setSavingMessage(true);
    setError("");

    try {
      const token = await getAccessToken();

      const response = await fetch(`${API_BASE}/api/chat/message`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messageId,
          message: cleanMessage,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.message) {
        throw new Error(result.error || t.editError);
      }

      const updatedMessage = result.message as Message;

      setMessages((previous) =>
        previous.map((item) =>
          item.id === messageId ? updatedMessage : item
        )
      );

      setExpandedHistoryId(null);
      cancelEditing();
    } catch (err) {
      console.error("Message edit error:", err);
      setError(err instanceof Error ? err.message : t.editError);
    } finally {
      setSavingMessage(false);
    }
  }

  async function confirmDeleteMessage() {
    if (!deleteTarget || deletingMessage) return;

    const messageId = deleteTarget.id;
    const target = messages.find((item) => item.id === messageId);

    if (!target || !canManageMessage(target)) {
      setError(t.expired);
      setDeleteTarget(null);
      return;
    }

    setDeletingMessage(true);
    setError("");

    try {
      const token = await getAccessToken();

      const response = await fetch(`${API_BASE}/api/chat/message`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ messageId }),
      });

      const result = await response.json();

      if (!response.ok || !result.message) {
        throw new Error(result.error || t.deleteError);
      }

      const deletedMessage = result.message as Message;

      setMessages((previous) =>
        previous.map((item) =>
          item.id === messageId ? deletedMessage : item
        )
      );

      if (deleteTarget.attachment_path) {
        setSignedUrls((previous) => {
          const next = { ...previous };
          delete next[deleteTarget.attachment_path!];
          return next;
        });
      }

      setExpandedHistoryId(null);
      setDeleteTarget(null);

      if (editingMessageId === messageId) {
        cancelEditing();
      }
    } catch (err) {
      console.error("Message delete error:", err);
      setError(err instanceof Error ? err.message : t.deleteError);
    } finally {
      setDeletingMessage(false);
    }
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat(
      language === "fr"
        ? "fr-FR"
        : language === "ar"
          ? "ar-DZ"
          : "en-GB",
      {
        dateStyle: "short",
        timeStyle: "short",
      }
    ).format(new Date(date));
  }

  function renderAttachment(item: Message) {
    if (!item.attachment_path || !item.attachment_type) return null;

    const url = signedUrls[item.attachment_path];

    if (!url) {
      return (
        <div className="project-attachment-loading">
          {t.loading}
        </div>
      );
    }

    if (item.attachment_type === "image") {
      return (
        <a
          className="project-attachment-image-link"
          href={url}
          target="_blank"
          rel="noreferrer"
        >
          <img
            className="project-attachment-image"
            src={url}
            alt={item.attachment_name || t.photo}
            loading="lazy"
          />
        </a>
      );
    }

    if (item.attachment_type === "video") {
      return (
        <VideoAttachment
          url={url}
          labels={t}
        />
      );
    }

    if (item.attachment_type === "audio") {
      return (
        <AudioAttachment
          url={url}
          labels={t}
        />
      );
    }

    return null;
  }

  return (
    <main
      className={`project-chat-page ${isArabic ? "rtl" : ""}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <header className="project-chat-header">
        <div className="project-chat-header-inner">
          <button
            type="button"
            className="project-chat-back"
            onClick={onBack}
          >
            <span className="project-chat-back-icon" aria-hidden="true">
              {isArabic ? "→" : "←"}
            </span>
            {t.back}
          </button>

          <div className="project-chat-heading">
            <img
              className="project-chat-avatar"
              src={LOGO_PATH}
              alt="Archi Pure"
              style={{
                display: "block",
                width: "58px",
                height: "58px",
                objectFit: "contain",
                flexShrink: 0,
              }}
            />

            <div className="project-chat-heading-info">
              <span className="project-chat-eyebrow">{t.title}</span>
              <h1>{projectName}</h1>
              <p>
                <span className="project-chat-online-dot" />
                {t.subtitle}
              </p>
            </div>
          </div>

          {showLanguageSelector && (
            <select
            className="shared-language-select"
            value={language}
            onChange={(event) =>
              onLanguageChange(event.target.value as Language)
            }
            aria-label={
              isArabic
                ? "اختيار اللغة"
                : language === "fr"
                  ? "Choisir la langue"
                  : "Select language"
            }
          >
            <option value="en">EN</option>
            <option value="fr">FR</option>
            <option value="ar">AR</option>
          </select>
          )}
        </div>
      </header>

      <section className="project-chat-body">
        <div className="project-chat-conversation-label">
          <span>{t.conversation}</span>
        </div>

        {loading ? (
          <div className="project-chat-state">
            <span className="project-chat-spinner" />
            <p>{t.loading}</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="project-chat-state">
            <img
              className="project-chat-empty-mark"
              src={LOGO_PATH}
              alt="Archi Pure"
              style={{
                display: "block",
                width: "110px",
                height: "85px",
                objectFit: "contain",
                margin: "0 auto 20px",
              }}
            />
            <h2>{t.empty}</h2>
            <p>{t.emptyText}</p>
          </div>
        ) : (
          <div className="project-chat-messages">
            {messages.map((item) => {
              const mine = item.sender_id === userId;
              const deleted = isDeleted(item);
              const manageable = canManageMessage(item);
              const isEditing = editingMessageId === item.id;

              const isAttachmentPlaceholder =
                item.message === "[Photo]" ||
                item.message === "[Video]" ||
                item.message === "[Voice message]";

              const hasOriginalMessage =
                Boolean(item.edited_at) &&
                Boolean(item.original_message?.trim()) &&
                item.original_message !== item.message &&
                !deleted;

              const isHistoryExpanded = expandedHistoryId === item.id;

              return (
                <article
                  key={item.id}
                  className={`project-message ${
                    mine ? "project-message-mine" : "project-message-team"
                  }`}
                >
                  <div className="project-message-bubble">
                    {!mine && (
                      <span className="project-message-sender">
                        {t.team}
                      </span>
                    )}

                    {deleted ? (
                      <p className="project-message-deleted">
                        {t.deleted}
                      </p>
                    ) : (
                      <>
                        {item.attachment_path && renderAttachment(item)}

                        {isEditing ? (
                          <div className="project-message-edit">
                            <textarea
                              value={editDraft}
                              onChange={(event) =>
                                setEditDraft(event.target.value)
                              }
                              placeholder={t.editPlaceholder}
                              maxLength={5000}
                              autoFocus
                              rows={Math.min(
                                6,
                                Math.max(2, editDraft.split("\n").length)
                              )}
                            />

                            <div className="project-message-edit-actions">
                              <button
                                type="button"
                                className="project-message-cancel"
                                onClick={cancelEditing}
                                disabled={savingMessage}
                              >
                                {t.cancel}
                              </button>

                              <button
                                type="button"
                                className="project-message-save"
                                onClick={() => saveEditedMessage(item.id)}
                                disabled={
                                  !editDraft.trim() ||
                                  editDraft.trim() === item.message ||
                                  savingMessage
                                }
                              >
                                {savingMessage ? t.sending : t.save}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            {!isAttachmentPlaceholder && (
                              <p>{item.message}</p>
                            )}

                            {item.edited_at && (
                              <button
                                type="button"
                                className="project-message-edited"
                                onClick={() => toggleOriginalMessage(item)}
                                aria-expanded={isHistoryExpanded}
                                aria-label={
                                  isHistoryExpanded
                                    ? t.hideOriginal
                                    : t.showOriginal
                                }
                                title={
                                  isHistoryExpanded
                                    ? t.hideOriginal
                                    : t.showOriginal
                                }
                              >
                                {t.edited}
                                {hasOriginalMessage && (
                                  <span
                                    className="project-message-history-chevron"
                                    aria-hidden="true"
                                  >
                                    {isHistoryExpanded ? "⌃" : "⌄"}
                                  </span>
                                )}
                              </button>
                            )}

                            {hasOriginalMessage && isHistoryExpanded && (
                              <div className="project-message-history">
                                <span className="project-message-history-label">
                                  {t.originalMessage}
                                </span>
                                <p>{item.original_message}</p>
                              </div>
                            )}
                          </>
                        )}
                      </>
                    )}

                    <div className="project-message-meta">
                      <time>{formatDate(item.created_at)}</time>

                      {mine && !deleted && (
                        <span className="project-message-receipt">
                          {item.read_at ? t.seen : t.sent}
                          <span
                            className={
                              item.read_at
                                ? "project-message-seen-icon"
                                : ""
                            }
                          >
                            {item.read_at ? "✓✓" : "✓"}
                          </span>
                        </span>
                      )}
                    </div>

                    {mine && !deleted && manageable && !isEditing && (
                      <div className="project-message-actions">
                        {!item.attachment_path && (
                          <button
                            type="button"
                            onClick={() => startEditing(item)}
                            aria-label={t.edit}
                          >
                            {t.edit}
                          </button>
                        )}

                        <button
                          type="button"
                          className="project-message-delete-action"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={t.delete}
                        >
                          {t.delete}
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}

            <div ref={bottomRef} />
          </div>
        )}

        {error && (
          <div className="project-chat-error" role="alert">
            <span>{error}</span>
            <button type="button" onClick={loadMessages}>
              {t.retry}
            </button>
          </div>
        )}
      </section>

      <form className="project-chat-composer" onSubmit={sendMessage}>
        <input
          ref={imageInputRef}
          className="project-chat-hidden-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
        />

        <input
          ref={videoInputRef}
          className="project-chat-hidden-input"
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          onChange={handleFileChange}
        />

        <div className="project-chat-composer-inner">
          <div className="project-chat-tools">
            <button
              type="button"
              className="project-chat-tool-button"
              title={t.photo}
              aria-label={t.photo}
              disabled={uploading || sending || recording}
              onClick={() => imageInputRef.current?.click()}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="8.5" cy="9" r="1.5" />
                <path d="m21 15-5-5L5 20" />
              </svg>
            </button>

            <button
              type="button"
              className="project-chat-tool-button"
              title={t.video}
              aria-label={t.video}
              disabled={uploading || sending || recording}
              onClick={() => videoInputRef.current?.click()}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="6" width="13" height="12" rx="2" />
                <path d="m16 10 5-3v10l-5-3" />
              </svg>
            </button>

            <button
              type="button"
              className={`project-chat-tool-button ${
                recording ? "is-recording" : ""
              }`}
              title={recording ? t.stop : t.record}
              aria-label={recording ? t.stop : t.record}
              disabled={uploading || sending}
              onClick={
                recording ? stopVoiceRecording : startVoiceRecording
              }
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {recording ? (
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                ) : (
                  <>
                    <rect x="9" y="2" width="6" height="13" rx="3" />
                    <path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8" />
                  </>
                )}
              </svg>
            </button>
          </div>

          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={recording ? t.recording : t.placeholder}
            maxLength={5000}
            disabled={!userId || sending || uploading || recording}
            aria-label={t.placeholder}
          />

          <button
            type="submit"
            disabled={
              !draft.trim() ||
              !userId ||
              sending ||
              uploading ||
              recording
            }
            aria-label={t.send}
          >
            <span>
              {uploading
                ? t.uploading
                : sending
                  ? t.sending
                  : t.send}
            </span>
            <span className="project-chat-send-icon" aria-hidden="true">
              ↗
            </span>
          </button>
        </div>
      </form>

      {deleteTarget && (
        <div
          className="project-chat-confirm-overlay"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !deletingMessage
            ) {
              setDeleteTarget(null);
            }
          }}
        >
          <div
            className="project-chat-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-chat-delete-title"
            dir={isArabic ? "rtl" : "ltr"}
          >
            <span className="project-chat-confirm-mark">!</span>

            <h2 id="project-chat-delete-title">{t.deleteTitle}</h2>
            <p>{t.deleteDescription}</p>

            <div className="project-chat-confirm-actions">
              <button
                type="button"
                className="project-chat-confirm-cancel"
                onClick={() => setDeleteTarget(null)}
                disabled={deletingMessage}
              >
                {t.cancel}
              </button>

              <button
                type="button"
                className="project-chat-confirm-delete"
                onClick={confirmDeleteMessage}
                disabled={deletingMessage}
              >
                {deletingMessage ? t.sending : t.confirmDelete}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
