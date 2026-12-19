import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { PageBanner } from "@/components/PageBanner";

const TERMS_SECTIONS = [
  {
    num: "01",
    title: "Platform Role & Scope",
    body: "MediConnect connects patients with independent, BMDC-verified doctors and accredited clinics for scheduled Online Video and In-Person consultations. MediConnect is a care-coordination platform and does not replace emergency hospital services.",
  },
  {
    num: "02",
    title: "Account Accuracy & Patient Intake",
    body: "Patients agree to provide accurate contact details, visit regularity, and symptom summaries when reserving a consultation slot. Inaccurate or misleading intake details may affect clinical preparation and triage quality.",
  },
  {
    num: "03",
    title: "Slot Reservations & Collision Prevention",
    body: "Each available consultation time slot is protected against double-booking. When you confirm a booking, the selected time is locked exclusively for you pending checkout and consultation completion.",
  },
  {
    num: "04",
    title: "Fees & Cancellations",
    body: "Consultation fees are set transparently per specialist with zero hidden platform surcharge. Pending, unpaid appointments may be cancelled directly from your Patient Dashboard so the slot can be released to other patients.",
  },
  {
    num: "05",
    title: "Specialist Verification & Conduct",
    body: "Doctors and clinic operators must submit valid medical credentials (such as BMDC registration numbers) and receive administrator approval before appearing as verified specialists in the public directory.",
  },
  {
    num: "06",
    title: "AI Triage Guidance",
    body: "The MediConnect AI Health Assistant provides informational symptom guidance and department recommendations only. It is not a medical diagnosis—always consult a qualified physician for treatment decisions.",
  },
];

export default function TermsPage() {
  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="LEGAL · TERMS OF SERVICE"
        title="Simple, transparent"
        mutedTitle="terms for patients & clinics"
        subtitle="The core rules that keep appointment booking, specialist verification, and telehealth consultations safe and reliable."
      />

      <section className="mx-auto w-full max-w-[1040px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mc-bento-shell">
          <div className="rounded-[22px] border border-[#E6E6E3] bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-[#11141B]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEFEB] pb-5 dark:border-slate-800">
              <h2 className="text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] dark:text-white">
                Terms of Service
              </h2>
              <span className="mc-mini-pill font-mono text-[11px]">
                Last updated: December 2026
              </span>
            </div>

            <div className="divide-y divide-[#EFEFEB] dark:divide-slate-800">
              {TERMS_SECTIONS.map((item) => (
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
                Experiencing a medical emergency? Do not wait for an online
                booking—view immediate guidance on our Emergency Care page.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/emergency"
                  className="mc-mini-pill px-4 py-2 text-xs font-medium text-[#0D0D0D] transition hover:border-rose-400 hover:text-rose-600"
                >
                  Emergency Care
                </Link>
                <Link
                  href="/doctors"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-5 py-2 text-xs font-medium text-white transition hover:bg-[#0D46B8]"
                >
                  Find a Specialist <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
