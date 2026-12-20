"use client";

import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Calendar,
  LogIn,
  MapPin,
  MessageSquare,
  PanelLeft,
  Plus,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { MediConnectWhiteLogo } from "@/components/SiteHeader";
import {
  ChatComposer,
  type ChatAttachment,
  type ChatMention,
  type ChatMessage,
  type ChatModel,
} from "@/components/ui/chat-composer";
import { ParticleField } from "@/components/ui/particle-field";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/types/auth";

interface SuggestedDoctor extends AuthUser {
  openSlotsCount?: number;
  availableModes?: ("Online" | "In-Person")[];
  nextSlot?: {
    date: string;
    startTime: string;
    endTime: string;
    mode: string;
  } | null;
}

interface AssistantMeta {
  department?: string | null;
  urgency?: "None" | "Routine" | "Soon" | "Emergency";
  doctors?: SuggestedDoctor[];
  model?: string;
}

interface ChatSessionSummary {
  _id: string;
  title: string;
  messageCount: number;
  updatedAt: string;
}

interface GuestStoredSession extends ChatSessionSummary {
  messages: ChatMessage[];
}

const GUEST_STORAGE_KEY = "mediconnect_ai_guest_sessions_v1";

const STARTER_PROMPTS = [
  "Amar 3 din dhore matha betha",
  "Best Cardiologist in Dhaka?",
  "Child has fever and cough",
  "How do I book & pay online?",
];

function DoctorSuggestionCard({ doctor }: { doctor: SuggestedDoctor }) {
  const initials = doctor.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

  return (
    <Link
      href={`/doctors/${doctor._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6E6E3] bg-white transition hover:-translate-y-0.5 hover:border-[#1256D8] dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="relative aspect-[4/3.6] w-full overflow-hidden bg-[#1256D8]">
        {doctor.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={doctor.profileImage}
            alt={doctor.name}
            loading="lazy"
            className="h-full w-full object-cover object-bottom transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-white">
            {initials}
          </div>
        )}

        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1256D8] shadow-sm">
            <BadgeCheck className="h-3 w-3" />
            Verified
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#0D0D0D] shadow-sm">
            <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
            {(doctor.averageRating ?? 0).toFixed(1)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="truncate text-sm font-semibold text-[#0D0D0D] dark:text-white">
              {doctor.name}
            </h4>
            <p className="truncate text-[11px] font-medium text-[#1256D8]">
              {doctor.department || "Specialist"}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#EDF2FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#1256D8]">
            ${doctor.consultationFee ?? 0}
          </span>
        </div>

        <div className="mt-2.5 space-y-1 text-[11px] text-[#5F605B] dark:text-slate-400">
          {(doctor.clinicAffiliation || doctor.location) && (
            <p className="flex items-center gap-1.5 truncate">
              <MapPin className="h-3 w-3 shrink-0 text-[#8A8B85]" />
              <span className="truncate">
                {[doctor.clinicAffiliation, doctor.location]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </p>
          )}
          <p className="flex items-center gap-1.5 truncate">
            <Calendar className="h-3 w-3 shrink-0 text-[#8A8B85]" />
            <span className="truncate">
              {typeof doctor.openSlotsCount === "number" &&
              doctor.openSlotsCount > 0
                ? `${doctor.openSlotsCount} open slots${
                    doctor.availableModes?.length
                      ? ` · ${doctor.availableModes.join("/")}`
                      : ""
                  }`
                : "Check schedule"}
            </span>
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[#EFEFEB] pt-2.5 text-[11px] font-semibold text-[#0D0D0D] transition group-hover:text-[#1256D8] dark:border-slate-800 dark:text-slate-200">
          <span>Book Consultation</span>
          <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}

export default function AiAssistantPage() {
  const { user, token, loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessions, setSessions] = useState<ChatSessionSummary[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [doctorMentions, setDoctorMentions] = useState<ChatMention[]>([]);

  const counterRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const makeId = (prefix: string) => {
    counterRef.current += 1;
    return `${prefix}-${counterRef.current}`;
  };

  // Load verified doctors for @mentions
  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; doctors?: AuthUser[] }>("/doctors?limit=20")
      .then((res) => {
        if (!active || !res.doctors) return;
        setDoctorMentions(
          res.doctors.map((d) => ({
            name: d.name,
            handle: d.name.toLowerCase().replace(/[^a-z0-9]+/g, ""),
            avatar: d.profileImage || "",
            subtitle: `${d.department || "Specialist"} · $${d.consultationFee ?? 0}`,
          }))
        );
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, []);

  const readGuestSessions = useCallback((): GuestStoredSession[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(GUEST_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as GuestStoredSession[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, []);

  const writeGuestSessions = useCallback((next: GuestStoredSession[]) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next.slice(0, 20)));
    } catch {
      // Ignore quota issues
    }
  }, []);

  // Load account-specific chat sessions (MongoDB for logged-in user, localStorage for guest)
  useEffect(() => {
    if (authLoading) return;
    let active = true;

    const load = async () => {
      setLoadingSessions(true);
      setActiveSessionId(null);
      setMessages([]);
      try {
        if (token && user) {
          const res = await apiFetch<{
            success: boolean;
            sessions: ChatSessionSummary[];
          }>("/ai/sessions", { token });
          if (active) setSessions(res.sessions || []);
        } else {
          const guest = readGuestSessions();
          if (active) {
            setSessions(
              guest.map(({ _id, title, messageCount, updatedAt }) => ({
                _id,
                title,
                messageCount,
                updatedAt,
              }))
            );
          }
        }
      } catch {
        if (active) setSessions([]);
      } finally {
        if (active) setLoadingSessions(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [authLoading, token, user, readGuestSessions]);

  const handleNewChat = () => {
    abortRef.current?.abort();
    setIsSending(false);
    setActiveSessionId(null);
    setMessages([]);
    setSidebarOpen(false);
  };

  const handleSelectSession = async (sessionId: string) => {
    if (sessionId === activeSessionId && messages.length > 0) {
      setSidebarOpen(false);
      return;
    }

    abortRef.current?.abort();
    setIsSending(false);
    setSidebarOpen(false);

    if (token && user) {
      setLoadingThread(true);
      try {
        const res = await apiFetch<{
          success: boolean;
          session: {
            _id: string;
            title: string;
            messages: Array<{
              id: string;
              role: "user" | "assistant";
              text: string;
              attachments?: ChatAttachment[];
              stopped?: boolean;
              department?: string | null;
              urgency?: "None" | "Routine" | "Soon" | "Emergency";
              doctors?: SuggestedDoctor[];
            }>;
          };
        }>(`/ai/sessions/${sessionId}`, { token });

        setActiveSessionId(res.session._id);
        setMessages(
          res.session.messages.map((m) => ({
            id: m.id,
            role: m.role,
            text: m.text,
            attachments: m.attachments || [],
            stopped: m.stopped,
            meta:
              m.role === "assistant"
                ? {
                    department: m.department || null,
                    urgency: m.urgency || "None",
                    doctors: m.doctors || [],
                  }
                : undefined,
          }))
        );
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to load conversation"
        );
      } finally {
        setLoadingThread(false);
      }
    } else {
      const guest = readGuestSessions();
      const found = guest.find((s) => s._id === sessionId);
      if (found) {
        setActiveSessionId(found._id);
        setMessages(found.messages || []);
      }
    }
  };

  const handleDeleteSession = async (
    e: React.MouseEvent,
    sessionId: string
  ) => {
    e.stopPropagation();

    if (token && user) {
      try {
        await apiFetch(`/ai/sessions/${sessionId}`, {
          method: "DELETE",
          token,
        });
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to delete chat"
        );
        return;
      }
    } else {
      const guest = readGuestSessions().filter((s) => s._id !== sessionId);
      writeGuestSessions(guest);
    }

    setSessions((prev) => prev.filter((s) => s._id !== sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId(null);
      setMessages([]);
    }
    toast.success("Chat deleted");
  };

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsSending(false);
    setMessages((prev) => [
      ...prev,
      {
        id: makeId("a"),
        role: "assistant",
        text: "Response stopped.",
        stopped: true,
      },
    ]);
  };

  const sendMessage = async ({
    text,
    attachments,
    model,
  }: {
    text: string;
    attachments: ChatAttachment[];
    model: ChatModel;
  }) => {
    const trimmed = text.trim();
    if (!trimmed && attachments.length === 0) return;

    const displayMessage =
      trimmed ||
      `I attached: ${attachments.map((a) => a.name).join(", ")}. Please guide me.`;

    const apiContent =
      attachments.length > 0
        ? `${displayMessage}\n[Attached files: ${attachments
            .map((a) => a.name)
            .join(", ")}] [Response mode: ${model}]`
        : displayMessage;

    const userMsg: ChatMessage = {
      id: makeId("u"),
      role: "user",
      text: displayMessage,
      attachments,
    };

    const priorHistory = messages
      .filter((m) => !m.stopped)
      .slice(-12)
      .map((m) => ({
        role: m.role,
        content: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await apiFetch<{
        success: boolean;
        sessionId?: string | null;
        sessionTitle?: string | null;
        reply: string;
        department?: string | null;
        urgency?: "None" | "Routine" | "Soon" | "Emergency";
        doctors?: SuggestedDoctor[];
        model?: string;
      }>("/ai/chat", {
        method: "POST",
        token: token || undefined,
        signal: controller.signal,
        body: JSON.stringify({
          message: apiContent,
          sessionId: token ? activeSessionId || undefined : undefined,
          attachments,
          history: priorHistory,
        }),
      });

      const assistantMsg: ChatMessage = {
        id: makeId("a"),
        role: "assistant",
        text: res.reply,
        meta: {
          department: res.department || null,
          urgency: res.urgency || "None",
          doctors: res.doctors || [],
          model: res.model,
        },
      };

      const nextMessages = [...messages, userMsg, assistantMsg];
      setMessages(nextMessages);

      if (token && user && res.sessionId) {
        const sid = res.sessionId;
        const stitle = res.sessionTitle || displayMessage.slice(0, 50);
        setActiveSessionId(sid);
        setSessions((prev) => {
          const rest = prev.filter((s) => s._id !== sid);
          return [
            {
              _id: sid,
              title: stitle,
              messageCount: nextMessages.length,
              updatedAt: new Date().toISOString(),
            },
            ...rest,
          ];
        });
      } else {
        // Guest local persistence
        const sid = activeSessionId || `guest-${counterRef.current}`;
        const existingList = readGuestSessions();
        const existing = existingList.find((s) => s._id === sid);
        const title =
          existing?.title ||
          (displayMessage.length > 50
            ? `${displayMessage.slice(0, 47)}...`
            : displayMessage);
        const updatedSession: GuestStoredSession = {
          _id: sid,
          title,
          messageCount: nextMessages.length,
          updatedAt: new Date().toISOString(),
          messages: nextMessages,
        };
        const merged = [
          updatedSession,
          ...existingList.filter((s) => s._id !== sid),
        ];
        writeGuestSessions(merged);
        setActiveSessionId(sid);
        setSessions(
          merged.map(({ _id, title: t, messageCount, updatedAt }) => ({
            _id,
            title: t,
            messageCount,
            updatedAt,
          }))
        );
      }
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      toast.error(err instanceof Error ? err.message : "AI chat failed");
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsSending(false);
      }
    }
  };

  const renderAssistantHeader = (m: ChatMessage) => {
    const meta = (m.meta || {}) as AssistantMeta;
    if ((!meta.urgency || meta.urgency === "None") && !meta.department) {
      return null;
    }
    return (
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        {meta.urgency && meta.urgency !== "None" && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
              meta.urgency === "Emergency"
                ? "bg-rose-100 text-rose-700"
                : meta.urgency === "Soon"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {meta.urgency === "Emergency" && (
              <AlertTriangle className="h-3 w-3" />
            )}
            {meta.urgency}
          </span>
        )}
        {meta.department && (
          <Link
            href={`/doctors?department=${encodeURIComponent(meta.department)}`}
            className="rounded-full bg-[#EDF2FC] px-2.5 py-0.5 text-[10px] font-semibold text-[#1256D8] hover:bg-[#DCE7FA]"
          >
            {meta.department}
          </Link>
        )}
      </div>
    );
  };

  const renderAssistantExtra = (m: ChatMessage) => {
    const meta = (m.meta || {}) as AssistantMeta;
    const doctors = meta.doctors || [];
    if (doctors.length === 0) return null;

    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {doctors.map((doc) => (
          <DoctorSuggestionCard key={doc._id} doctor={doc} />
        ))}
      </div>
    );
  };

  const emptyState = (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6E6E3] bg-[#FAF9F7]/80 px-5 py-10 text-center sm:min-h-[360px] dark:border-zinc-700 dark:bg-zinc-800/40">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1256D8] text-white [&>svg]:h-8 [&>svg]:w-8">
        <MediConnectWhiteLogo />
      </div>
      <h2 className="mt-4 text-lg font-semibold tracking-tight text-[#0D0D0D] dark:text-white">
        How can MediConnect AI help you?
      </h2>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#5F605B] dark:text-slate-400">
        Chat naturally in Bengali, Banglish, or English. Describe your symptoms,
        type <span className="font-semibold text-[#1256D8]">@</span> to tag a
        verified specialist, or pick a prompt below.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() =>
              sendMessage({ text: prompt, attachments: [], model: "Balanced" })
            }
            className="mc-mini-pill px-3.5 py-1.5 text-xs transition hover:border-[#1256D8] hover:text-[#1256D8]"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-zinc-900">
      {/* Sidebar Brand Header */}
      <div className="flex items-center justify-between border-b border-[#EFEFEB] px-4 py-3.5 dark:border-zinc-800">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1256D8] [&>svg]:h-5 [&>svg]:w-5">
            <MediConnectWhiteLogo />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-[#0D0D0D] dark:text-white">
              MediConnect AI
            </p>
            <p className="text-[10.5px] text-[#5F605B] dark:text-zinc-400">
              {user ? "Synced History" : "Guest Session"}
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="grid h-8 w-8 place-items-center rounded-lg text-[#5F605B] hover:bg-[#FAF9F7] lg:hidden dark:text-zinc-400 dark:hover:bg-zinc-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* New Chat Button */}
      <div className="p-3">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-[#1256D8] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-[#1256D8] dark:hover:text-white"
        >
          <Plus className="h-4 w-4" />
          New chat
        </button>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto px-2.5 pb-3 [scrollbar-width:thin]">
        <p className="px-2 pb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#8A8B85]">
          {user ? "Your Conversations" : "Recent Chats"}
        </p>

        {loadingSessions ? (
          <div className="space-y-2 px-1">
            {[1, 2, 3].map((i) => (
              <div key={i} className="mc-skeleton h-9 w-full rounded-xl" />
            ))}
          </div>
        ) : sessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E6E6E3] bg-[#FAF9F7] p-4 text-center text-[11.5px] text-[#5F605B] dark:border-zinc-700 dark:bg-zinc-800/40 dark:text-zinc-400">
            No conversations yet. Start chatting to save history here.
          </div>
        ) : (
          <ul className="space-y-1">
            {sessions.map((s) => {
              const isActive = s._id === activeSessionId;
              return (
                <li key={s._id}>
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectSession(s._id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectSession(s._id);
                      }
                    }}
                    className={cn(
                      "group flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-xs transition",
                      isActive
                        ? "bg-[#EDF2FC] font-medium text-[#1256D8] dark:bg-zinc-800 dark:text-white"
                        : "text-[#4A4B47] hover:bg-[#FAF9F7] dark:text-zinc-300 dark:hover:bg-zinc-800/60"
                    )}
                  >
                    <MessageSquare
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        isActive ? "text-[#1256D8]" : "text-[#8A8B85]"
                      )}
                    />
                    <span className="min-w-0 flex-1 truncate">{s.title}</span>
                    <button
                      type="button"
                      aria-label={`Delete ${s.title}`}
                      onClick={(e) => handleDeleteSession(e, s._id)}
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-[#8A8B85] opacity-0 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:opacity-100 group-hover:opacity-100 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom Account Strip */}
      <div className="border-t border-[#EFEFEB] p-3 dark:border-zinc-800">
        {user ? (
          <div className="flex items-center gap-2.5 rounded-xl bg-[#FAF9F7] px-2.5 py-2 dark:bg-zinc-800/70">
            {user.profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.profileImage}
                alt={user.name}
                className="h-8 w-8 shrink-0 rounded-full object-cover object-top"
              />
            ) : (
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1256D8] text-xs font-semibold text-white">
                {user.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#0D0D0D] dark:text-white">
                {user.name}
              </p>
              <p className="truncate text-[10.5px] capitalize text-[#5F605B] dark:text-zinc-400">
                {user.role} account
              </p>
            </div>
          </div>
        ) : (
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E6E6E3] bg-[#FAF9F7] px-3 py-2 text-xs font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
          >
            <LogIn className="h-3.5 w-3.5" />
            Sign in to sync history
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <main className="relative flex min-h-[calc(100vh-72px)] flex-1 bg-[#FAF9F7] pt-[72px] dark:bg-[#0B0D12]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-[272px] shrink-0 border-r border-[#E6E6E3] lg:flex lg:flex-col dark:border-zinc-800">
        <div className="sticky top-[72px] h-[calc(100vh-72px)]">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile / Tablet Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[min(290px,84vw)] border-r border-[#E6E6E3] shadow-xl dark:border-zinc-800">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Chat Canvas */}
      <section className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <ParticleField count={42} colorRgb="18, 86, 216" linkDistance={120} />

        {/* Mobile / Tablet Compact Top Bar */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#E6E6E3] bg-white/90 px-3 py-2.5 backdrop-blur-xs lg:hidden dark:border-zinc-800 dark:bg-zinc-900/90">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E6E6E3] bg-[#FAF9F7] px-2.5 py-1.5 text-xs font-medium text-[#0D0D0D] dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
          >
            <PanelLeft className="h-4 w-4" />
            History
          </button>
          <span className="flex items-center gap-2 text-xs font-semibold text-[#0D0D0D] dark:text-white">
            <span className="grid h-6 w-6 place-items-center rounded-lg bg-[#1256D8] [&>svg]:h-3.5 [&>svg]:w-3.5">
              <MediConnectWhiteLogo />
            </span>
            MediConnect AI
          </span>
          <button
            type="button"
            onClick={handleNewChat}
            aria-label="New chat"
            className="grid h-8 w-8 place-items-center rounded-lg bg-[#0D0D0D] text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Workspace Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-[920px] flex-1 flex-col gap-3 p-3 sm:p-5 lg:p-6">
          <div className="flex items-start gap-2 rounded-2xl border border-[#E6E6E3] bg-white/90 px-3.5 py-2 text-[11.5px] text-[#4A4B47] backdrop-blur-xs dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-slate-300">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
            <p className="leading-relaxed">
              Informational guidance only — not a medical diagnosis. For
              emergencies, call <strong>999</strong> immediately.
            </p>
          </div>

          {loadingThread ? (
            <div className="flex flex-1 flex-col justify-center gap-3 rounded-3xl border border-[#E6E6E3] bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
              <div className="mc-skeleton h-10 w-2/5 self-end rounded-2xl" />
              <div className="mc-skeleton h-20 w-4/5 rounded-2xl" />
              <div className="mc-skeleton h-10 w-1/3 self-end rounded-2xl" />
            </div>
          ) : (
            <ChatComposer
              controlledMessages={messages}
              isSending={isSending}
              mentions={doctorMentions}
              title="MediConnect AI"
              subtitle={
                user
                  ? `Signed in as ${user.name} · History synced`
                  : "Live DB Grounded · Sign in to sync history"
              }
              placeholder="Describe symptoms in Bengali, Banglish, or English — or @mention a doctor…"
              emptyState={emptyState}
              renderAssistantHeader={renderAssistantHeader}
              renderAssistantExtra={renderAssistantExtra}
              onSend={sendMessage}
              onStop={handleStop}
              onReset={handleNewChat}
              className="flex-1"
              threadClassName="min-h-[320px] max-h-[calc(100vh-330px)] lg:max-h-[calc(100vh-295px)]"
            />
          )}
        </div>
      </section>
    </main>
  );
}
