"use client";

import { Lock, Mail, Stethoscope, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"patient" | "operator">("patient");
  const [operatorType, setOperatorType] = useState<"doctor" | "clinic">("doctor");
  const [profileImage, setProfileImage] = useState("");
  const [department, setDepartment] = useState("Cardiology");
  const [location, setLocation] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const validatePassword = (pw: string): string | null => {
    if (pw.length < 6) return "Password must be at least 6 characters";
    if (!/[A-Z]/.test(pw)) return "Password must contain at least one uppercase letter";
    if (!/[a-z]/.test(pw)) return "Password must contain at least one lowercase letter";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwError = validatePassword(password);
    if (pwError) {
      toast.error(pwError);
      return;
    }

    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        name,
        email,
        password,
        role,
        profileImage: profileImage || undefined,
      };
      if (role === "operator") {
        payload.operatorType = operatorType;
        payload.department = department;
        payload.location = location || undefined;
        if (consultationFee) payload.consultationFee = Number(consultationFee);
      }

      const user = await register(payload);
      router.push(`/dashboard/${user.role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#303030] dark:bg-[#FFFFFF] dark:text-[#303030] text-white">
            <Stethoscope className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
            Create your MediConnect account
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Join as a Patient or a Verified Medical Specialist / Clinic
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole("patient")}
              className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                role === "patient"
                  ? "border-[#303030] dark:border-[#9EA8B1] bg-[#EBEBEB] text-[#303030] dark:text-[#FFFFFF] dark:bg-[#262626] dark:text-[#9EA8B1]"
                  : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400"
              }`}
            >
              Patient
            </button>
            <button
              type="button"
              onClick={() => setRole("operator")}
              className={`rounded-xl border py-2.5 text-sm font-semibold transition ${
                role === "operator"
                  ? "border-[#303030] dark:border-[#9EA8B1] bg-[#EBEBEB] text-[#303030] dark:text-[#FFFFFF] dark:bg-[#262626] dark:text-[#9EA8B1]"
                  : "border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400"
              }`}
            >
              Doctor / Clinic
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Full Name
            </label>
            <div className="relative mt-1">
              <User className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={role === "operator" ? "Dr. Ayesha Rahman" : "Your full name"}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#9EA8B1] focus:ring-2 focus:ring-[#9EA8B1]/30 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email Address
            </label>
            <div className="relative mt-1">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#9EA8B1] focus:ring-2 focus:ring-[#9EA8B1]/30 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Password
            </label>
            <div className="relative mt-1">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#9EA8B1] focus:ring-2 focus:ring-[#9EA8B1]/30 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Profile Image URL (Optional)
            </label>
            <input
              type="url"
              value={profileImage}
              onChange={(e) => setProfileImage(e.target.value)}
              placeholder="https://i.ibb.co/..."
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#9EA8B1] focus:ring-2 focus:ring-[#9EA8B1]/30 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>

          {role === "operator" && (
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Operator Type
                  </label>
                  <select
                    value={operatorType}
                    onChange={(e) => setOperatorType(e.target.value as "doctor" | "clinic")}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="doctor">Doctor</option>
                    <option value="clinic">Clinic</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="Dermatology">Dermatology</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="General Medicine">General Medicine</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    City / Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Dhaka"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Consultation Fee ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={consultationFee}
                    onChange={(e) => setConsultationFee(e.target.value)}
                    placeholder="50"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#303030] dark:bg-[#FFFFFF] dark:text-[#303030] py-2.5 text-sm font-semibold text-white transition hover:bg-[#303030]/90 dark:hover:bg-[#EBEBEB] disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#303030] dark:text-[#FFFFFF] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
