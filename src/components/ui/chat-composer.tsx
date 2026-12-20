"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  AtSign,
  Check,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Plus,
  Smile,
  Square,
  X,
} from "lucide-react";
import { MediConnectWhiteLogo } from "@/components/SiteHeader";
import { cn } from "@/lib/utils";

export type ChatModel = "Swift" | "Balanced" | "Deep";

export interface ChatAttachment {
  id: string;
  name: string;
  size: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  attachments?: ChatAttachment[];
  stopped?: boolean;
  meta?: Record<string, unknown>;
}

export interface ChatMention {
  name: string;
  handle: string;
  avatar: string;
  subtitle?: string;
}

export interface ChatComposerProps {
  /** Initial messages (uncontrolled mode). */
  messages?: ChatMessage[];
  /** Controlled messages (live backend mode). */
  controlledMessages?: ChatMessage[];
  /** Controlled sending/loading state (live backend mode). */
  isSending?: boolean;
  /** Initial attachments shown in the composer. */
  attachments?: ChatAttachment[];
  /** List of @mention suggestions (e.g. verified doctors). */
  mentions?: ChatMention[];
  model?: ChatModel;
  maxLength?: number;
  placeholder?: string;
  title?: string;
  subtitle?: string;
  footerNote?: string;
  /** Empty state content when there are no messages yet. */
  emptyState?: ReactNode;
  /** Optional renderer for rich content right below each assistant message (e.g. Doctor Portrait Cards). */
  renderAssistantExtra?: (message: ChatMessage) => ReactNode;
  /** Optional badge/header inside each assistant message bubble. */
  renderAssistantHeader?: (message: ChatMessage) => ReactNode;
  /** Called when a message is sent. */
  onSend?: (message: {
    text: string;
    attachments: ChatAttachment[];
    model: ChatModel;
  }) => void;
  /** Called when the Stop button is clicked during a live request. */
  onStop?: () => void;
  /** Called when Reset / New chat button is clicked. */
  onReset?: () => void;
  /** Optional extra action buttons rendered in the header (e.g. mobile History toggle, Expand, Close). */
  headerActions?: ReactNode;
  /** Render flat inner card without outer bento shell wrapper (when already inside a shell). */
  bare?: boolean;
  /** CSS class for the outer container. */
  className?: string;
  /** CSS class for the scrollable thread container. */
  threadClassName?: string;
}

const MODELS: { value: ChatModel; description: string; level: 1 | 2 | 3 }[] = [
  { value: "Swift", description: "Fastest replies for quick checks", level: 1 },
  { value: "Balanced", description: "Great guidance at good speed", level: 2 },
  { value: "Deep", description: "Detailed reasoning & follow-ups", level: 3 },
];

function LevelBars({ level, className }: { level: 1 | 2 | 3; className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-3 items-end gap-[2px]", className)}>
      {[1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] rounded-full",
            i === 1 ? "h-1.5" : i === 2 ? "h-2.5" : "h-3",
            i <= level
              ? "bg-[#1256D8] dark:bg-zinc-100"
              : "bg-zinc-300 dark:bg-zinc-600"
          )}
        />
      ))}
    </span>
  );
}

const EMOJIS = ["👍", "🙏", "😊", "❤️", "🤒", "💊", "🩺", "✨"];

const formatSize = (b: number) =>
  b < 1024 * 1024
    ? `${Math.max(1, Math.round(b / 1024))} KB`
    : `${(b / (1024 * 1024)).toFixed(1)} MB`;

const isImage = (n: string) => /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i.test(n);

let idCounter = 0;
const nid = (p: string) => `${p}-${idCounter++}`;

function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return { open, setOpen, ref };
}

const popoverMotion = {
  initial: { opacity: 0, y: 6, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 6, scale: 0.97 },
  transition: { duration: 0.15 },
};

const POPOVER =
  "absolute bottom-full z-30 mb-2 rounded-xl border border-[#E6E6E3] bg-white p-1 shadow-lg shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40";

const TOOL_BTN =
  "grid h-8 w-8 place-items-center rounded-lg text-zinc-500 transition-colors hover:bg-[#EDF2FC] hover:text-[#1256D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1256D8]/40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200";

export function ChatComposer({
  messages: initialMessages = [],
  controlledMessages,
  isSending: controlledSending,
  attachments: initialAttachments = [],
  mentions = [],
  model: initialModel = "Balanced",
  maxLength = 2000,
  placeholder = "Describe symptoms or @mention a doctor…",
  title = "MediConnect AI",
  subtitle,
  footerNote,
  emptyState,
  renderAssistantExtra,
  renderAssistantHeader,
  onSend,
  onStop,
  onReset,
  headerActions,
  bare = false,
  className,
  threadClassName,
}: ChatComposerProps) {
  const isControlled = controlledMessages !== undefined;
  const [internalMessages, setInternalMessages] =
    useState<ChatMessage[]>(initialMessages);
  const [internalSending, setInternalSending] = useState(false);

  const messages = isControlled ? controlledMessages : internalMessages;
  const sending = controlledSending ?? internalSending;

  const [attachments, setAttachments] =
    useState<ChatAttachment[]>(initialAttachments);
  const [text, setText] = useState("");
  const [caret, setCaret] = useState(0);
  const [model, setModel] = useState<ChatModel>(initialModel);
  const [mentionIndex, setMentionIndex] = useState(0);
  const [mentionDismissed, setMentionDismissed] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const { open: emojiOpen, setOpen: setEmojiOpen, ref: emojiRef } = usePopover();
  const { open: modelOpen, setOpen: setModelOpen, ref: modelRef } = usePopover();
  const uid = useId();

  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [text]);

  useEffect(() => {
    const el = threadRef.current;
    if (!el || (messages.length === 0 && !sending)) return;

    const last = messages[messages.length - 1];
    // When a new assistant reply arrives (without typing indicator), align the START
    // of that reply to the top of the viewport so long answers are always read from line 1.
    if (!sending && last?.role === "assistant") {
      const frame = requestAnimationFrame(() => {
        const node = el.querySelector<HTMLElement>(
          `[data-msg-id="${CSS.escape(last.id)}"]`
        );
        if (node) {
          const targetTop = Math.max(0, node.offsetTop - el.offsetTop - 12);
          el.scrollTo({ top: targetTop, behavior: "smooth" });
        }
      });
      return () => cancelAnimationFrame(frame);
    }

    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const before = text.slice(0, caret);
  const mentionMatch = /(^|\s)@(\w*)$/.exec(before);
  const mentionQuery = mentionMatch ? mentionMatch[2].toLowerCase() : null;
  const mentionOptions =
    mentionQuery !== null
      ? mentions.filter(
          (m) =>
            m.handle.toLowerCase().includes(mentionQuery) ||
            m.name.toLowerCase().includes(mentionQuery)
        )
      : [];
  const mentionOpen =
    mentionQuery !== null && !mentionDismissed && mentionOptions.length > 0;
  const activeMention = Math.min(
    mentionIndex,
    Math.max(0, mentionOptions.length - 1)
  );

  const insertAt = (insert: string, replaceFrom = caret) => {
    const next = (text.slice(0, replaceFrom) + insert + text.slice(caret)).slice(
      0,
      maxLength
    );
    const pos = Math.min(replaceFrom + insert.length, next.length);
    setText(next);
    setCaret(pos);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  const pickMention = (m: ChatMention) => {
    const start = caret - (mentionQuery?.length ?? 0) - 1;
    insertAt(`@${m.name} `, start);
    setMentionIndex(0);
  };

  const send = () => {
    const body = text.trim();
    if ((!body && !attachments.length) || sending) return;
    const sent = attachments;
    if (!isControlled) {
      setInternalMessages((prev) => [
        ...prev,
        { id: nid("u"), role: "user", text: body, attachments: sent },
      ]);
      setInternalSending(true);
    }
    onSend?.({ text: body, attachments: sent, model });
    setText("");
    setCaret(0);
    setAttachments([]);
    if (!isControlled) {
      window.setTimeout(() => setInternalSending(false), 600);
    }
  };

  const stop = () => {
    if (onStop) {
      onStop();
    } else if (!isControlled) {
      setInternalSending(false);
    }
    textareaRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (mentionOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const d = e.key === "ArrowDown" ? 1 : -1;
        setMentionIndex(
          (activeMention + d + mentionOptions.length) % mentionOptions.length
        );
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        pickMention(mentionOptions[activeMention]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setMentionDismissed(true);
        return;
      }
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const currentModel = MODELS.find((m) => m.value === model) ?? MODELS[1];
  const canSend = (text.trim().length > 0 || attachments.length > 0) && !sending;
  const nearLimit = text.length > maxLength * 0.9;

  const innerCard = (
    <div
      className={cn(
        "relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-white p-3.5 sm:p-5 dark:bg-zinc-900",
        bare ? "rounded-[20px]" : "mc-bento-card",
        bare && className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#EFEFEB] px-1 pb-3 dark:border-zinc-800">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#1256D8] text-white [&>svg]:h-5 [&>svg]:w-5">
            <MediConnectWhiteLogo />
          </span>
          <div className="min-w-0">
            <span className="block truncate text-sm font-semibold tracking-tight text-[#0D0D0D] dark:text-zinc-50">
              {title}
            </span>
            {subtitle && (
              <span className="block truncate text-[11px] text-[#5F605B] dark:text-zinc-400">
                {subtitle}
              </span>
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {messages.length > 0 && onReset && (
            <button
              type="button"
              onClick={onReset}
              title="New chat"
              className="inline-flex items-center gap-1 rounded-full border border-[#E6E6E3] bg-[#FAF9F7] px-2.5 py-1 text-[11px] font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              <Plus className="h-3 w-3" />
              <span className="hidden sm:inline">New chat</span>
            </button>
          )}
          {headerActions}
        </div>
      </div>

      {/* Conversation Thread */}
      <div
        ref={threadRef}
        data-lenis-prevent
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        className={cn(
          "mt-3 min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain touch-pan-y px-1 py-1 [scrollbar-width:thin]",
          threadClassName
        )}
      >
        {messages.length === 0 && !sending && emptyState}

        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              data-msg-id={m.id}
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 32 }}
              className={cn(
                "flex flex-col",
                m.role === "user" ? "items-end" : "items-start"
              )}
            >
              {m.attachments && m.attachments.length > 0 && (
                <div className="mb-1.5 flex flex-wrap justify-end gap-1">
                  {m.attachments.map((a) => (
                    <span
                      key={a.id}
                      className="flex items-center gap-1 rounded-lg border border-[#E6E6E3] bg-white px-2 py-0.5 text-[11px] text-[#5F605B] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
                    >
                      <FileText className="h-3 w-3 text-[#1256D8]" />
                      {a.name}
                    </span>
                  ))}
                </div>
              )}

              {m.role === "user" ? (
                m.text && (
                  <p className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-[#0D0D0D] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white sm:max-w-[75%] dark:bg-zinc-100 dark:text-zinc-900">
                    {m.text.split(/(@[\w\s.]+?)(?=\s{2}|$|[,.!?])/g).map((part, i) =>
                      part.startsWith("@") ? (
                        <span key={i} className="font-medium text-sky-300 dark:text-sky-600">
                          {part}
                        </span>
                      ) : (
                        part
                      )
                    )}
                  </p>
                )
              ) : (
                <div className="flex w-full items-start gap-2.5">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#1256D8] text-white [&>svg]:h-4 [&>svg]:w-4">
                    <MediConnectWhiteLogo />
                  </span>
                  <div className="min-w-0 flex-1 space-y-3">
                    {m.text && (
                      <div
                        className={cn(
                          "rounded-2xl rounded-tl-md px-3.5 py-2.5 text-[13.5px] leading-relaxed",
                          m.stopped
                            ? "border border-dashed border-zinc-300 bg-[#FAF9F7] text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-400"
                            : "border border-[#EFEFEB] bg-[#FAF9F7] text-[#0D0D0D] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                        )}
                      >
                        {renderAssistantHeader?.(m)}
                        <p className="whitespace-pre-line break-words">{m.text}</p>
                        {!m.stopped && (
                          <p className="mt-2 border-t border-[#E6E6E3]/80 pt-1.5 text-[10.5px] leading-snug text-[#7A7B75] dark:border-zinc-700 dark:text-zinc-400">
                            Note: Guidance only — consult a doctor before taking any medication.
                          </p>
                        )}
                      </div>
                    )}
                    {renderAssistantExtra?.(m)}
                  </div>
                </div>
              )}
            </motion.div>
          ))}

          {sending && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              className="flex items-start gap-2.5"
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#1256D8] text-white [&>svg]:h-4 [&>svg]:w-4">
                <MediConnectWhiteLogo />
              </span>
              <span
                className="flex items-center gap-1 rounded-2xl rounded-tl-md border border-[#EFEFEB] bg-[#FAF9F7] px-3.5 py-3 dark:border-zinc-700 dark:bg-zinc-800"
                aria-label="Assistant is typing"
              >
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-[#1256D8]"
                    animate={{ y: [0, -3.5, 0], opacity: [0.45, 1, 0.45] }}
                    transition={{
                      duration: 0.9,
                      repeat: Infinity,
                      delay: i * 0.15,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Composer Box */}
      <div
        className={cn(
          "relative mt-3 rounded-2xl border border-[#E6E6E3] bg-[#FAF9F7] transition-colors",
          "focus-within:border-[#1256D8] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#1256D8]/[0.07]",
          "dark:border-zinc-700 dark:bg-zinc-800/40 dark:focus-within:border-[#1256D8] dark:focus-within:bg-zinc-900"
        )}
      >
        {/* @mention Popover */}
        <AnimatePresence>
          {mentionOpen && (
            <motion.ul
              {...popoverMotion}
              id={`${uid}-mentions`}
              role="listbox"
              aria-label="Mention a specialist"
              className={cn(POPOVER, "left-2 max-h-60 w-[min(17rem,calc(100vw-4rem))] overflow-y-auto")}
            >
              {mentionOptions.map((m, i) => (
                <li key={m.handle} role="option" aria-selected={i === activeMention}>
                  <button
                    type="button"
                    tabIndex={-1}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setMentionIndex(i)}
                    onClick={() => pickMention(m)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors",
                      i === activeMention
                        ? "bg-[#EDF2FC] dark:bg-zinc-800"
                        : "hover:bg-[#FAF9F7] dark:hover:bg-zinc-800/60"
                    )}
                  >
                    {m.avatar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.avatar}
                        alt=""
                        className="h-7 w-7 shrink-0 rounded-full bg-[#1256D8] object-cover object-top"
                      />
                    ) : (
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#1256D8] text-[10px] font-semibold text-white">
                        {m.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-[#0D0D0D] dark:text-zinc-100">
                        {m.name}
                      </span>
                      {m.subtitle && (
                        <span className="block truncate text-[10px] text-[#5F605B] dark:text-zinc-400">
                          {m.subtitle}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>

        {/* Attachments strip */}
        <AnimatePresence initial={false}>
          {attachments.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-1.5 px-2.5 pt-2.5">
                <AnimatePresence initial={false}>
                  {attachments.map((a) => {
                    const Icon = isImage(a.name) ? ImageIcon : FileText;
                    return (
                      <motion.span
                        key={a.id}
                        layout
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{
                          opacity: 0,
                          scale: 0.85,
                          transition: { duration: 0.12 },
                        }}
                        className="flex h-8 items-center gap-2 rounded-xl border border-[#E6E6E3] bg-white pl-1 pr-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        <span
                          className={cn(
                            "grid h-6 w-6 place-items-center rounded-lg",
                            isImage(a.name)
                              ? "bg-[#EDF2FC] text-[#1256D8]"
                              : "bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400"
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="max-w-[120px] truncate font-medium text-[#0D0D0D] dark:text-zinc-200">
                          {a.name}
                        </span>
                        <span className="hidden text-[11px] text-zinc-400 sm:inline">
                          {formatSize(a.size)}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${a.name}`}
                          onClick={() =>
                            setAttachments((prev) =>
                              prev.filter((x) => x.id !== a.id)
                            )
                          }
                          className="grid h-5 w-5 place-items-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </motion.span>
                    );
                  })}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <label htmlFor={`${uid}-input`} className="sr-only">
          Message
        </label>
        <textarea
          ref={textareaRef}
          id={`${uid}-input`}
          rows={1}
          value={text}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-controls={mentionOpen ? `${uid}-mentions` : undefined}
          onChange={(e) => {
            setText(e.target.value);
            setCaret(e.target.selectionStart);
            setMentionDismissed(false);
          }}
          onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
          onKeyDown={onKeyDown}
          className="block max-h-[128px] min-h-[46px] w-full resize-none bg-transparent px-3.5 pb-1 pt-3 text-sm leading-relaxed text-[#0D0D0D] outline-none placeholder:text-[#8A8B85] dark:text-zinc-50 dark:placeholder:text-zinc-500"
        />

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-0.5 px-1.5 pb-1.5 sm:flex-nowrap">
          <button
            type="button"
            aria-label="Attach files"
            onClick={() => fileRef.current?.click()}
            className={TOOL_BTN}
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const list = Array.from(e.target.files ?? []);
              if (list.length) {
                setAttachments((prev) => [
                  ...prev,
                  ...list.map((f) => ({
                    id: nid("att"),
                    name: f.name,
                    size: f.size,
                  })),
                ]);
              }
              e.target.value = "";
              textareaRef.current?.focus();
            }}
          />

          <div ref={emojiRef} className="relative">
            <button
              type="button"
              aria-label="Insert emoji"
              aria-expanded={emojiOpen}
              onClick={() => setEmojiOpen((o) => !o)}
              className={cn(
                TOOL_BTN,
                emojiOpen && "bg-[#EDF2FC] text-[#1256D8]"
              )}
            >
              <Smile className="h-4 w-4" />
            </button>
            <AnimatePresence>
              {emojiOpen && (
                <motion.div
                  {...popoverMotion}
                  className={cn(POPOVER, "left-0 grid w-[168px] grid-cols-4 gap-0.5")}
                >
                  {EMOJIS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      aria-label={`Insert ${em}`}
                      onClick={() => {
                        insertAt(em);
                        setEmojiOpen(false);
                      }}
                      className="grid h-9 w-9 place-items-center rounded-lg text-lg transition-transform hover:scale-110 hover:bg-[#FAF9F7] dark:hover:bg-zinc-800"
                    >
                      {em}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            aria-label="Mention a doctor"
            onClick={() => {
              const needsSpace = caret > 0 && !/\s/.test(text[caret - 1] ?? "");
              insertAt(needsSpace ? " @" : "@");
              setMentionDismissed(false);
            }}
            className={TOOL_BTN}
          >
            <AtSign className="h-4 w-4" />
          </button>

          <div ref={modelRef} className="relative ml-0.5">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={modelOpen}
              aria-label={`Mode: ${model}`}
              onClick={() => setModelOpen((o) => !o)}
              className="flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-[#4A4B47] transition-colors hover:bg-[#EDF2FC] hover:text-[#1256D8] dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <LevelBars level={currentModel.level} />
              <span>{model}</span>
              <ChevronDown
                className={cn(
                  "h-3 w-3 text-zinc-400 transition-transform",
                  modelOpen && "rotate-180"
                )}
              />
            </button>
            <AnimatePresence>
              {modelOpen && (
                <motion.div
                  {...popoverMotion}
                  role="listbox"
                  aria-label="Choose response mode"
                  className={cn(POPOVER, "left-0 w-56 sm:-left-8")}
                >
                  {MODELS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      role="option"
                      aria-selected={m.value === model}
                      onClick={() => {
                        setModel(m.value);
                        setModelOpen(false);
                        textareaRef.current?.focus();
                      }}
                      className="flex w-full items-start gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[#FAF9F7] dark:hover:bg-zinc-800"
                    >
                      <LevelBars level={m.level} className="mt-1 shrink-0" />
                      <span className="flex-1">
                        <span className="block text-xs font-medium text-[#0D0D0D] dark:text-zinc-100">
                          {m.value}
                        </span>
                        <span className="block text-[11px] leading-snug text-[#5F605B] dark:text-zinc-400">
                          {m.description}
                        </span>
                      </span>
                      {m.value === model && (
                        <Check className="mt-0.5 h-3.5 w-3.5 text-[#1256D8]" />
                      )}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <span
            className={cn(
              "ml-auto mr-1.5 hidden text-[11px] tabular-nums transition-colors sm:inline",
              nearLimit ? "text-amber-600" : "text-zinc-400 dark:text-zinc-500"
            )}
            aria-label={`${text.length} of ${maxLength} characters`}
          >
            {text.length}/{maxLength}
          </span>

          <motion.button
            type="button"
            onClick={sending ? stop : send}
            disabled={!sending && !canSend}
            aria-label={sending ? "Stop generating" : "Send message"}
            whileTap={{ scale: 0.92 }}
            animate={{ borderRadius: sending ? 10 : 999 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={cn(
              "relative ml-auto grid h-8 w-8 shrink-0 place-items-center overflow-hidden transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1256D8]/50 sm:ml-0",
              sending
                ? "bg-[#1256D8] text-white"
                : canSend
                  ? "bg-[#0D0D0D] text-white hover:bg-[#1256D8] dark:bg-zinc-100 dark:text-zinc-900"
                  : "cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
            )}
          >
            {sending && (
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-[inherit] border-2 border-transparent border-t-white/80"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
              />
            )}
            <AnimatePresence mode="popLayout" initial={false}>
              {sending ? (
                <motion.span
                  key="stop"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                >
                  <Square className="h-3 w-3 fill-current" />
                </motion.span>
              ) : (
                <motion.span
                  key="send"
                  initial={{ scale: 0, y: 6 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0, y: -6 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                >
                  <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      <p className="mt-2 text-center text-[10.5px] text-[#8A8B85] dark:text-zinc-500">
        {footerNote ?? (
          <>
            <kbd className="font-sans font-medium text-[#5F605B] dark:text-zinc-400">
              Enter
            </kbd>{" "}
            to send ·{" "}
            <kbd className="font-sans font-medium text-[#5F605B] dark:text-zinc-400">
              Shift + Enter
            </kbd>{" "}
            newline · Informational only — call{" "}
            <strong className="text-[#4A4B47] dark:text-zinc-300">999</strong>{" "}
            for emergencies
          </>
        )}
      </p>
    </div>
  );

  if (bare) return innerCard;

  return (
    <div
      className={cn(
        "mc-bento-shell flex min-h-0 w-full flex-col overflow-hidden",
        className
      )}
    >
      {innerCard}
    </div>
  );
}

export default ChatComposer;
