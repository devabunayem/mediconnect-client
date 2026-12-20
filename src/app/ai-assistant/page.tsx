"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Send,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

interface TriageEntry {
  question: string;
  department: string;
  urgency: "Routine" | "Soon" | "Emergency";
  guidance: string;
  nextSteps: string[];
  doctors: AuthUser[];
  model?: string;
}

const QUICK_PROMPTS = [
  "Chest tightness and mild dizziness",
  "Persistent migraine for 3 days",
  "Child has fever and cough",
  "Knee pain when climbing stairs",
];

export default function AiAssistantPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<TriageEntry[]>([]);

  const submitQuery = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setLoading(true);
    setInput("");

    try {
      const priorMessages = history.flatMap((entry) => [
        { role: "user" as const, content: entry.question },
        { role: "assistant" as const, content: entry.guidance },
      ]);

      const res = await apiFetch<{
        success: boolean;
        department: string;
        urgency: "Routine" | "Soon" | "Emergency";
        guidance: string;
        nextSteps: string[];
        doctors: AuthUser[];
        model?: string;
      }>("/ai/triage", {
        method: "POST",
        body: JSON.stringify({
          message: trimmed,
          history: priorMessages.slice(-6),
        }),
      });

      setHistory((prev) => [
        ...prev,
        {
          question: trimmed,
          department: res.department,
          urgency: res.urgency,
          guidance: res.guidance,
          nextSteps: res.nextSteps || [],
          doctors: res.doctors || [],
          model: res.model,
        },
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuery(input);
  };

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="AI HEALTH ASSISTANT"
        title="Symptom triage &"
        mutedTitle="guided specialist matching"
        subtitle="Powered by live LLM triage — describe your symptoms to get instant department guidance and verified doctors."
      />

      <section className="mx-auto w-full max-w-[920px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mc-bento-shell space-y-2">
          {/* Safety Disclaimer */}
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="leading-relaxed">
              <strong>Medical Disclaimer:</strong> MediConnect AI provides
              informational triage guidance only and does not replace professional
              medical diagnosis. For emergencies, call <strong>999</strong> immediately.
            </p>
          </div>

          {/* Chat Workspace */}
          <div className="mc-bento-card p-5 sm:p-8">
            <div className="space-y-6">
              {history.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#E6E6E3] bg-[#FAF9F7] p-8 text-center dark:border-slate-700 dark:bg-slate-900/50">
                  <Sparkles className="mx-auto h-6 w-6 text-[#1256D8]" />
                  <p className="mt-3 text-sm font-medium text-[#0D0D0D] dark:text-white">
                    Describe your symptoms or health question
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => submitQuery(prompt)}
                        className="mc-mini-pill px-3.5 py-1.5 text-xs transition hover:border-[#1256D8] hover:text-[#1256D8]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                history.map((item, idx) => (
                  <div key={idx} className="mc-dash-panel space-y-3">
                    <div className="ml-auto max-w-lg rounded-2xl rounded-br-xs bg-[#0D0D0D] px-4 py-3 text-sm text-white">
                      {item.question}
                    </div>
                    <div className="rounded-2xl rounded-bl-xs border border-[#E6E6E3] bg-[#FAF9F7] p-5 dark:border-slate-700 dark:bg-slate-900">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1256D8]">
                          AI TRIAGE GUIDANCE
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              item.urgency === "Emergency"
                                ? "bg-rose-100 text-rose-700"
                                : item.urgency === "Soon"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {item.urgency === "Emergency" && (
                              <AlertTriangle className="h-3 w-3" />
                            )}
                            {item.urgency}
                          </span>
                          <span className="mc-mini-pill">{item.department}</span>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-[#0D0D0D] dark:text-slate-200">
                        {item.guidance}
                      </p>

                      {item.nextSteps.length > 0 && (
                        <ul className="mt-3.5 space-y-1.5 text-xs text-[#4A4B47] dark:text-slate-300">
                          {item.nextSteps.map((step) => (
                            <li key={step} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1256D8]" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6E6E3] pt-3.5 dark:border-slate-800">
                        <Link
                          href={`/doctors?department=${encodeURIComponent(item.department)}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0D46B8]"
                        >
                          Browse {item.department}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {item.doctors.map((doc) => (
                          <Link
                            key={doc._id}
                            href={`/doctors/${doc._id}`}
                            className="mc-mini-pill hover:border-[#1256D8]"
                          >
                            {doc.name} (${doc.consultationFee ?? 0})
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              )}

              {loading && (
                <div className="space-y-2 rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-5">
                  <div className="mc-skeleton h-3 w-36 rounded" />
                  <div className="mc-skeleton h-4 w-full rounded" />
                  <div className="mc-skeleton h-4 w-4/5 rounded" />
                </div>
              )}
            </div>

            <form
              onSubmit={handleAnalyze}
              className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your symptoms..."
                className="min-w-0 flex-1 rounded-full border border-[#E6E6E3] bg-[#FAF9F7] px-5 py-3 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#1256D8] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {loading ? "Analyzing..." : "Analyze"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
