"use client";

import {
  Building2,
  CheckCircle2,
  LayoutDashboard,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/DashboardShell";
import { CustomSelect } from "@/components/ui/custom-select";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { AuthUser } from "@/types/auth";

type AdminTab =
  | "overview"
  | "verification"
  | "doctors"
  | "clinics"
  | "patients"
  | "users"
  | "transactions";

interface AdminAnalytics {
  totalPlatformRevenue: number;
  activeAppointments: number;
  userCounts: Array<{ _id: string; count: number }>;
  topSpecialties: Array<{ department: string; appointments: number }>;
}

interface TransactionRecord {
  _id: string;
  transactionId: string;
  amount: number;
  status: string;
  createdAt: string;
  patientId?: { name?: string; email?: string };
  doctorId?: { name?: string; department?: string };
}

const VERIFY_DOT: Record<string, string> = {
  approved: "bg-emerald-600",
  pending: "bg-amber-500",
  rejected: "bg-rose-500",
  suspended: "bg-zinc-500",
};

export default function AdminDashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [verifyFilter, setVerifyFilter] = useState<string>("all");
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [operators, setOperators] = useState<AuthUser[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [fetching, setFetching] = useState(true);

  const loadAdminData = useCallback(async () => {
    try {
      const [analyticsRes, operatorsRes, usersRes, txRes] = await Promise.all([
        apiFetch<AdminAnalytics & { success: boolean }>("/analytics/admin"),
        apiFetch<{ success: boolean; operators: AuthUser[] }>(
          "/admin/operators"
        ),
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
      toast.error(
        err instanceof Error ? err.message : "Failed to load admin data"
      );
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

  const query = searchQuery.trim().toLowerCase();

  const doctors = useMemo(
    () =>
      operators
        .filter((op) => op.operatorType !== "clinic")
        .filter(
          (op) =>
            !query ||
            op.name.toLowerCase().includes(query) ||
            (op.department || "").toLowerCase().includes(query) ||
            (op.location || "").toLowerCase().includes(query)
        ),
    [operators, query]
  );

  const clinics = useMemo(
    () =>
      operators
        .filter((op) => op.operatorType === "clinic")
        .filter(
          (op) =>
            !query ||
            op.name.toLowerCase().includes(query) ||
            (op.clinicAffiliation || "").toLowerCase().includes(query) ||
            (op.location || "").toLowerCase().includes(query)
        ),
    [operators, query]
  );

  const patients = useMemo(
    () =>
      users
        .filter((u) => u.role === "patient")
        .filter(
          (u) =>
            !query ||
            u.name.toLowerCase().includes(query) ||
            u.email.toLowerCase().includes(query)
        ),
    [users, query]
  );

  const filteredOperators = useMemo(
    () =>
      operators.filter((op) => {
        const matchesStatus =
          verifyFilter === "all" || op.verificationStatus === verifyFilter;
        const matchesQuery =
          !query ||
          op.name.toLowerCase().includes(query) ||
          (op.department || "").toLowerCase().includes(query) ||
          (op.clinicAffiliation || "").toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      }),
    [operators, verifyFilter, query]
  );

  const filteredUsers = useMemo(
    () =>
      users.filter(
        (u) =>
          !query ||
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          u.role.toLowerCase().includes(query)
      ),
    [users, query]
  );

  const filteredTx = useMemo(
    () =>
      transactions.filter(
        (tx) =>
          !query ||
          tx.transactionId.toLowerCase().includes(query) ||
          (tx.patientId?.name || "").toLowerCase().includes(query) ||
          (tx.doctorId?.name || "").toLowerCase().includes(query) ||
          tx.status.toLowerCase().includes(query)
      ),
    [transactions, query]
  );

  const pendingCount = useMemo(
    () => operators.filter((o) => o.verificationStatus === "pending").length,
    [operators]
  );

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
      toast.success(`Operator status set to ${verificationStatus}`);
      loadAdminData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleRoleChange = async (
    id: string,
    role: "patient" | "operator" | "admin"
  ) => {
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

  const totalUsers = (analytics?.userCounts || []).reduce(
    (s, x) => s + x.count,
    0
  );

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard /> },
    {
      id: "verification",
      label: "Verification",
      icon: <ShieldCheck />,
      badge: pendingCount > 0 ? pendingCount : operators.length || undefined,
    },
    {
      id: "doctors",
      label: "Doctors",
      icon: <Stethoscope />,
      badge: operators.filter((o) => o.operatorType !== "clinic").length || undefined,
    },
    {
      id: "clinics",
      label: "Clinics",
      icon: <Building2 />,
      badge: operators.filter((o) => o.operatorType === "clinic").length || undefined,
    },
    {
      id: "patients",
      label: "Patients",
      icon: <Users />,
      badge: users.filter((u) => u.role === "patient").length || undefined,
    },
    {
      id: "users",
      label: "Users & roles",
      icon: <ShieldAlert />,
      badge: users.length || undefined,
    },
    {
      id: "transactions",
      label: "Transactions",
      icon: <Receipt />,
      badge: transactions.length || undefined,
    },
  ];

  const renderOperatorRows = (list: AuthUser[], emptyLabel: string) =>
    list.length === 0 ? (
      <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center text-[13px] text-[#7A7B75] dark:border-white/[0.08] dark:bg-[#141923]">
        {emptyLabel}
      </div>
    ) : (
      <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#141923]">
        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
          {list.map((op) => (
            <div
              key={op._id}
              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:px-5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                    {op.name}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-[12px] capitalize text-[#52534E] dark:text-slate-300">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        VERIFY_DOT[op.verificationStatus] || "bg-zinc-400"
                      }`}
                    />
                    {op.verificationStatus}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[12.5px] text-[#61625E] dark:text-slate-400">
                  {op.department || "General"} ·{" "}
                  {op.clinicAffiliation || op.location || "Bangladesh"} · $
                  {op.consultationFee ?? 0}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                {op.verificationStatus !== "approved" && (
                  <button
                    type="button"
                    onClick={() => handleVerifyOperator(op._id, "approved")}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1256D8] px-3 text-[12px] font-medium text-white hover:bg-[#0D46B8]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Approve
                  </button>
                )}
                {op.verificationStatus !== "suspended" && (
                  <button
                    type="button"
                    onClick={() => handleVerifyOperator(op._id, "suspended")}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-black/[0.1] bg-white px-3 text-[12px] font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Suspend
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );

  if (loading || !user) {
    return (
      <main className="flex min-h-screen flex-1 items-center justify-center bg-[#F7F7F5]">
        <div className="mc-skeleton h-10 w-44 rounded-lg" />
      </main>
    );
  }

  return (
    <DashboardShell
      roleLabel="Admin"
      title="Platform control"
      user={user}
      navItems={navItems}
      activeTab={tab}
      onTabChange={(id) => setTab(id as AdminTab)}
      onLogout={() => {
        logout();
        router.push("/");
      }}
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search"
    >
      {fetching ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="mc-skeleton h-24 rounded-xl" />
            ))}
          </div>
          <div className="mc-skeleton h-64 w-full rounded-xl" />
        </div>
      ) : tab === "overview" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                label: "Platform revenue",
                value: `$${analytics?.totalPlatformRevenue ?? 0}`,
              },
              {
                label: "Active bookings",
                value: analytics?.activeAppointments ?? 0,
              },
              {
                label: "Total users",
                value: totalUsers,
              },
              {
                label: "Pending review",
                value: pendingCount,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-black/[0.08] bg-white p-5 dark:border-white/[0.08] dark:bg-[#141923]"
              >
                <p className="text-[12px] font-normal text-[#61625E] dark:text-slate-400">
                  {stat.label}
                </p>
                <p className="mt-2 font-sans text-[28px] font-medium leading-none tracking-[-0.03em] tabular-nums text-[#0D0D0D] dark:text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-12">
            <div className="min-w-0 rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 lg:col-span-8 dark:border-white/[0.08] dark:bg-[#141923]">
              <h2 className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                Bookings by specialty
              </h2>
              {(analytics?.topSpecialties || []).length === 0 ? (
                <p className="py-16 text-center text-[13px] text-[#7A7B75]">
                  No booking distribution data yet
                </p>
              ) : (
                <div className="mt-4 overflow-x-auto pb-1">
                  <div className="h-[240px] min-w-[380px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={analytics?.topSpecialties || []}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="rgba(13,13,13,0.06)"
                        />
                        <XAxis
                          dataKey="department"
                          tick={{ fontSize: 11, fill: "#7A7B75" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 11, fill: "#7A7B75" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip />
                        <Bar
                          dataKey="appointments"
                          fill="#1256D8"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={44}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-black/[0.08] bg-white p-5 sm:p-6 lg:col-span-4 dark:border-white/[0.08] dark:bg-[#141923]">
              <h2 className="text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                Accounts by role
              </h2>
              <div className="mt-5 space-y-4">
                {(analytics?.userCounts || []).map((entry) => {
                  const pct = totalUsers
                    ? Math.round((entry.count / totalUsers) * 100)
                    : 0;
                  const barColor =
                    entry._id === "patient"
                      ? "bg-[#1256D8]"
                      : entry._id === "operator"
                        ? "bg-emerald-600"
                        : "bg-[#0D0D0D] dark:bg-white";
                  return (
                    <div key={entry._id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="capitalize text-[#52534E] dark:text-slate-300">
                          {entry._id}
                        </span>
                        <span className="font-mono text-[12px] tabular-nums text-[#0D0D0D] dark:text-white">
                          {entry.count}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F2F2EE] dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : tab === "verification" ? (
        <div className="space-y-4">
          <div className="flex flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {["all", "pending", "approved", "suspended"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setVerifyFilter(st)}
                className={`h-8 shrink-0 rounded-lg px-3 text-[13px] capitalize transition-colors ${
                  verifyFilter === st
                    ? "bg-[#0D0D0D] font-medium text-white dark:bg-white dark:text-[#0D0D0D]"
                    : "text-[#52534E] hover:bg-black/[0.04]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          {renderOperatorRows(filteredOperators, "No operators match")}
        </div>
      ) : tab === "doctors" ? (
        renderOperatorRows(doctors, "No doctors found")
      ) : tab === "clinics" ? (
        renderOperatorRows(clinics, "No clinics registered yet")
      ) : tab === "patients" ? (
        patients.length === 0 ? (
          <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center text-[13px] text-[#7A7B75] dark:border-white/[0.08] dark:bg-[#141923]">
            No patients found
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#141923]">
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {patients.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center justify-between gap-3 p-4 sm:px-5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                      {p.name}
                    </p>
                    <p className="truncate text-[12.5px] text-[#61625E] dark:text-slate-400">
                      {p.email}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] text-[#61625E]">
                    Patient
                  </span>
                </div>
              ))}
            </div>
          </div>
        )
      ) : tab === "users" ? (
        <div className="space-y-3">
          {/* Mobile Cards */}
          <div className="grid gap-2.5 md:hidden">
            {filteredUsers.map((u) => (
              <div
                key={u._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-black/[0.08] bg-white p-4 dark:border-white/[0.08] dark:bg-[#141923]"
              >
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                    {u.name}
                  </p>
                  <p className="truncate text-[12px] text-[#61625E]">{u.email}</p>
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
                  triggerClassName="rounded-lg bg-[#F7F7F5] px-2.5 py-1.5 font-medium"
                />
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden rounded-xl border border-black/[0.08] bg-white md:block dark:border-white/[0.08] dark:bg-[#141923]">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-black/[0.07] text-[12px] text-[#61625E] dark:border-white/[0.08]">
                <tr>
                  <th className="px-5 py-3 font-normal">Name</th>
                  <th className="px-5 py-3 font-normal">Email</th>
                  <th className="px-5 py-3 text-right font-normal">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {filteredUsers.map((u) => (
                  <tr key={u._id}>
                    <td className="px-5 py-3 font-medium text-[#0D0D0D] dark:text-white">
                      {u.name}
                    </td>
                    <td className="px-5 py-3 text-[#61625E]">{u.email}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end">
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
                          triggerClassName="rounded-lg bg-[#F7F7F5] px-3 py-1.5 font-medium"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : filteredTx.length === 0 ? (
        <div className="rounded-xl border border-black/[0.08] bg-white p-12 text-center text-[13px] text-[#7A7B75] dark:border-white/[0.08] dark:bg-[#141923]">
          No transactions recorded yet
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.08] dark:bg-[#141923]">
          <div className="divide-y divide-black/[0.06] md:hidden dark:divide-white/[0.06]">
            {filteredTx.map((tx) => (
              <div key={tx._id} className="space-y-1.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-[#0D0D0D] dark:text-white">
                      {tx.patientId?.name || "Patient"}
                    </p>
                    <p className="truncate text-[12px] text-[#61625E]">
                      {tx.doctorId?.name || "Specialist"}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] font-medium tabular-nums text-[#0D0D0D] dark:text-white">
                    ${tx.amount}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#7A7B75]">
                  <span className="truncate font-mono">{tx.transactionId}</span>
                  <span
                    className={
                      tx.status === "Paid"
                        ? "text-emerald-700"
                        : tx.status === "Failed"
                          ? "text-rose-600"
                          : "text-amber-700"
                    }
                  >
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <table className="hidden w-full text-left text-[13px] md:table">
            <thead className="border-b border-black/[0.07] text-[12px] text-[#61625E] dark:border-white/[0.08]">
              <tr>
                <th className="px-5 py-3 font-normal">Transaction</th>
                <th className="px-5 py-3 font-normal">Patient</th>
                <th className="px-5 py-3 font-normal">Specialist</th>
                <th className="px-5 py-3 font-normal">Amount</th>
                <th className="px-5 py-3 text-right font-normal">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {filteredTx.map((tx) => (
                <tr key={tx._id}>
                  <td className="max-w-[200px] truncate px-5 py-3 font-mono text-[11.5px] text-[#61625E]">
                    {tx.transactionId}
                  </td>
                  <td className="px-5 py-3 font-medium text-[#0D0D0D] dark:text-white">
                    {tx.patientId?.name || "Patient"}
                  </td>
                  <td className="px-5 py-3 text-[#61625E]">
                    {tx.doctorId?.name || "Specialist"}
                  </td>
                  <td className="px-5 py-3 font-mono font-medium tabular-nums text-[#0D0D0D] dark:text-white">
                    ${tx.amount}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <span
                      className={
                        tx.status === "Paid"
                          ? "text-emerald-700"
                          : tx.status === "Failed"
                            ? "text-rose-600"
                            : "text-amber-700"
                      }
                    >
                      {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardShell>
  );
}
