"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BadgeCheck, Star, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { MediConnectWhiteLogo } from "@/components/SiteHeader";
import {
  ChatComposer,
  type ChatAttachment,
  type ChatMention,
  type ChatMessage,
  type ChatModel,
} from "@/components/ui/chat-composer";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

interface SuggestedDoctor extends AuthUser {
  openSlotsCount?: number;
}

const QUICK_PROMPTS = [
  "Amar matha betha",
  "Best Cardiologist?",
  "How to book?",
];

export function FloatingAiChat() {
  const pathname = usePathname();
  const { token } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [mentions, setMentions] = useState<ChatMention[]>([]);
  const counterRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!open || mentions.length > 0) return;
    let active = true;
    apiFetch<{ success: boolean; doctors?: AuthUser[] }>("/doctors?limit=15")
      .then((res) => {
        if (!active || !res.doctors) return;
        setMentions(
          res.doctors.map((d) => ({
            name: d.name,
            handle: d.name.toLowerCase().replace(/[^a-z0-9]+/g, ""),
            avatar: d.profileImage || "",
            subtitle: `${d.department || "Specialist"} · $${d.consultationFee ?? 0}`,
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, mentions.length]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // Hide floating widget on the dedicated full AI workspace, auth pages, and dashboards
  if (
    pathname === "/ai-assistant" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/dashboard")
  ) {
    return null;
  }

  const makeId = (prefix: string) => {
    counterRef.current += 1;
    return `${prefix}-${counterRef.current}`;
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setIsSending(false);
    setSessionId(null);
    setMessages([]);
  };

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsSending(false);
    setMessages((prev) => [
      ...prev,
      { id: makeId("a"), role: "assistant", text: "Response stopped.", stopped: true },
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
        ? `${displayMessage}\n[Attached: ${attachments.map((a) => a.name).join(", ")}] [Mode: ${model}]`
        : displayMessage;

    const userMsg: ChatMessage = {
      id: makeId("u"),
      role: "user",
      text: displayMessage,
      attachments,
    };

    const priorHistory = messages
      .filter((m) => !m.stopped)
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await apiFetch<{
        success: boolean;
        sessionId?: string | null;
        reply: string;
        department?: string | null;
        urgency?: "None" | "Routine" | "Soon" | "Emergency";
        doctors?: SuggestedDoctor[];
      }>("/ai/chat", {
        method: "POST",
        token: token || undefined,
        signal: controller.signal,
        body: JSON.stringify({
          message: apiContent,
          sessionId: token ? sessionId || undefined : undefined,
          attachments,
          history: priorHistory,
        }),
      });

      if (res.sessionId) setSessionId(res.sessionId);

      setMessages((prev) => [
        ...prev,
        {
          id: makeId("a"),
          role: "assistant",
          text: res.reply,
          meta: {
            department: res.department || null,
            urgency: res.urgency || "None",
            doctors: res.doctors || [],
          },
        },
      ]);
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

  const renderAssistantExtra = (m: ChatMessage) => {
    const meta = (m.meta || {}) as { doctors?: SuggestedDoctor[] };
    const docs = meta.doctors || [];
    if (docs.length === 0) return null;

    return (
      <div className="space-y-1.5">
        {docs.slice(0, 2).map((doc) => (
          <Link
            key={doc._id}
            href={`/doctors/${doc._id}`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl border border-[#E6E6E3] bg-white p-2 transition hover:border-[#1256D8] dark:border-zinc-700 dark:bg-zinc-900"
          >
            {doc.profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={doc.profileImage}
                alt={doc.name}
                className="h-11 w-11 shrink-0 rounded-lg bg-[#1256D8] object-cover object-top"
              />
            ) : (
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#1256D8] text-xs font-semibold text-white">
                {doc.name.slice(0, 2)}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 truncate text-xs font-semibold text-[#0D0D0D] dark:text-white">
                <span className="truncate">{doc.name}</span>
                <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
              </p>
              <p className="flex items-center gap-1.5 truncate text-[10.5px] text-[#5F605B] dark:text-zinc-400">
                <span className="truncate">{doc.department}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-0.5 font-medium text-[#0D0D0D] dark:text-zinc-200">
                  <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                  {(doc.averageRating ?? 0).toFixed(1)}
                </span>
                <span>·</span>
                <span className="font-semibold text-[#1256D8]">
                  ${doc.consultationFee ?? 0}
                </span>
              </p>
            </div>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#8A8B85]" />
          </Link>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="h-[min(560px,calc(100vh-116px))] w-[min(395px,calc(100vw-24px))] shadow-[0_24px_60px_-20px_rgba(13,13,13,0.28)]"
          >
            <ChatComposer
              controlledMessages={messages}
              isSending={isSending}
              mentions={mentions}
              title="MediConnect AI"
              placeholder="Ask in Bengali, Banglish, or English…"
              className="h-full"
              threadClassName="min-h-0 flex-1"
              emptyState={
                <div className="flex h-full min-h-[200px] flex-col items-center justify-center px-3 py-6 text-center">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#1256D8] [&>svg]:h-6 [&>svg]:w-6">
                    <MediConnectWhiteLogo />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-[#0D0D0D] dark:text-white">
                    Hi! How can I help?
                  </p>
                  <p className="mt-1 text-[11.5px] text-[#5F605B] dark:text-zinc-400">
                    Chat live with our verified doctor directory.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() =>
                          sendMessage({
                            text: q,
                            attachments: [],
                            model: "Balanced",
                          })
                        }
                        className="mc-mini-pill bg-[#FAF9F7] px-3 py-1 text-[11px] text-[#2B2C28] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:bg-zinc-800 dark:text-zinc-200"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              }
              renderAssistantExtra={renderAssistantExtra}
              headerActions={
                <div className="flex items-center gap-1">
                  <Link
                    href="/ai-assistant"
                    onClick={() => setOpen(false)}
                    title="Open full AI workspace"
                    aria-label="Open full AI workspace"
                    className="grid h-7 w-7 place-items-center rounded-full border border-[#E6E6E3] bg-[#FAF9F7] text-[#4A4B47] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close AI chat"
                    className="grid h-7 w-7 place-items-center rounded-full border border-[#E6E6E3] bg-[#FAF9F7] text-[#4A4B47] transition hover:border-[#0D0D0D] hover:text-[#0D0D0D] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              }
              onSend={sendMessage}
              onStop={handleStop}
              onReset={handleReset}
              footerNote="Enter to send · Emergency: call 999"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-Right Floating Brand Icon */}
      <motion.button
        type="button"
        onClick={() => setOpen((o) => !o)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        aria-label={open ? "Close MediConnect AI" : "Open MediConnect AI"}
        className="relative grid h-14 w-14 place-items-center rounded-2xl bg-[#1256D8] text-white shadow-[0_14px_30px_-8px_rgba(18,86,216,0.55)] ring-4 ring-[#F3F3F0] transition hover:bg-[#0D46B8] dark:ring-zinc-800"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            <motion.span
              key="close"
              initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.16 }}
            >
              <X className="h-5 w-5" />
            </motion.span>
          ) : (
            <motion.span
              key="logo"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="grid place-items-center [&>svg]:h-7 [&>svg]:w-7"
            >
              <MediConnectWhiteLogo />
            </motion.span>
          )}
        </AnimatePresence>
        {!open && (
          <span
            aria-hidden
            className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"
          />
        )}
      </motion.button>
    </div>
  );
}

export default FloatingAiChat;
