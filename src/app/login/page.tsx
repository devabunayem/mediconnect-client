"use client";

import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CobaltField } from "@/components/CobaltField";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { MediConnectWhiteLogo, SiteHeader } from "@/components/SiteHeader";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both email and password");
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email, password);
      router.push(`/dashboard/${user.role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative isolate flex flex-1 flex-col bg-[#1256D8] pb-16 pt-28">
      <CobaltField className="mc-hero-field" />
      <SiteHeader />

      <div className="relative z-10 mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center px-4">
        <div className="mb-7 text-center text-white">
          <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md">
            <MediConnectWhiteLogo />
          </div>
          <h1 className="mt-4 text-3xl font-normal tracking-[-0.04em] sm:text-4xl">
            Welcome back,{" "}
            <span className="text-white/65">sign in to care</span>
          </h1>
          <p className="mt-2 text-sm text-white/80">
            Access your Patient, Doctor/Clinic, or Admin workspace.
          </p>
        </div>

        {/* Floating Hero Stage Card */}
        <div className="rounded-[24px] bg-white p-7 text-[#0D0D0D] shadow-[0_30px_70px_-20px_rgba(8,44,111,0.55)] ring-1 ring-white/30 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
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
                  className="w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] py-2.5 pl-10 pr-4 text-sm text-[#0D0D0D] outline-none transition focus:border-[#1256D8] focus:bg-white"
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
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[#E6E6E3] bg-[#F7F7F5] py-2.5 pl-10 pr-10 text-sm text-[#0D0D0D] outline-none transition focus:border-[#1256D8] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-[#939390] hover:text-[#0D0D0D]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-full bg-[#0D0D0D] py-3 text-sm font-medium text-white transition hover:bg-[#1256D8] disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <GoogleSignInButton text="signin_with" />

          <p className="mt-6 border-t border-[#EFEFEB] pt-5 text-center text-xs text-[#61625E]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#1256D8] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
