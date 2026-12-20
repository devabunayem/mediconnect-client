"use client";

import { Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CobaltField } from "@/components/CobaltField";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { MediConnectWhiteLogo, SiteHeader } from "@/components/SiteHeader";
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
    <main className="relative isolate flex flex-1 flex-col bg-[#1256D8] pb-16 pt-28">
      <CobaltField className="mc-hero-field" />
      <SiteHeader />

      <div className="relative z-10 mx-auto w-full max-w-[520px] px-4">
        <div className="mb-7 text-center text-white">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md">
            <MediConnectWhiteLogo />
          </div>
          <h1 className="mt-4 text-3xl font-normal tracking-[-0.04em] sm:text-4xl">
            Join MediConnect,{" "}
            <span className="text-white/65">built for modern care</span>
          </h1>
          <p className="mt-2 text-sm text-white/80">
            Create a Patient or Verified Doctor / Clinic Operator account.
          </p>
        </div>

        <div className="rounded-[24px] bg-white p-7 text-[#0D0D0D] shadow-[0_30px_70px_-20px_rgba(8,44,111,0.55)] ring-1 ring-white/30 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F3F3F0] p-1">
              <button
                type="button"
                onClick={() => setRole("patient")}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  role === "patient"
                    ? "bg-white text-[#0D0D0D] shadow-xs"
                    : "text-[#61625E] hover:text-[#0D0D0D]"
                }`}
              >
                Patient
              </button>
              <button
                type="button"
                onClick={() => setRole("operator")}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  role === "operator"
                    ? "bg-white text-[#0D0D0D] shadow-xs"
                    : "text-[#61625E] hover:text-[#0D0D0D]"
                }`}
              >
                Doctor / Clinic
              </button>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                Full Name
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#939390]" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === "operator" ? "Dr. Ahmed Hasan" : "Your full name"}
                  className="w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#939390]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#939390]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                  className="w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                Profile Image URL (Optional)
              </label>
              <input
                type="url"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                placeholder="https://i.ibb.co/..."
                className="mt-1.5 w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] px-4 py-2.5 text-sm outline-none transition focus:border-[#1256D8] focus:bg-white"
              />
            </div>

            {role === "operator" && (
              <div className="space-y-3 rounded-2xl border border-[#E6E6E3] bg-[#F7F7F5] p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      Type
                    </label>
                    <select
                      value={operatorType}
                      onChange={(e) => setOperatorType(e.target.value as "doctor" | "clinic")}
                      className="mt-1 w-full rounded-xl border border-[#E6E6E3] bg-white px-3 py-2 text-sm outline-none focus:border-[#1256D8]"
                    >
                      <option value="doctor">Doctor</option>
                      <option value="clinic">Clinic</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      Department
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#E6E6E3] bg-white px-3 py-2 text-sm outline-none focus:border-[#1256D8]"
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
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      City
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Dhaka"
                      className="mt-1 w-full rounded-xl border border-[#E6E6E3] bg-white px-3 py-2 text-sm outline-none focus:border-[#1256D8]"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#61625E]">
                      Fee ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={consultationFee}
                      onChange={(e) => setConsultationFee(e.target.value)}
                      placeholder="50"
                      className="mt-1 w-full rounded-xl border border-[#E6E6E3] bg-white px-3 py-2 text-sm outline-none focus:border-[#1256D8]"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-full bg-[#0D0D0D] py-3 text-sm font-medium text-white transition hover:bg-[#1256D8] disabled:opacity-60"
            >
              {submitting ? "Creating account..." : "Create Account →"}
            </button>
          </form>

          <GoogleSignInButton text="signup_with" />

          <p className="mt-6 border-t border-[#EFEFEB] pt-5 text-center text-xs text-[#61625E]">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#1256D8] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
