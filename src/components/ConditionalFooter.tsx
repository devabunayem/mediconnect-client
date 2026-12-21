"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/Footer";

const AUTH_ROUTES = new Set(["/login", "/register"]);

export function ConditionalFooter() {
  const pathname = usePathname();
  if (AUTH_ROUTES.has(pathname) || pathname.startsWith("/dashboard")) return null;
  return <Footer />;
}

export default ConditionalFooter;
