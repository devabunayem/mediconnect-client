"use client";

import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { apiFetch } from "@/lib/api";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/contact", {
        method: "POST",
        body: JSON.stringify({ name, email, subject, message }),
      });
      toast.success("Support ticket submitted. Our team will respond shortly.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit ticket");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="CONTACT & CARE DESK"
        title="How can we help,"
        mutedTitle="reach our care support team"
        subtitle="Questions about specialist bookings, operator verification, or payments? Submit a support ticket directly."
      />

      <section className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="mc-bento-shell">
          <div className="grid gap-2 lg:grid-cols-12">
            {/* Left Info Card */}
            <div className="mc-bento-card flex flex-col justify-between p-7 lg:col-span-5">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                  DIRECT CHANNELS
                </span>
                <h2 className="mt-2 text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                  24/7 Care Support
                </h2>
                <p className="mt-2 text-sm text-[#61625E] dark:text-slate-400">
                  Our clinical coordination team monitors support tickets around the
                  clock.
                </p>

                <div className="mt-7 space-y-4 text-sm">
                  <div className="flex items-center gap-3 rounded-xl border border-[#EFEFEB] bg-[#F7F7F5] p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                    <Phone className="h-4 w-4 text-[#1256D8]" />
                    <span>Emergency: 999 / +880-1700-000000</span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-[#EFEFEB] bg-[#F7F7F5] p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                    <Mail className="h-4 w-4 text-[#1256D8]" />
                    <span>support@mediconnect.com</span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-[#EFEFEB] bg-[#F7F7F5] p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                    <MapPin className="h-4 w-4 text-[#1256D8]" />
                    <span>Dhaka, Bangladesh</span>
                  </div>
                </div>
              </div>

              <p className="mt-6 font-mono text-[11px] text-[#939390]">
                AVG RESPONSE TIME: &lt; 15 MINUTES
              </p>
            </div>

            {/* Right Form Card */}
            <form
              onSubmit={handleSubmit}
              className="mc-bento-card space-y-4 p-7 lg:col-span-7"
            >
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                SUBMIT A TICKET
              </span>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#1256D8] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Submit Ticket →"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
