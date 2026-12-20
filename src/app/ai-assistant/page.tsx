"use client";

import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Calendar,
  MapPin,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { apiFetch } from "@/lib/api";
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

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  department?: string | null;
  urgency?: "None" | "Routine" | "Soon" | "Emergency";
  doctors?: SuggestedDoctor[];
  model?: string;
}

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
      {/* Flat Cobalt Portrait Header */}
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

        {/* Solid white verified & rating pills */}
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

      {/* Details */}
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
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef(0);

  useEffect(() => {
    if (messages.length === 0 && !loading) return;
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, loading]);

  const makeId = (prefix: string) => {
    counterRef.current += 1;
    return `${prefix}-${counterRef.current}`;
  };

  const handleNewChat = () => {
    setMessages([]);
    setInput("");
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: makeId("u"),
      role: "user",
      content: trimmed,
    };

    const priorHistory = messages.slice(-12).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<{
        success: boolean;
        reply: string;
        department?: string | null;
        urgency?: "None" | "Routine" | "Soon" | "Emergency";
        doctors?: SuggestedDoctor[];
        model?: string;
      }>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          history: priorHistory,
        }),
      });

      const assistantMsg: ChatMessage = {
        id: makeId("a"),
        role: "assistant",
        content: res.reply,
        department: res.department || null,
        urgency: res.urgency || "None",
        doctors: res.doctors || [],
        model: res.model,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI chat failed");
      setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
      setInput(trimmed);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="AI HEALTH CHAT"
        title="Talk naturally &"
        mutedTitle="find the right doctor"
        subtitle="Grounded in live MediConnect doctors, departments, fees, and open slots — chat in Bengali, Banglish, or English."
      />

      <section className="mx-auto w-full max-w-[960px] flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mc-bento-shell space-y-2">
          {/* Safety disclaimer bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] px-4 py-3 text-xs text-[#4A4B47] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#1256D8]" />
              <p className="leading-relaxed">
                Informational guidance only — not a medical diagnosis. For
                emergencies, call <strong>999</strong> immediately.
              </p>
            </div>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#E6E6E3] bg-white px-3 py-1.5 text-[11px] font-medium text-[#0D0D0D] transition hover:border-[#1256D8] hover:text-[#1256D8] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <RotateCcw className="h-3 w-3" />
                New chat
              </button>
            )}
          </div>

          {/* Chat Container */}
          <div className="mc-bento-card flex min-h-[520px] flex-col p-4 sm:p-6">
            {/* Scrollable conversation stream */}
            <div className="flex-1 space-y-5 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E6E6E3] bg-[#FAF9F7] px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900/40">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1256D8] text-white">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-base font-semibold text-[#0D0D0D] dark:text-white">
                    How can I help you today?
                  </h2>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#5F605B] dark:text-slate-400">
                    Ask anything in Bengali, Banglish, or English — share your
                    symptoms, compare verified specialists, check live fees, or
                    learn how booking works.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="mc-mini-pill px-3.5 py-1.5 text-xs transition hover:border-[#1256D8] hover:text-[#1256D8]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((msg) =>
                  msg.role === "user" ? (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-[#0D0D0D] px-4 py-2.5 text-sm leading-relaxed text-white sm:max-w-[70%]">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex items-start gap-2.5 sm:gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1256D8] text-white">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1 space-y-3">
                        <div className="rounded-2xl rounded-tl-sm border border-[#EFEFEB] bg-[#FAF9F7] px-4 py-3 text-sm leading-relaxed text-[#0D0D0D] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                          {(msg.urgency && msg.urgency !== "None") || msg.department ? (
                            <div className="mb-2 flex flex-wrap items-center gap-1.5">
                              {msg.urgency && msg.urgency !== "None" && (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                                    msg.urgency === "Emergency"
                                      ? "bg-rose-100 text-rose-700"
                                      : msg.urgency === "Soon"
                                        ? "bg-amber-100 text-amber-800"
                                        : "bg-emerald-100 text-emerald-800"
                                  }`}
                                >
                                  {msg.urgency === "Emergency" && (
                                    <AlertTriangle className="h-3 w-3" />
                                  )}
                                  {msg.urgency}
                                </span>
                              )}
                              {msg.department && (
                                <Link
                                  href={`/doctors?department=${encodeURIComponent(msg.department)}`}
                                  className="rounded-full bg-[#EDF2FC] px-2.5 py-0.5 text-[10px] font-semibold text-[#1256D8] hover:bg-[#DCE7FA]"
                                >
                                  {msg.department}
                                </Link>
                              )}
                            </div>
                          ) : null}

                          <p className="whitespace-pre-line">{msg.content}</p>
                        </div>

                        {/* Matched Verified Doctor Portrait Cards */}
                        {msg.doctors && msg.doctors.length > 0 && (
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {msg.doctors.map((doc) => (
                              <DoctorSuggestionCard key={doc._id} doctor={doc} />
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                )
              )}

              {loading && (
                <div className="flex items-start gap-2.5 sm:gap-3">
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1256D8] text-white">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm border border-[#EFEFEB] bg-[#FAF9F7] px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#1256D8] [animation-delay:-0.2s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#1256D8] [animation-delay:-0.1s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-[#1256D8]" />
                    </div>
                  </div>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="mt-5 flex flex-col gap-2.5 border-t border-[#EFEFEB] pt-4 sm:flex-row sm:gap-2 dark:border-slate-800"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message in Bengali, Banglish, or English..."
                className="min-w-0 flex-1 rounded-full border border-[#E6E6E3] bg-[#FAF9F7] px-5 py-3 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#1256D8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {loading ? "Thinking..." : "Send"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
