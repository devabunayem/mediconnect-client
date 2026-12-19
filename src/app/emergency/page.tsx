import {
  AlertTriangle,
  ArrowRight,
  Building2,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { PageBanner } from "@/components/PageBanner";

const RED_FLAGS = [
  "Severe chest pain, tightness, or pain spreading to arm or jaw",
  "Sudden difficulty breathing, choking, or bluish lips",
  "Stroke signs: facial drooping, arm weakness, or slurred speech",
  "Uncontrolled bleeding, severe head injury, or loss of consciousness",
  "High persistent fever with stiff neck, rash, or confusion",
  "Severe allergic reaction with swelling of throat or tongue",
];

const PARTNER_CENTERS = [
  {
    name: "MediConnect Heart Institute",
    area: "Dhaka, Bangladesh",
    focus: "Cardiac Triage & Urgent Evaluation",
  },
  {
    name: "Apex Neuro Care Clinic",
    area: "Dhaka, Bangladesh",
    focus: "Neurology & Acute Headache Care",
  },
  {
    name: "Metro General Telehealth",
    area: "Sylhet, Bangladesh",
    focus: "Internal Medicine & Urgent Routing",
  },
];

export default function EmergencyPage() {
  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="24/7 EMERGENCY CARE"
        title="Immediate help"
        mutedTitle="when every second counts"
        subtitle="If you or someone nearby faces a life-threatening emergency, call national emergency services right away instead of booking an online slot."
      />

      <section className="mx-auto w-full max-w-[1160px] flex-1 space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        {/* Direct Emergency Call Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-[24px] bg-rose-600 p-7 text-white sm:p-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-rose-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                National Emergency
              </span>
              <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
                Call 999
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/90">
                Available 24/7 across Bangladesh for ambulance dispatch,
                emergency room coordination, and life-saving response.
              </p>
            </div>
            <a
              href="tel:999"
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-semibold text-rose-700 transition hover:bg-[#FAF9F7]"
            >
              <Phone className="h-3.5 w-3.5" />
              Dial 999 Now
            </a>
          </div>

          <div className="flex flex-col justify-between rounded-[24px] border border-[#E6E6E3] bg-[#FAF9F7] p-7 text-[#0D0D0D] sm:p-8 dark:border-slate-800 dark:bg-[#11141B] dark:text-white">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-white">
                <Phone className="h-3.5 w-3.5" />
                MediConnect Care Desk
              </span>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                +880 9612-345678
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
                For urgent specialist routing, partner clinic directions, or
                rescheduling assistance. Office: House 42, Road 11, Banani,
                Dhaka 1213.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="tel:+8809612345678"
                className="inline-flex items-center gap-2 rounded-full bg-[#0D0D0D] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#1256D8] dark:bg-white dark:text-[#0D0D0D]"
              >
                <Phone className="h-3.5 w-3.5" />
                Call Helpline
              </a>
              <Link
                href="/ai-assistant"
                className="mc-mini-pill inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium transition hover:border-[#1256D8] hover:text-[#1256D8]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#1256D8]" />
                AI Symptom Check
              </Link>
            </div>
          </div>
        </div>

        {/* Warning Signs Checklist */}
        <div className="mc-bento-shell">
          <div className="rounded-[22px] border border-[#E6E6E3] bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#11141B]">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
              WHEN TO GO TO AN ER
            </span>
            <h2 className="mt-2 text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] sm:text-3xl dark:text-white">
              Symptoms requiring{" "}
              <span className="text-[#8D8E88]">immediate emergency care</span>
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {RED_FLAGS.map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-4 text-sm text-[#4A4B47] dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Partner Clinics */}
        <div className="mc-bento-shell">
          <div className="rounded-[22px] border border-[#E6E6E3] bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#11141B]">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                  PARTNER CLINICS
                </span>
                <h2 className="mt-2 text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                  Urgent specialist routing centers
                </h2>
              </div>
              <Link
                href="/doctors"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#0D46B8]"
              >
                Browse All Specialists <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {PARTNER_CENTERS.map((center) => (
                <div
                  key={center.name}
                  className="rounded-2xl border border-[#EFEFEB] bg-[#FAF9F7] p-5 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1256D8]/10 text-[#1256D8]">
                    <Building2 className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3.5 text-base font-medium text-[#0D0D0D] dark:text-white">
                    {center.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#61625E] dark:text-slate-400">
                    {center.focus}
                  </p>
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#4A4B47] dark:text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-[#1256D8]" />
                    {center.area}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
