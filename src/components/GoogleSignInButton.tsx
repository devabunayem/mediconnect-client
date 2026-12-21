"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL, TOKEN_STORAGE_KEY } from "@/lib/api";

let handledCallback = false;

function GoogleMark() {
  return (
    <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

const ERROR_MESSAGES: Record<string, string> = {
  not_configured: "Google Sign-In is not configured on the server yet.",
  cancelled: "Google Sign-In was cancelled.",
  account_suspended: "This account has been suspended.",
  token_exchange_failed: "Could not complete Google authentication.",
  missing_email: "Your Google account did not return an email address.",
  oauth_failed: "Google Sign-In failed. Please try again.",
};

export function GoogleSignInButton({
  text = "continue_with",
}: {
  text?: "signin_with" | "signup_with" | "continue_with";
}) {
  const { refreshUser } = useAuth();
  const router = useRouter();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    if (handledCallback || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("google_token");
    const role = params.get("google_role") || "patient";
    const err = params.get("google_error");

    if (!token && !err) return;
    handledCallback = true;

    window.history.replaceState({}, "", window.location.pathname);

    if (err) {
      toast.error(ERROR_MESSAGES[err] || "Google Sign-In failed.");
      return;
    }

    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      refreshUser().then(() => {
        toast.success("Signed in with Google");
        router.push(`/dashboard/${role}`);
      });
    }
  }, [refreshUser, router]);

  const handleClick = () => {
    setRedirecting(true);
    const origin = encodeURIComponent(window.location.origin);
    window.location.href = `${API_BASE_URL}/auth/google/start?origin=${origin}`;
  };

  const label =
    text === "signup_with"
      ? "Sign up with Google"
      : text === "signin_with"
        ? "Sign in with Google"
        : "Continue with Google";

  return (
    <div className="mt-5">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-[#EFEFEB]" />
        <span className="font-sans text-[11px] font-medium text-[#8A8B85]">
          or
        </span>
        <span className="h-px flex-1 bg-[#EFEFEB]" />
      </div>

      <button
        type="button"
        disabled={redirecting}
        onClick={handleClick}
        className="mt-4 flex h-[44px] w-full items-center justify-center gap-2.5 rounded-full border border-[#E6E6E3] bg-white px-4 text-sm font-medium text-[#1F1F1F] transition hover:border-[#1256D8]/50 hover:bg-[#FAF9F7] disabled:opacity-60"
      >
        {redirecting ? (
          <Loader2 className="h-4 w-4 animate-spin text-[#1256D8]" />
        ) : (
          <GoogleMark />
        )}
        <span>{redirecting ? "Opening Google..." : label}</span>
      </button>
    </div>
  );
}

export default GoogleSignInButton;
