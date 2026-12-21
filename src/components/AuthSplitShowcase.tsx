"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CobaltField } from "@/components/CobaltField";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { MediConnectWhiteLogo } from "@/components/SiteHeader";
import { CustomSelect } from "@/components/ui/custom-select";
import { useAuth } from "@/context/AuthContext";

const BRAND_POINTS = [
  {
    icon: CalendarCheck,
    title: "Real-time specialist slots",
    text: "Pick verified online video or in-person clinic times with zero double-booking.",
  },
  {
    icon: ShieldCheck,
    title: "Encrypted Stripe checkout",
    text: "Transparent consultation fees with instant confirmation and downloadable PDF receipts.",
  },
  {
    icon: Sparkles,
    title: "AI health guidance",
    text: "Chat naturally in Bengali, Banglish, or English to match the right department.",
  },
];

const DEMO_ACCOUNTS = [
  {
    id: "patient",
    label: "Patient",
    email: "patient@mediconnect.com",
    password: "Patient@1234",
  },
  {
    id: "operator",
    label: "Doctor / Clinic",
    email: "doctor@mediconnect.com",
    password: "Doctor@1234",
  },
  {
    id: "admin",
    label: "Admin",
    email: "admin@mediconnect.com",
    password: "Admin@1234",
  },
] as const;

export function AuthSplitShowcase({
  initialMode = "login",
}: {
  initialMode?: "login" | "register";
}) {
  const { login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regImage, setRegImage] = useState("");
  const [showRegPw, setShowRegPw] = useState(false);
  const [role, setRole] = useState<"patient" | "operator">("patient");
  const [operatorType, setOperatorType] = useState<"doctor" | "clinic">("doctor");
  const [department, setDepartment] = useState("Cardiology");
  const [location, setLocation] = useState("");
  const [consultationFee, setConsultationFee] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === "register";

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", next === "login" ? "/login" : "/register");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast.error("Please enter both email and password");
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(loginEmail, loginPassword);
      router.push(`/dashboard/${user.role}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const validatePassword = (pw: string): string | null => {
    if (pw.length < 6) return "Password must be at least 6 characters";
    if (!/[A-Z]/.test(pw)) return "Password must contain at least one uppercase letter";
    if (!/[a-z]/.test(pw)) return "Password must contain at least one lowercase letter";
    return null;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const pwError = validatePassword(regPassword);
    if (pwError) {
      toast.error(pwError);
      return;
    }
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        name: regName,
        email: regEmail,
        password: regPassword,
        role,
        ...(regImage.trim() ? { profileImage: regImage.trim() } : {}),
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

  const renderFormContent = (scope: "desktop" | "mobile") => (
    <AnimatePresence mode="wait" initial={false}>
      {mode === "login" ? (
        <motion.div
          key="login-form"
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 18 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <h1 className="mc-auth-sheen font-sans text-[30px] font-semibold leading-tight tracking-[-0.035em] sm:text-[34px]">
            Welcome back
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5F605B]">
            Sign in to your Patient, Doctor/Clinic, or Admin workspace.
          </p>

          <div className="mt-4">
            <span className="text-[11px] font-medium text-[#7A7B75]">
              Quick demo access
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const selected = loginEmail === acc.email;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      setLoginEmail(acc.email);
                      setLoginPassword(acc.password);
                      toast.success(`${acc.label} demo credentials filled`);
                    }}
                    className={`min-h-[38px] rounded-xl border px-2 py-2 text-center text-[11.5px] font-medium transition ${
                      selected
                        ? "border-[#1256D8] bg-[#1256D8]/[0.06] text-[#1256D8]"
                        : "border-[#E6E6E3] bg-white text-[#2B2C28] hover:border-[#1256D8]/50 hover:text-[#1256D8]"
                    }`}
                  >
                    {acc.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-medium text-[#2B2C28]">
                Email address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#939390]" />
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#E6E6E3] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0D0D0D] outline-none transition focus:border-[#1256D8] focus:ring-4 focus:ring-[#1256D8]/[0.06]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#2B2C28]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#939390]" />
                <input
                  type={showLoginPw ? "text" : "password"}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full rounded-xl border border-[#E6E6E3] bg-white py-2.5 pl-10 pr-10 text-sm text-[#0D0D0D] outline-none transition focus:border-[#1256D8] focus:ring-4 focus:ring-[#1256D8]/[0.06]"
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPw((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-2.5 text-[#939390] hover:text-[#0D0D0D]"
                >
                  {showLoginPw ? (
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
              className="group mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1256D8] py-3 text-sm font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-60"
            >
              <span>{submitting ? "Signing in..." : "Sign in"}</span>
              {!submitting && (
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              )}
            </button>
          </form>

          <GoogleSignInButton text="signin_with" />

          <p className="mt-6 text-center text-xs text-[#5F605B]">
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => switchMode("register")}
              className="font-semibold text-[#1256D8] hover:underline"
            >
              Create an account
            </button>
          </p>
        </motion.div>
      ) : (
        <motion.div
          key="register-form"
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <h1 className="mc-auth-sheen font-sans text-[30px] font-semibold leading-tight tracking-[-0.035em] sm:text-[34px]">
            Create your account
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#5F605B]">
            Book verified specialists, pay securely, and manage care in minutes.
          </p>

          <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
            {/* Sliding Role Toggle (layoutId spring pill) */}
            <div className="relative grid grid-cols-2 gap-1 rounded-xl bg-[#ECECE7] p-1">
              {(
                [
                  { id: "patient", label: "Patient" },
                  { id: "operator", label: "Doctor / Clinic" },
                ] as const
              ).map((item) => {
                const active = role === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRole(item.id)}
                    className={`relative z-10 min-h-[38px] rounded-lg py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "text-[#0D0D0D]"
                        : "text-[#5F605B] hover:text-[#0D0D0D]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`auth-role-pill-${scope}`}
                        transition={{
                          type: "spring",
                          stiffness: 440,
                          damping: 32,
                        }}
                        className="absolute inset-0 -z-10 rounded-lg bg-white shadow-xs"
                      />
                    )}
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div>
              <label className="text-xs font-medium text-[#2B2C28]">
                Full name
              </label>
              <div className="relative mt-1">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#939390]" />
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder={role === "operator" ? "Dr. Ahmed Hasan" : "e.g. Nusrat Jahan"}
                  className="w-full rounded-xl border border-[#E6E6E3] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0D0D0D] outline-none transition focus:border-[#1256D8] focus:ring-4 focus:ring-[#1256D8]/[0.06]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#2B2C28]">
                Email address
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#939390]" />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[#E6E6E3] bg-white py-2.5 pl-10 pr-4 text-sm text-[#0D0D0D] outline-none transition focus:border-[#1256D8] focus:ring-4 focus:ring-[#1256D8]/[0.06]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#2B2C28]">
                Password
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#939390]" />
                <input
                  type={showRegPw ? "text" : "password"}
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Min 6 chars, uppercase & lowercase"
                  className="w-full rounded-xl border border-[#E6E6E3] bg-white py-2.5 pl-10 pr-10 text-sm text-[#0D0D0D] outline-none transition focus:border-[#1256D8] focus:ring-4 focus:ring-[#1256D8]/[0.06]"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPw((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-2.5 text-[#939390] hover:text-[#0D0D0D]"
                >
                  {showRegPw ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#2B2C28]">
                Profile Image URL{" "}
                <span className="font-normal text-[#8A8B85]">(optional)</span>
              </label>
              <input
                type="url"
                value={regImage}
                onChange={(e) => setRegImage(e.target.value)}
                placeholder="https://i.ibb.co/..."
                className="mt-1 w-full rounded-xl border border-[#E6E6E3] bg-white px-3.5 py-2.5 text-sm text-[#0D0D0D] outline-none transition focus:border-[#1256D8] focus:ring-4 focus:ring-[#1256D8]/[0.06]"
              />
            </div>

            {/* Smooth height expand/collapse for Doctor / Clinic fields */}
            <AnimatePresence initial={false}>
              {role === "operator" && (
                <motion.div
                  key="operator-fields"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-[#E6E6E3] bg-white p-3">
                    <div>
                      <label className="text-[11px] font-medium text-[#5F605B]">
                        Type
                      </label>
                      <div className="mt-1">
                        <CustomSelect
                          value={operatorType}
                          onChange={(v) => setOperatorType(v as "doctor" | "clinic")}
                          ariaLabel="Account type"
                          size="sm"
                          options={[
                            { value: "doctor", label: "Doctor" },
                            { value: "clinic", label: "Clinic" },
                          ]}
                          triggerClassName="bg-[#FAF9F7] py-2"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-[#5F605B]">
                        Department
                      </label>
                      <div className="mt-1">
                        <CustomSelect
                          value={department}
                          onChange={setDepartment}
                          ariaLabel="Medical department"
                          size="sm"
                          allowCustom
                          customButtonLabel="Add custom specialty"
                          customPlaceholder="e.g. Psychiatry, ENT..."
                          options={[
                            { value: "Cardiology", label: "Cardiology" },
                            { value: "Neurology", label: "Neurology" },
                            { value: "Pediatrics", label: "Pediatrics" },
                            { value: "Dermatology", label: "Dermatology" },
                            { value: "Orthopedics", label: "Orthopedics" },
                            { value: "General Medicine", label: "General Medicine" },
                          ]}
                          triggerClassName="bg-[#FAF9F7] py-2"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-[#5F605B]">
                        City
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Dhaka"
                        className="mt-1 w-full rounded-lg border border-[#E6E6E3] bg-[#FAF9F7] px-2.5 py-2 text-xs outline-none focus:border-[#1256D8]"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-medium text-[#5F605B]">
                        Fee ($)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={consultationFee}
                        onChange={(e) => setConsultationFee(e.target.value)}
                        placeholder="50"
                        className="mt-1 w-full rounded-lg border border-[#E6E6E3] bg-[#FAF9F7] px-2.5 py-2 text-xs outline-none focus:border-[#1256D8]"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={submitting}
              className="group mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1256D8] py-3 text-sm font-medium text-white transition hover:bg-[#0D46B8] disabled:opacity-60"
            >
              <span>{submitting ? "Creating account..." : "Create account"}</span>
              {!submitting && (
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              )}
            </button>
          </form>

          <GoogleSignInButton text="signup_with" />

          <p className="mt-5 text-center text-xs text-[#5F605B]">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="font-semibold text-[#1256D8] hover:underline"
            >
              Sign in
            </button>
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <main className="relative flex min-h-screen flex-1 flex-col bg-[#1256D8] lg:bg-[#FAF9F7]">
      {/* Desktop & Tablet 50/50 Animated Sliding Split Layout */}
      <div className="relative hidden min-h-screen w-full overflow-hidden lg:block">
        {/* Form Panel — Left on Login, Right on Register */}
        <motion.div
          animate={{ x: isRegister ? "100%" : "0%" }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 left-0 flex w-1/2 items-center justify-center overflow-y-auto bg-[#FAF9F7] px-8 py-10 xl:px-14"
        >
          <div className="w-full max-w-[468px]">
            <Link
              href="/"
              className="group mb-5 inline-flex items-center gap-1.5 rounded-full border border-[#E6E6E3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#5F605B] transition hover:border-[#1256D8] hover:text-[#1256D8]"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Back to MediConnect
            </Link>

            {/* Signature Double-Border Bento Form Card */}
            <div className="mc-bento-shell">
              <div className="mc-bento-card p-7 xl:p-8">
                {renderFormContent("desktop")}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Living Cobalt Brand Panel — Right on Login, Left on Register */}
        <motion.div
          animate={{ x: isRegister ? "0%" : "100%" }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 left-0 isolate flex w-1/2 flex-col justify-between overflow-hidden bg-[#1256D8] p-12 text-white xl:p-16"
        >
          <CobaltField className="pointer-events-none absolute inset-0 z-0 h-full w-full" />

          {/* Top Logo */}
          <Link
            href="/"
            className="relative z-10 inline-flex w-fit items-center gap-2.5"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 backdrop-blur-md">
              <MediConnectWhiteLogo />
            </span>
            <span className="text-lg font-semibold tracking-[-0.02em] text-white">
              MediConnect
            </span>
          </Link>

          {/* Center Pitch */}
          <div className="relative z-10 my-auto max-w-md py-8">
            <h2 className="font-sans text-4xl font-medium leading-[1.08] tracking-[-0.035em] text-white xl:text-[44px]">
              {isRegister
                ? "Verified specialist care starts here."
                : "Your health, connected in real time."}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-white/80">
              {isRegister
                ? "Join thousands of patients and accredited doctors using MediConnect for instant scheduling and telehealth."
                : "Sign in to manage upcoming consultations, AI health guidance, prescriptions, and Stripe receipts."}
            </p>

            <div className="mt-8 space-y-4">
              {BRAND_POINTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3.5">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/12 backdrop-blur-md">
                      <Icon className="h-4 w-4 text-white" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/75">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Trust Note */}
          <p className="relative z-10 flex items-center gap-2 text-xs text-white/75">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            Trusted by patients, doctors &amp; clinics across Bangladesh
          </p>
        </motion.div>
      </div>

      {/* Mobile & Compact Tablet Layout (unchanged classic Cobalt card) */}
      <div className="relative isolate flex flex-1 flex-col pb-12 pt-16 lg:hidden">
        <CobaltField className="pointer-events-none absolute inset-0 z-0 h-full w-full" />
        <div className="relative z-10 mx-auto flex w-full max-w-[460px] flex-1 flex-col justify-center px-4">
          <Link
            href="/"
            className="group mb-5 inline-flex w-fit items-center gap-1.5 self-center rounded-full border border-white/25 bg-white/12 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-white/20"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            Back to MediConnect
          </Link>
          <div className="mb-5 text-center text-white">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md">
              <MediConnectWhiteLogo />
            </div>
            <p className="mt-2.5 text-lg font-semibold tracking-[-0.02em] text-white">
              MediConnect
            </p>
          </div>

          <div className="mc-bento-shell">
            <div className="mc-bento-card p-6 text-[#0D0D0D]">
              {renderFormContent("mobile")}
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .mc-auth-sheen {
          background-image: linear-gradient(
            100deg,
            #0b2f7a 0%,
            #0b2f7a 18%,
            #1256d8 36%,
            #60a5fa 46%,
            #1256d8 56%,
            #0b2f7a 74%,
            #0b2f7a 100%
          );
          background-repeat: repeat-x;
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          animation: mc-auth-sweep 7.5s linear infinite;
        }
        @keyframes mc-auth-sweep {
          0% {
            background-position: 0% 50%;
          }
          100% {
            background-position: -200% 50%;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .mc-auth-sheen {
            background-position: 45% 50%;
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}

export default AuthSplitShowcase;
