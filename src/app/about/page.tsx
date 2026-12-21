import {
  Award,
  Building2,
  CheckCircle2,
  FileCheck2,
  Lock,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import Link from "next/link";
import { PageBanner } from "@/components/PageBanner";

const PILLARS = [
  {
    tag: "VERIFICATION",
    title: "Verified Specialists",
    description:
      "Every doctor and clinic operator undergoes credential and medical license review by platform administrators before listing.",
    icon: ShieldCheck,
  },
  {
    tag: "SCHEDULING",
    title: "Transparent Scheduling",
    description:
      "Real-time slot collision prevention guarantees that your confirmed consultation time is exclusively yours.",
    icon: Award,
  },
  {
    tag: "NETWORK",
    title: "Partner Clinics & Diagnostics",
    description:
      "Seamless coordination between independent specialists, private clinics, and diagnostic centers.",
    icon: Building2,
  },
  {
    tag: "CARE FIRST",
    title: "Patient-First Care",
    description:
      "Organized digital prescriptions, consultation notes, and AI-guided department triage.",
    icon: Users,
  },
];

const ADVISORY_TEAM = [
  {
    name: "Prof. Dr. Mahmudul Haque",
    role: "Chief Clinical Advisor · Cardiology",
    credentials: "MBBS, MD, FCPS · 22 yrs clinical leadership",
    focus: "Oversees telehealth clinical protocols and specialist onboarding standards.",
  },
  {
    name: "Dr. Sabrina Yasmin",
    role: "Head of Quality & Diagnostics",
    credentials: "MBBS, MRCP (UK) · 15 yrs hospital medicine",
    focus: "Reviews prescription templates, diagnostic referral flows, and patient safety metrics.",
  },
  {
    name: "Dr. Tanvir Chowdhury",
    role: "Digital Health & Triage Lead",
    credentials: "MBBS, MPH · Health Informatics",
    focus: "Guides responsible AI department matching and emergency escalation rules.",
  },
];

const PARTNER_CENTERS = [
  {
    name: "MediConnect Heart & Vascular Center",
    city: "Dhaka",
    accreditation: "ISO 15189 Lab Accredited",
    specialties: "Cardiology, Echo, ECG",
  },
  {
    name: "Bayview Diagnostic & Specialty Clinic",
    city: "Chattogram",
    accreditation: "DGHS Licensed Facility",
    specialties: "Orthopedics, General Medicine",
  },
  {
    name: "Northeast Family Care Hospital",
    city: "Sylhet",
    accreditation: "24/7 Emergency Support",
    specialties: "Pediatrics, Internal Medicine",
  },
  {
    name: "Padma Neuro & Skin Institute",
    city: "Rajshahi",
    accreditation: "Verified Partner Network",
    specialties: "Neurology, Dermatology",
  },
];

const CLINICAL_STANDARDS = [
  {
    title: "BMDC License Verification",
    text: "Every operator submits a registration number and license document before becoming publicly discoverable.",
    icon: FileCheck2,
  },
  {
    title: "Encrypted Records & Privacy",
    text: "Role-based JWT authorization isolates patient notes, prescriptions, and billing data strictly to authorized parties.",
    icon: Lock,
  },
  {
    title: "Collision-Free Slot Guarantee",
    text: "Atomic server-side validation blocks overlapping appointments and automatically locks elapsed time slots.",
    icon: CheckCircle2,
  },
  {
    title: "Clear Emergency Escalation",
    text: "AI triage immediately flags urgent red-flag symptoms and directs patients to emergency care (999).",
    icon: Stethoscope,
  },
];

export default function AboutPage() {
  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="ABOUT MEDICONNECT"
        title="Modernizing telehealth,"
        mutedTitle="built around clinical trust"
        subtitle="A full-stack healthcare booking and telehealth ecosystem connecting patients with verified medical specialists."
      >
        <div className="flex justify-center gap-3">
          <Link href="/doctors" className="mc-pill mc-white">
            Find Specialists
          </Link>
          <Link href="/contact" className="mc-pill mc-glass">
            Contact Care Desk
          </Link>
        </div>
      </PageBanner>

      <div className="mx-auto w-full max-w-[1160px] flex-1 space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {/* Vision & Mission Pillars */}
        <section>
          <div className="mb-6 max-w-2xl">
            <h2 className="text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] sm:text-[32px] dark:text-white">
              Vision &amp; <span className="text-[#8A8B85]">mission</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
              We make verified specialist care transparent, timely, and
              accessible across online video consultations and partner clinics.
            </p>
          </div>
          <div className="mc-bento-shell">
            <div className="grid gap-2 sm:grid-cols-2">
              {PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="mc-bento-card p-7">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1256D8]/10 text-[#1256D8] dark:bg-blue-950 dark:text-blue-400">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-[10px] font-semibold tracking-wider text-[#939390]">
                        {pillar.tag}
                      </span>
                    </div>
                    <h3 className="mt-5 text-xl font-medium tracking-tight text-[#0D0D0D] dark:text-white">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
                      {pillar.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Healthcare Advisory Team */}
        <section>
          <div className="mb-6 max-w-2xl">
            <h2 className="text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] sm:text-[32px] dark:text-white">
              Clinical <span className="text-[#8A8B85]">advisory team</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
              Experienced physicians guiding our verification criteria, triage
              safety, and care delivery quality.
            </p>
          </div>
          <div className="mc-bento-shell">
            <div className="grid gap-2 md:grid-cols-3">
              {ADVISORY_TEAM.map((member) => (
                <div
                  key={member.name}
                  className="mc-bento-card flex h-full flex-col p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1256D8]/10 text-sm font-semibold text-[#1256D8]">
                    {member.name
                      .replace(/^Prof\.\s*|^Dr\.\s*/g, "")
                      .split(" ")
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join("")}
                  </div>
                  <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#1256D8]">
                    {member.role}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-[#7A7B75]">
                    {member.credentials}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
                    {member.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Partner Medical Centers */}
        <section>
          <div className="mb-6 max-w-2xl">
            <h2 className="text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] sm:text-[32px] dark:text-white">
              Partner <span className="text-[#8A8B85]">medical centers</span>
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
              Accredited clinics and diagnostic networks collaborating with
              MediConnect across major cities.
            </p>
          </div>
          <div className="mc-bento-shell">
            <div className="grid gap-2 sm:grid-cols-2">
              {PARTNER_CENTERS.map((center) => (
                <div
                  key={center.name}
                  className="mc-bento-card flex flex-col justify-between p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F7F5] px-2.5 py-1 text-[11px] font-medium text-[#2B2C28]">
                        <Building2 className="h-3 w-3 text-[#1256D8]" />
                        {center.city}
                      </span>
                      <span className="text-[11px] font-medium text-emerald-700">
                        {center.accreditation}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#0D0D0D] dark:text-white">
                      {center.name}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs text-[#61625E] dark:text-slate-400">
                    Key departments: {center.specialties}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Clinical Standards */}
        <section>
          <div className="mb-6 max-w-2xl">
            <h2 className="text-2xl font-normal tracking-[-0.03em] text-[#0D0D0D] sm:text-[32px] dark:text-white">
              Clinical <span className="text-[#8A8B85]">standards</span>
            </h2>
          </div>
          <div className="mc-bento-shell">
            <div className="grid gap-2 sm:grid-cols-2">
              {CLINICAL_STANDARDS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="mc-bento-card flex items-start gap-4 p-6"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1256D8]/10 text-[#1256D8]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-medium text-[#0D0D0D] dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
