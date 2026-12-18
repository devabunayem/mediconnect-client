"use client";

import { Activity, CheckCircle, DollarSign, ShieldAlert, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

interface AdminAnalytics {
  totalPlatformRevenue: number;
  activeAppointments: number;
  userCounts: Array<{ _id: string; count: number }>;
  topSpecialties: Array<{ department: string; appointments: number }>;
}

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [operators, setOperators] = useState<AuthUser[]>([]);

  const loadAdminData = useCallback(async () => {
    try {
      const [analyticsRes, operatorsRes] = await Promise.all([
        apiFetch<AdminAnalytics & { success: boolean }>("/analytics/admin"),
        apiFetch<{ success: boolean; operators: AuthUser[] }>("/admin/operators"),
      ]);
      setAnalytics(analyticsRes);
      setOperators(operatorsRes.operators || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load admin data");
    }
  }, []);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.role !== "admin") {
        router.push(`/dashboard/${user.role}`);
      } else {
        loadAdminData();
      }
    }
  }, [user, loading, router, loadAdminData]);

  const handleVerifyOperator = async (
    id: string,
    verificationStatus: "approved" | "rejected" | "suspended"
  ) => {
    try {
      await apiFetch(`/admin/operators/${id}/verify`, {
        method: "PATCH",
        body: JSON.stringify({
          verificationStatus,
          isVerified: verificationStatus === "approved",
        }),
      });
      toast.success(`Operator status updated to ${verificationStatus}`);
      loadAdminData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Verification update failed");
    }
  };

  if (loading || !user) {
    return (
      <main className="flex flex-1 flex-col bg-[#FFFFFF]">
        <PageBanner eyebrow="ADMIN GOVERNANCE" title="Loading platform console..." />
      </main>
    );
  }

  const totalUsers =
    analytics?.userCounts?.reduce((acc, item) => acc + item.count, 0) ?? 0;

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="ADMIN GOVERNANCE"
        title="Platform Oversight,"
        mutedTitle="verification & analytics"
        subtitle="Review medical credentials, manage specialist verification badges, and monitor system-wide activity."
      >
        <div className="mx-auto grid max-w-2xl grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/25 bg-white/15 p-4 text-left backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[11px] text-white/80">
              <DollarSign className="h-3.5 w-3.5" />
              Revenue
            </div>
            <p className="mt-1 text-2xl font-semibold text-white">
              ${analytics?.totalPlatformRevenue ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-white/25 bg-white/15 p-4 text-left backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[11px] text-white/80">
              <Users className="h-3.5 w-3.5" />
              Total Users
            </div>
            <p className="mt-1 text-2xl font-semibold text-white">{totalUsers}</p>
          </div>
          <div className="rounded-2xl border border-white/25 bg-white/15 p-4 text-left backdrop-blur-md">
            <div className="flex items-center gap-1.5 text-[11px] text-white/80">
              <Activity className="h-3.5 w-3.5" />
              Active Visits
            </div>
            <p className="mt-1 text-2xl font-semibold text-white">
              {analytics?.activeAppointments ?? 0}
            </p>
          </div>
        </div>
      </PageBanner>

      <section className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="mc-bento-shell">
          <div className="mc-bento-card p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-[#EFEFEB] pb-4 dark:border-slate-800">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#939390]">
                  CREDENTIAL QUEUE
                </span>
                <h2 className="mt-1 text-xl font-medium text-[#0D0D0D] dark:text-white">
                  Doctor &amp; Clinic Verification ({operators.length})
                </h2>
              </div>
              <span className="mc-mini-pill">Admin Only</span>
            </div>

            <div className="mt-6 space-y-3">
              {operators.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#E6E6E3] p-10 text-center text-sm text-[#61625E]">
                  No specialist or clinic operators registered yet.
                </div>
              ) : (
                operators.map((op) => (
                  <div
                    key={op._id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E6E6E3] bg-[#F7F7F5]/60 p-5 sm:flex-row sm:items-center dark:border-slate-700 dark:bg-slate-800/40"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-medium text-[#0D0D0D] dark:text-white">
                          {op.name}
                        </h3>
                        <span className="mc-mini-pill capitalize">
                          {op.verificationStatus}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#61625E]">
                        {op.email} · {op.department || "General"} ·{" "}
                        {op.location || "Location not set"}
                      </p>
                      {op.licenseNumber && (
                        <p className="mt-1 font-mono text-[11px] text-[#939390]">
                          LICENSE: {op.licenseNumber}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleVerifyOperator(op._id, "approved")}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0f48b8]"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerifyOperator(op._id, "suspended")}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-white px-4 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Suspend
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
