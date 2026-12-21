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

      <section className="mx-auto w-full max-w-[1160px] flex-1 space-y-6 px-4 pb-24 pt-14 sm:px-6 lg:px-8">
        <div className="mc-bento-shell">
          <div className="grid gap-2 lg:grid-cols-12">
            {/* Left Info Card */}
            <div className="mc-bento-card flex min-w-0 flex-col justify-between p-5 sm:p-7 lg:col-span-5">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                  DIRECT CHANNELS
                </span>
                <h2 className="mt-2 text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                  24/7 Care Support
                </h2>
                <p className="mt-2 text-sm text-[#61625E] dark:text-slate-400">
                  Our clinical coordination team monitors support tickets around
                  the clock.
                </p>

                <div className="mt-7 space-y-4 text-sm">
                  <div className="flex items-center gap-3 rounded-xl border border-[#EFEFEB] bg-[#F7F7F5] p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                    <Phone className="h-4 w-4 shrink-0 text-[#1256D8]" />
                    <span>Emergency: 999 · Helpline: +880 9612-345678</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#EFEFEB] bg-[#F7F7F5] p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                    <Mail className="h-4 w-4 shrink-0 text-[#1256D8]" />
                    <span className="min-w-0 break-all text-xs sm:text-sm">care@mediconnect.com.bd</span>
                  </div>
                  <div className="flex items-center gap-3 rounded-xl border border-[#EFEFEB] bg-[#F7F7F5] p-3.5 dark:border-slate-700 dark:bg-slate-800/50">
                    <MapPin className="h-4 w-4 shrink-0 text-[#1256D8]" />
                    <span>Gulshan-2, Dhaka 1212, Bangladesh</span>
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
              className="mc-bento-card min-w-0 space-y-4 p-5 sm:p-7 lg:col-span-7"
            >
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                SUBMIT A TICKET
              </span>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Booking, verification, or payment help"
                  className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how our care team can help..."
                  className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#1256D8] disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Submit Ticket"}
              </button>
            </form>
          </div>
        </div>

        {/* Embedded Interactive Location Map */}
        <div className="mc-bento-shell">
          <div className="mc-bento-card overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFEB] px-6 py-4">
              <div>
                <h3 className="text-base font-medium text-[#0D0D0D] dark:text-white">
                  MediConnect Care Hub — Dhaka
                </h3>
                <p className="text-xs text-[#61625E]">
                  Gulshan-2, Dhaka 1212, Bangladesh · Open Sat–Thu, 8:00 AM – 10:00 PM
                </p>
              </div>
              <a
                href="https://www.openstreetmap.org/?mlat=23.7925&mlon=90.4078#map=15/23.7925/90.4078"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-[#1256D8] hover:underline"
              >
                Open larger map
              </a>
            </div>
            <div className="relative h-[320px] w-full bg-[#F7F7F5]">
              <iframe
                title="MediConnect Care Hub location map in Gulshan-2, Dhaka"
                src="https://www.openstreetmap.org/export/embed.html?bbox=90.392%2C23.782%2C90.424%2C23.803&layer=mapnik&marker=23.7925%2C90.4078"
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
