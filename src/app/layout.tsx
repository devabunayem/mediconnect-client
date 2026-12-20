import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { Suspense } from "react";
import { Toaster } from "sonner";
import { ConditionalFooter } from "@/components/ConditionalFooter";
import { FloatingAiChat } from "@/components/FloatingAiChat";
import { MotionProvider } from "@/components/MotionProvider";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MediConnect — Telehealth & Specialist Care Platform",
  description:
    "Next-gen telehealth and specialist care booking platform connecting patients, doctors, and clinics.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-[#FFFFFF] text-[#0D0D0D] dark:bg-[#0B0D12] dark:text-[#F5F6FA]">
        <ThemeProvider>
          <AuthProvider>
            <MotionProvider>
              <SmoothScrollProvider />
              <div className="flex flex-1 flex-col">{children}</div>
              <Suspense fallback={null}>
                <ConditionalFooter />
              </Suspense>
              <Suspense fallback={null}>
                <FloatingAiChat />
              </Suspense>
              <Toaster
                position="top-right"
                toastOptions={{
                  unstyled: true,
                  classNames: {
                    toast: "mc-glass-toast",
                    title: "mc-glass-toast-title",
                    description: "mc-glass-toast-desc",
                    icon: "mc-glass-toast-icon",
                    success: "mc-glass-toast-success",
                    error: "mc-glass-toast-error",
                    info: "mc-glass-toast-info",
                    warning: "mc-glass-toast-warning",
                  },
                }}
              />
            </MotionProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
