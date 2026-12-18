"use client";

import { Activity, CheckCircle, DollarSign, ShieldAlert, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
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
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-white dark:bg-slate-900" />
      </main>
    );
  }

  const totalUsers =
    analytics?.userCounts?.reduce((acc, item) => acc + item.count, 0) ?? 0;

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
        Admin Governance Dashboard
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Verify specialist credentials, monitor platform metrics, and audit transactions.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <DollarSign className="h-4 w-4 text-[#303030] dark:text-[#FFFFFF]" />
            Total Platform Revenue
          </div>
          <p className="mt-2 text-2xl font-bold">
            ${analytics?.totalPlatformRevenue ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Users className="h-4 w-4 text-[#303030] dark:text-[#FFFFFF]" />
            Total Registered Users
          </div>
          <p className="mt-2 text-2xl font-bold">{totalUsers}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Activity className="h-4 w-4 text-[#303030] dark:text-[#FFFFFF]" />
            Active Appointments
          </div>
          <p className="mt-2 text-2xl font-bold">{analytics?.activeAppointments ?? 0}</p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-bold">
          Doctor &amp; Clinic Verification ({operators.length})
        </h2>

        <div className="mt-4 space-y-3">
          {operators.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
              No specialist or clinic operators registered yet.
            </div>
          ) : (
            operators.map((op) => (
              <div
                key={op._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 dark:text-white">{op.name}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {op.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {op.email} • {op.department || "General"} •{" "}
                    {op.location || "Location not set"}
                  </p>
                  {op.licenseNumber && (
                    <p className="mt-1 text-xs text-slate-500">
                      License: {op.licenseNumber}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleVerifyOperator(op._id, "approved")}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#303030] dark:bg-[#FFFFFF] dark:text-[#303030] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#303030]/90 dark:hover:bg-[#EBEBEB]"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVerifyOperator(op._id, "suspended")}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Suspend
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
