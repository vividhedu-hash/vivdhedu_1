"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { EnquiryProvider } from "./EnquiryContext";
import { ShortlistProvider } from "./ShortlistContext";

/**
 * Shared application shell wrapping all routes.
 * Renders persistent header/footer across all public and student-facing views
 * (leaving only the focused /onboard step-by-step assessment chrome distraction-free).
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAssessmentFlow = pathname.startsWith("/onboard");

  return (
    <ShortlistProvider>
      <EnquiryProvider>
        {isAssessmentFlow ? (
          <div className="t-bg t-text min-h-screen">{children}</div>
        ) : (
          <div className="t-bg t-text min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        )}
      </EnquiryProvider>
    </ShortlistProvider>
  );
}
