import { Award, Building2, ShieldCheck, Users } from "lucide-react";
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

      <section className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-14 sm:px-6 lg:px-8">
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
                  <h2 className="mt-5 text-xl font-medium tracking-tight text-[#0D0D0D] dark:text-white">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#61625E] dark:text-slate-400">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
