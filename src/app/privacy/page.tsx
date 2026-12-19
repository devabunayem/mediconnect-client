import { ArrowRight, Lock, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { PageBanner } from "@/components/PageBanner";

const PRIVACY_SECTIONS = [
  {
    num: "01",
    title: "Information We Collect",
    body: "When you create an account or book a consultation on MediConnect, we collect your name, email address, contact phone number, appointment preferences (Online Video or In-Person), visit regularity, and the symptom summary you choose to submit for clinical triage.",
  },
  {
    num: "02",
    title: "How We Use Your Data",
    body: "Your information is used strictly to match you with verified specialists, prevent double-booking collisions, share relevant intake context with your chosen doctor before a session, send booking updates, and improve platform reliability.",
  },
  {
    num: "03",
    title: "Security & Authentication",
    body: "Account access is protected with salted bcrypt password hashing and signed JWT authentication tokens. We never expose password hashes or private intake notes in public directory APIs or doctor search listings.",
  },
  {
    num: "04",
    title: "Specialist & Clinic Access",
    body: "Only the verified specialist or clinic operator tied to your booked appointment—and authorized platform administrators handling compliance—can view your consultation intake details, prescriptions, and visit notes.",
  },
  {
    num: "05",
    title: "Payments & Financial Records",
    body: "Consultation fees are displayed clearly before booking with zero hidden platform surcharge. Online checkout is processed through encrypted payment gateways; MediConnect never stores raw card numbers or CVV codes on its servers.",
  },
  {
    num: "06",
    title: "Your Rights & Data Requests",
    body: "You may update your profile details, review saved specialists, manage upcoming bookings, or request account deletion at any time by visiting your Profile page or contacting our support team at care@mediconnect.com.bd.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="LEGAL · PRIVACY POLICY"
        title="Your health data,"
        mutedTitle="protected by design"
        subtitle="Clear, plain-language explanation of how MediConnect collects, safeguards, and handles patient and specialist information."
      />

      <section className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {/* Summary Strip */}
        <div className="mc-bento-shell mb-8">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="mc-bento-card flex items-start gap-3.5 p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1256D8]/10 text-[#1256D8]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0D0D0D] dark:text-white">
                  Zero Third-Party Ad Selling
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#61625E] dark:text-slate-400">
                  We do not sell, rent, or trade patient symptoms or contact
                  details to advertisers or external brokers.
                </p>
              </div>
            </div>
            <div className="mc-bento-card flex items-start gap-3.5 p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1256D8]/10 text-[#1256D8]">
                <Lock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#0D0D0D] dark:text-white">
                  Role-Scoped Medical Access
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#61625E] dark:text-slate-400">
                  Intake notes and consultation records are strictly scoped to
                  you and your assigned specialist.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Policy Clauses */}
        <div className="mc-bento-shell">
          <div className="rounded-[22px] border border-[#E6E6E3] bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-[#11141B]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFEB] pb-5 dark:border-slate-800">
              <h2 className="text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                MediConnect Privacy Policy
              </h2>
              <span className="mc-mini-pill font-mono text-[11px]">
                Effective: December 2026
              </span>
            </div>

            <div className="divide-y divide-[#EFEFEB] dark:divide-slate-800">
              {PRIVACY_SECTIONS.map((item) => (
                <div
                  key={item.num}
                  className="grid gap-3 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <div className="sm:col-span-4">
                    <span className="font-mono text-[11px] font-semibold text-[#1256D8]">
                      {item.num}
                    </span>
                    <h3 className="mt-1 text-[16px] font-medium text-[#0D0D0D] dark:text-white">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-[#61625E] sm:col-span-8 dark:text-slate-400">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#FAF9F7] p-5 dark:bg-slate-900/60">
              <p className="text-xs leading-relaxed text-[#4A4B47] dark:text-slate-300">
                Questions about privacy or data removal? Reach us at{" "}
                <strong className="font-semibold text-[#0D0D0D] dark:text-white">
                  care@mediconnect.com.bd
                </strong>
                .
              </p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#0D46B8]"
              >
                Contact Support <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
