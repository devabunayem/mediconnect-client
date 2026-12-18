import { Award, Building2, ShieldCheck, Users } from "lucide-react";

const PILLARS = [
  {
    title: "Verified Specialists",
    description:
      "Every doctor and clinic operator undergoes credential and medical license review by platform administrators before listing.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent Scheduling",
    description:
      "Real-time slot collision prevention guarantees that your confirmed consultation time is exclusively yours.",
    icon: Award,
  },
  {
    title: "Partner Clinics & Diagnostics",
    description:
      "Seamless coordination between independent specialists, private clinics, and diagnostic centers.",
    icon: Building2,
  },
  {
    title: "Patient-First Care",
    description:
      "Organized digital prescriptions, consultation notes, and AI-guided department triage.",
    icon: Users,
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#303030] dark:text-[#FFFFFF] dark:text-[#9EA8B1]">
          About MediConnect
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl dark:text-white">
          Modernizing Telehealth &amp; Specialist Access
        </h1>
        <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          MediConnect is a full-stack, role-based healthcare booking and telehealth
          management ecosystem designed to bridge the gap between patients and verified
          medical specialists with transparent pricing and guaranteed appointment slots.
        </p>
      </div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBEBEB] text-[#303030] dark:text-[#FFFFFF] dark:bg-[#262626] dark:text-[#9EA8B1]">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                {pillar.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </div>
    </main>
  );
}
