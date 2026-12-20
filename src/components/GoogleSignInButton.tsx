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

export function GoogleSignInButton({
  text = "continue_with",
}: {
  text?: "signin_with" | "signup_with" | "continue_with";
}) {
  const { googleLogin } = useAuth();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !containerRef.current) return;

    const initButton = () => {
      if (!window.google?.accounts?.id || !containerRef.current) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          if (!response.credential) {
            toast.error("Google sign-in did not return a credential");
            return;
          }
          setBusy(true);
          try {
            const user = await googleLogin(response.credential);
            router.push(`/dashboard/${user.role}`);
          } catch (err) {
            toast.error(
              err instanceof Error ? err.message : "Google sign-in failed"
            );
          } finally {
            setBusy(false);
          }
        },
      });

      containerRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        text,
        width: Math.min(360, containerRef.current.offsetWidth || 320),
      });
    };

    const existing = document.getElementById(GIS_SCRIPT_ID) as HTMLScriptElement | null;
    if (window.google?.accounts?.id) {
      initButton();
      return;
    }

    if (existing) {
      existing.addEventListener("load", initButton);
      return () => existing.removeEventListener("load", initButton);
    }

    const script = document.createElement("script");
    script.id = GIS_SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", initButton);
    document.head.appendChild(script);

    return () => {
      script.removeEventListener("load", initButton);
    };
  }, [googleLogin, router, text]);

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
        <div ref={containerRef} className="flex w-full justify-center" />
      </div>
    </div>
  );
}

export default GoogleSignInButton;
