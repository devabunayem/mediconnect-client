"use client";

import { motion } from "framer-motion";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { PageBanner } from "@/components/PageBanner";
import { CustomSelect } from "@/components/ui/custom-select";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

type AdminTab = "overview" | "verification" | "users" | "transactions";

interface AdminAnalytics {
  totalPlatformRevenue: number;
  activeAppointments: number;
  userCounts: Array<{ _id: string; count: number }>;
  topSpecialties: Array<{ department: string; appointments: number }>;
}

interface TransactionRecord {
  _id: string;
  amount: number;
  currency: string;
  provider: string;
  status: string;
  transactionId: string;
  paidAt?: string;
  createdAt?: string;
  patientId?: { name?: string; email?: string };
  doctorId?: { name?: string; department?: string };
}

const ROLE_COLORS: Record<string, string> = {
  patient: "#1256D8",
  operator: "#10B981",
  admin: "#0D0D0D",
};

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [operators, setOperators] = useState<AuthUser[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [fetching, setFetching] = useState(true);

  const loadAdminData = useCallback(async () => {
    try {
      const [analyticsRes, operatorsRes, usersRes, txRes] = await Promise.all([
        apiFetch<AdminAnalytics & { success: boolean }>("/analytics/admin"),
        apiFetch<{ success: boolean; operators: AuthUser[] }>("/admin/operators"),
        apiFetch<{ success: boolean; users: AuthUser[] }>("/admin/users"),
        apiFetch<{ success: boolean; transactions: TransactionRecord[] }>(
          "/admin/transactions"
        ),
      ]);
      setAnalytics(analyticsRes);
      setOperators(operatorsRes.operators || []);
      setUsers(usersRes.users || []);
      setTransactions(txRes.transactions || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load admin data");
    } finally {
      setFetching(false);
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
      toast.success(`Operator status: ${verificationStatus}`);
      loadAdminData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleRoleChange = async (id: string, role: "patient" | "operator" | "admin") => {
    try {
      await apiFetch(`/admin/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      toast.success(`Role updated to ${role}`);
      loadAdminData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Role update failed");
    }
  };

  if (loading || !user) {
    return (
      <main className="flex flex-1 flex-col bg-[#FFFFFF]">
        <PageBanner eyebrow="ADMIN CONSOLE" title="Loading workspace..." />
      </main>
    );
  }

  const totalUsers = (analytics?.userCounts || []).reduce((s, x) => s + x.count, 0);
  const rolePieData = (analytics?.userCounts || []).map((u) => ({
    name: u._id,
    value: u.count,
    color: ROLE_COLORS[u._id] || "#64748B",
  }));

  return (
    <main className="flex flex-1 flex-col bg-[#FFFFFF] dark:bg-[#0B0D12]">
      <PageBanner
        eyebrow="ADMIN CONTROL TOWER"
        title="Platform Overview"
        subtitle="Verification, users, revenue charts, and transactions."
      >
        <div className="flex max-w-full flex-nowrap items-center justify-center gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: "overview", label: "Overview" },
              { id: "verification", label: `Verification (${operators.length})` },
              { id: "users", label: `Users (${users.length})` },
              { id: "transactions", label: `Transactions (${transactions.length})` },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative z-10 shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors sm:px-5 ${
                  active
                    ? "text-[#0D0D0D]"
                    : "border border-white/25 bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-tab-pill"
                    transition={{ type: "spring", stiffness: 440, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-white shadow-[0_6px_18px_rgba(13,13,13,0.14)]"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </div>
      </PageBanner>

      <section className="mx-auto w-full max-w-[1160px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {fetching ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="mc-skeleton h-28 rounded-[22px]" />
            ))}
          </div>
        ) : tab === "overview" ? (
          <div key="overview" className="mc-dash-panel space-y-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { label: "Total Revenue", value: `$${analytics?.totalPlatformRevenue ?? 0}`, accent: "text-[#1256D8]" },
                { label: "Active Bookings", value: analytics?.activeAppointments ?? 0, accent: "text-emerald-600" },
                { label: "Total Users", value: totalUsers, accent: "text-[#0D0D0D] dark:text-white" },
                { label: "Specialists", value: operators.length, accent: "text-[#0D0D0D] dark:text-white" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="mc-bento-card p-5 transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(13,13,13,0.06)]"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                    {kpi.label}
                  </p>
                  <p className={`mt-2 text-3xl font-medium tracking-[-0.04em] ${kpi.accent}`}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="mc-bento-card p-6 lg:col-span-7">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                  TOP SPECIALTIES BY BOOKING
                </p>
                {(analytics?.topSpecialties || []).length === 0 ? (
                  <p className="py-16 text-center text-xs text-[#8D8E88]">
                    No booking distribution data yet
                  </p>
                ) : (
                  <div className="mt-4 h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.topSpecialties || []}>
                        <XAxis dataKey="department" tick={{ fontSize: 11, fill: "#7A7B76" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#7A7B76" }} axisLine={false} tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="appointments" fill="#1256D8" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="mc-bento-card p-6 lg:col-span-5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#939390]">
                  USERS BY ROLE
                </p>
                {rolePieData.length === 0 ? (
                  <p className="py-16 text-center text-xs text-[#8D8E88]">No users</p>
                ) : (
                  <>
                    <div className="mt-4 h-[200px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={rolePieData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={50}
                            outerRadius={78}
                            paddingAngle={4}
                          >
                            {rolePieData.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-2 flex justify-center gap-4 text-[11px] capitalize text-[#61625E]">
                      {rolePieData.map((r) => (
                        <span key={r.name} className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: r.color }}
                          />
                          {r.name} ({r.value})
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : tab === "verification" ? (
          <div key="verification" className="mc-dash-panel space-y-3">
            {operators.map((op) => (
              <div
                key={op._id}
                className="mc-bento-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-[#0D0D0D] dark:text-white">
                      {op.name}
                    </h3>
                    <span className="mc-mini-pill">{op.department || "General"}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold capitalize ${
                        op.verificationStatus === "approved"
                          ? "bg-emerald-100 text-emerald-800"
                          : op.verificationStatus === "suspended"
                            ? "bg-rose-100 text-rose-700"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {op.verificationStatus}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#61625E]">
                    {op.clinicAffiliation || "Clinic"} · License:{" "}
                    {op.licenseNumber || "—"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {op.verificationStatus !== "approved" && (
                    <button
                      type="button"
                      onClick={() => handleVerifyOperator(op._id, "approved")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1256D8] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#0D46B8]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  )}
                  {op.verificationStatus !== "suspended" && (
                    <button
                      type="button"
                      onClick={() => handleVerifyOperator(op._id, "suspended")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Suspend
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : tab === "users" ? (
          <div key="users" className="mc-dash-panel space-y-2.5">
            {/* Mobile / Tablet Card View (no horizontal scroll, no clipped role dropdown) */}
            <div className="grid gap-2.5 md:hidden">
              {users.map((u) => (
                <div
                  key={u._id}
                  className="mc-bento-card flex items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0D0D0D] dark:text-white">
                      {u.name}
                    </p>
                    <p className="truncate text-xs text-[#61625E]">{u.email}</p>
                  </div>
                  <CustomSelect
                    value={u.role}
                    onChange={(v) =>
                      handleRoleChange(
                        u._id,
                        v as "patient" | "operator" | "admin"
                      )
                    }
                    ariaLabel={`Change role for ${u.name}`}
                    size="sm"
                    align="right"
                    className="w-28 shrink-0"
                    options={[
                      { value: "patient", label: "Patient" },
                      { value: "operator", label: "Operator" },
                      { value: "admin", label: "Admin" },
                    ]}
                    triggerClassName="rounded-full bg-[#FAF9F7] px-3 py-1.5 font-medium"
                  />
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="mc-bento-card hidden p-2 md:block">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EFEFEB] font-sans text-[11px] font-semibold text-[#8A8B85]">
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F1]">
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td className="px-4 py-3 font-medium text-[#0D0D0D] dark:text-white">
                        {u.name}
                      </td>
                      <td className="px-4 py-3 text-[#61625E]">{u.email}</td>
                      <td className="px-4 py-3">
                        <CustomSelect
                          value={u.role}
                          onChange={(v) =>
                            handleRoleChange(
                              u._id,
                              v as "patient" | "operator" | "admin"
                            )
                          }
                          ariaLabel={`Change role for ${u.name}`}
                          size="sm"
                          align="right"
                          className="w-32"
                          options={[
                            { value: "patient", label: "Patient" },
                            { value: "operator", label: "Operator" },
                            { value: "admin", label: "Admin" },
                          ]}
                          triggerClassName="rounded-full bg-[#FAF9F7] px-3 py-1 font-medium"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div key="transactions" className="mc-dash-panel">
            {transactions.length === 0 ? (
              <div className="mc-bento-card p-10 text-center text-xs text-[#8D8E88]">
                No Stripe transactions recorded yet.
              </div>
            ) : (
              <>
                {/* Mobile / Tablet Card View */}
                <div className="grid gap-2.5 md:hidden">
                  {transactions.map((tx) => (
                    <div key={tx._id} className="mc-bento-card space-y-2 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0D0D0D] dark:text-white">
                            {tx.patientId?.name || "Patient"}
                          </p>
                          <p className="truncate text-xs text-[#61625E]">
                            {tx.doctorId?.name || "Specialist"}
                          </p>
                        </div>
                        <span className="shrink-0 text-sm font-semibold text-[#0D0D0D] dark:text-white">
                          ${tx.amount}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t border-[#EFEFEB] pt-2">
                        <span className="truncate font-mono text-[10.5px] text-[#8A8B85]">
                          {tx.transactionId}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                            tx.status === "Paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : tx.status === "Failed"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Table View */}
                <div className="mc-bento-card hidden overflow-x-auto p-2 md:block">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#EFEFEB] font-sans text-[11px] font-semibold text-[#8A8B85]">
                        <th className="px-4 py-3">Transaction ID</th>
                        <th className="px-4 py-3">Patient</th>
                        <th className="px-4 py-3">Specialist</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4F4F1]">
                      {transactions.map((tx) => (
                        <tr key={tx._id}>
                          <td className="max-w-[200px] truncate px-4 py-3 font-mono text-[11px] text-[#61625E]">
                            {tx.transactionId}
                          </td>
                          <td className="px-4 py-3 font-medium text-[#0D0D0D] dark:text-white">
                            {tx.patientId?.name || "Patient"}
                          </td>
                          <td className="px-4 py-3 text-[#61625E]">
                            {tx.doctorId?.name || "Specialist"}
                          </td>
                          <td className="px-4 py-3 font-semibold text-[#0D0D0D] dark:text-white">
                            ${tx.amount}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                                tx.status === "Paid"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : tx.status === "Failed"
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {tx.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
