"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              shape?: "rectangular" | "pill" | "circle" | "square";
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

const GIS_SCRIPT_ID = "google-identity-services";

// Module-level singleton so multiple mounted instances (desktop + mobile)
// never call google.accounts.id.initialize() more than once.
let initializedClientId: string | null = null;
let latestCredentialHandler: ((credential: string) => void) | null = null;

export function GoogleSignInButton({
  text = "continue_with",
}: {
  text?: "signin_with" | "signup_with" | "continue_with";
}) {
  const { googleLogin } = useAuth();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  // Always point the singleton GIS callback to the latest handler
  useEffect(() => {
    latestCredentialHandler = async (credential: string) => {
      setBusy(true);
      try {
        const user = await googleLogin(credential);
        toast.success(`Welcome, ${user.name}!`);
        router.push(`/dashboard/${user.role}`);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Google sign-in failed"
        );
      } finally {
        setBusy(false);
      }
    };
  }, [googleLogin, router]);

  useEffect(() => {
    if (!clientId || !containerRef.current) return;
    let cancelled = false;

    const renderBtn = () => {
      const el = containerRef.current;
      const gsi = window.google?.accounts?.id;
      if (cancelled || !el || !gsi) return;

      if (initializedClientId !== clientId) {
        gsi.initialize({
          client_id: clientId,
          auto_select: false,
          cancel_on_tap_outside: true,
          callback: (response) => {
            if (!response.credential) {
              toast.error("Google sign-in did not return a credential");
              return;
            }
            latestCredentialHandler?.(response.credential);
          },
        });
        initializedClientId = clientId;
      }

      const measured = el.parentElement?.offsetWidth || el.offsetWidth || 320;
      const width = Math.max(220, Math.min(360, Math.floor(measured)));
      el.innerHTML = "";
      gsi.renderButton(el, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text,
        width,
      });
    };

    const scheduleRender = () => {
      requestAnimationFrame(() => {
        if (!cancelled) renderBtn();
      });
    };

    if (window.google?.accounts?.id) {
      scheduleRender();
      return () => {
        cancelled = true;
      };
    }

    const onLoad = () => {
      setScriptFailed(false);
      scheduleRender();
    };
    const onError = () => {
      if (!cancelled) setScriptFailed(true);
    };

    let script = document.getElementById(
      GIS_SCRIPT_ID
    ) as HTMLScriptElement | null;

    if (!script) {
      script = document.createElement("script");
      script.id = GIS_SCRIPT_ID;
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);

    // Fallback check in case the script already finished loading before listener attached
    const timer = window.setInterval(() => {
      if (window.google?.accounts?.id) {
        window.clearInterval(timer);
        scheduleRender();
      }
    }, 250);
    const stopTimer = window.setTimeout(() => window.clearInterval(timer), 8000);

    return () => {
      cancelled = true;
      script?.removeEventListener("load", onLoad);
      script?.removeEventListener("error", onError);
      window.clearInterval(timer);
      window.clearTimeout(stopTimer);
    };
  }, [clientId, text]);

  if (!clientId) return null;

  return (
    <div className="mt-5">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-[#EFEFEB]" />
        <span className="font-sans text-[11px] font-medium text-[#8A8B85]">
          or
        </span>
        <span className="h-px flex-1 bg-[#EFEFEB]" />
      </div>

      <div
        className={`mt-4 flex min-h-[44px] w-full items-center justify-center ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        {scriptFailed ? (
          <p className="text-center text-xs text-[#7A7B75]">
            Google Sign-In could not load. Please disable ad blockers or sign in
            with email.
          </p>
        ) : (
          <div ref={containerRef} className="flex w-full justify-center" />
        )}
      </div>
    </div>
  );
}

export default GoogleSignInButton;
