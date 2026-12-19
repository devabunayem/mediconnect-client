"use client";

import { ArrowRight, Send, ShieldAlert, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PageBanner } from "@/components/PageBanner";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

interface TriageEntry {
  question: string;
  department: string;
  guidance: string;
  doctors: AuthUser[];
}

const TRIAGE_RULES = [
  {
    keywords: ["chest", "heart", "palpitation", "blood pressure", "bp", "breath"],
    department: "Cardiology",
    guidance:
      "Your symptoms relate to cardiovascular health. Consulting a verified Cardiologist is recommended. Seek immediate emergency care (999) if chest pain is severe or radiating.",
  },
  {
    keywords: ["headache", "migraine", "dizzy", "dizziness", "nerve", "numbness", "seizure"],
    department: "Neurology",
    guidance:
      "Neurological evaluation is recommended for persistent headaches, dizziness, or nerve symptoms.",
  },
  {
    keywords: ["child", "baby", "infant", "kid", "pediatric", "fever"],
    department: "Pediatrics",
    guidance:
      "For children or infant symptoms, a Pediatrician can provide age-appropriate assessment and guidance.",
  },
  {
    keywords: ["skin", "rash", "acne", "itch", "hair", "allergy"],
    department: "Dermatology",
    guidance:
      "A board-certified Dermatologist can evaluate rashes, persistent skin irritation, or scalp concerns.",
  },
  {
    keywords: ["bone", "joint", "knee", "back", "fracture", "shoulder", "spine"],
    department: "Orthopedics",
    guidance:
      "An Orthopedic specialist is best suited for joint pain, mobility limitations, or musculoskeletal injuries.",
  },
];

export default function AiAssistantPage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<TriageEntry[]>([]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query) return;

    setLoading(true);
    const lower = query.toLowerCase();
    const matched =
      TRIAGE_RULES.find((rule) =>
        rule.keywords.some((kw) => lower.includes(kw))
      ) || {
        department: "General Medicine",
        guidance:
          "Starting with a General Medicine specialist is recommended for initial evaluation and lab guidance.",
      };

    let doctors: AuthUser[] = [];
    try {
      const res = await apiFetch<{ success: boolean; doctors: AuthUser[] }>(
        `/doctors?department=${encodeURIComponent(matched.department)}&limit=3`
      );
      doctors = res.doctors || [];
    } catch {
      doctors = [];
    }

    setHistory((prev) => [
      ...prev,
      {
        question: query,
        department: matched.department,
        guidance: matched.guidance,
        doctors,
      },
    ]);
    setInput("");
    setLoading(false);
  };

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="MEDICONNECT AI TRIAGE"
        title="AI Health Assistant,"
        mutedTitle="guided specialist matching"
        subtitle="Describe your symptoms to get initial department triage and live specialist suggestions."
      />

      <section className="mx-auto w-full max-w-[920px] flex-1 px-4 py-12 sm:px-6">
        <div className="mc-bento-shell space-y-2">
          {/* Safety Disclaimer Card */}
          <div className="mc-bento-card flex items-start gap-3 p-5 text-xs text-[#61625E]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#1256D8]" />
            <p>
              <strong className="text-[#0D0D0D] dark:text-white">
                Medical Disclaimer:
              </strong>{" "}
              MediConnect AI provides preliminary department triage only and does not
              replace professional medical diagnosis. For emergencies, call 999
              immediately.
            </p>
          </div>

          {/* Chat Workspace */}
          <div className="mc-bento-card p-6 sm:p-8">
            <div className="space-y-6">
              {history.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#E6E6E3] bg-[#F7F7F5]/60 p-8 text-center">
                  <Sparkles className="mx-auto h-6 w-6 text-[#1256D8]" />
                  <p className="mt-3 text-sm font-medium text-[#0D0D0D] dark:text-white">
                    Ask about symptoms or medical departments
                  </p>
                  <p className="mt-1 text-xs text-[#61625E]">
                    Example: &ldquo;I have chest tightness and mild dizziness&rdquo; or
                    &ldquo;Persistent knee pain when climbing stairs&rdquo;
                  </p>
                </div>
              ) : (
                history.map((item, idx) => (
                  <div key={idx} className="space-y-3">
                    <div className="ml-auto max-w-lg rounded-2xl rounded-br-xs bg-[#0D0D0D] px-4 py-3 text-sm text-white">
                      {item.question}
                    </div>
                    <div className="rounded-2xl rounded-bl-xs border border-[#E6E6E3] bg-[#F7F7F5] p-5 dark:border-slate-700 dark:bg-slate-900">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1256D8]">
                          RECOMMENDED DEPARTMENT
                        </span>
                        <span className="mc-mini-pill">{item.department}</span>
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#0D0D0D] dark:text-slate-200">
                        {item.guidance}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E6E6E3] pt-3 dark:border-slate-800">
                        <Link
                          href={`/doctors?department=${encodeURIComponent(item.department)}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0f48b8]"
                        >
                          Browse {item.department} Specialists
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
            </div>

            <form onSubmit={handleAnalyze} className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your symptoms..."
                className="min-w-0 flex-1 rounded-full border border-[#E6E6E3] bg-[#F7F7F5] px-5 py-3 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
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
