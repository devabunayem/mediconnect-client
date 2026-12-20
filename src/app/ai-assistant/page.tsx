"use client";

import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Calendar,
  MapPin,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { MediConnectWhiteLogo } from "@/components/SiteHeader";
import {
  ChatComposer,
  type ChatAttachment,
  type ChatMention,
  type ChatMessage,
  type ChatModel,
} from "@/components/ui/chat-composer";
import { ParticleField } from "@/components/ui/particle-field";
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

interface AssistantMeta {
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
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [doctorMentions, setDoctorMentions] = useState<ChatMention[]>([]);

  const counterRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const makeId = (prefix: string) => {
    counterRef.current += 1;
    return `${prefix}-${counterRef.current}`;
  };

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
      .catch(() => {});
    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, []);

  const handleNewChat = () => {
    abortRef.current?.abort();
    setIsSending(false);
    setMessages([]);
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
        reply: string;
        department?: string | null;
        urgency?: "None" | "Routine" | "Soon" | "Emergency";
        doctors?: SuggestedDoctor[];
        model?: string;
      }>("/ai/chat", {
        method: "POST",
        signal: controller.signal,
        body: JSON.stringify({
          message: apiContent,
          attachments,
          history: priorHistory,
        }),
      });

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
            model: res.model,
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
    <div className="flex h-full min-h-[300px] flex-col items-center justify-center px-4 py-10 text-center">
      <div className="mc-bento-shell p-1.5">
        <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#1256D8] text-white [&>svg]:h-7 [&>svg]:w-7">
          <MediConnectWhiteLogo />
        </div>
      </div>

      <h2 className="mt-5 text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] sm:text-[28px] dark:text-white">
        How can I help <span className="text-[#8A8B85]">you today?</span>
      </h2>
      <p className="mt-2 max-w-md text-[13px] leading-relaxed text-[#5F605B] dark:text-slate-400">
        Chat in Bengali, Banglish, or English — type{" "}
        <span className="font-semibold text-[#1256D8]">@</span> to tag a
        verified specialist.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() =>
              sendMessage({ text: prompt, attachments: [], model: "Balanced" })
            }
            className="mc-mini-pill bg-[#FAF9F7] px-3.5 py-2 text-xs text-[#2B2C28] transition hover:border-[#1256D8] hover:bg-[#EDF2FC] hover:text-[#1256D8] dark:bg-zinc-800 dark:text-zinc-200"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="AI HEALTH ASSISTANT"
        title="Talk naturally &"
        mutedTitle="find the right doctor"
        subtitle="Chat in Bengali, Banglish, or English to get matched with verified specialists and upcoming available slots."
      />

      <section className="relative flex flex-1 flex-col overflow-hidden bg-[#FAF9F7] px-3 py-6 sm:px-6 sm:py-10 lg:px-8 dark:bg-[#0B0D12]">
        <ParticleField count={40} colorRgb="18, 86, 216" linkDistance={120} />

        <div className="relative z-10 mx-auto flex w-full max-w-[980px] flex-1 flex-col">
          <ChatComposer
            controlledMessages={messages}
            isSending={isSending}
            mentions={doctorMentions}
            title="MediConnect AI"
            placeholder="Describe symptoms in Bengali, Banglish, or English — or @mention a doctor…"
            emptyState={emptyState}
            renderAssistantHeader={renderAssistantHeader}
            renderAssistantExtra={renderAssistantExtra}
            onSend={sendMessage}
            onStop={handleStop}
            onReset={handleNewChat}
            className="h-[min(680px,calc(100vh-140px))] min-h-[500px]"
            threadClassName="min-h-0 flex-1"
          />
        </div>
      </section>
    </main>
  );
}
