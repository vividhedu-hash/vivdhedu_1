import type { Metadata } from "next";
import "./globals.css";
import { PostHogProvider } from "@/components/PostHogProvider";
import { AuthProvider } from "@/lib/auth-context";
import { AuthModal } from "@/components/AuthModal";
import { APP_URL, BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: `${BRAND.name} — ${BRAND.descriptor}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Discover the right course, compare universities, explore career pathways and make confident education decisions with VividhEdu's intelligent marketplace.",
  keywords: [
    "online courses India",
    "online MBA India",
    "compare universities India",
    "education marketplace",
    "degree comparison",
    "career finder",
    "ROI calculator India",
    "education loan calculator",
    "AI career resilience",
    "university admissions guidance",
  ],
  applicationName: BRAND.name,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: APP_URL,
    siteName: BRAND.name,
    images: [{ url: "/api/og", width: 1200, height: 630, alt: `${BRAND.name} — ${BRAND.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "Explore universities, compare courses, discover career opportunities and find an education pathway that actually fits your ambitions.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

import { AppShell } from "@/components/AppShell";
import { CookieConsent } from "@/components/CookieConsent";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { PersonMemoryProvider } from "@/lib/person-memory-context";
import { AIModeSlideDrawer } from "@/components/AIModeSlideDrawer";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // `suppressHydrationWarning` is required and not a shortcut: the inline
    // script below writes `data-theme` on <html> before React hydrates, so the
    // server-rendered attribute and the client one differ by design. Without
    // this, React logs a mismatch on every page load.
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* Applies the stored theme before first paint. Blocking on purpose:
            deferring it is what causes the white flash this exists to prevent. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var s=localStorage.getItem('vividhedu-theme')||localStorage.getItem('il-theme');" +
              "if(s==='system'){var d=window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.setAttribute('data-theme',d?'dark':'light');return;}" +
              "if(s==='dark'||s==='light'){document.documentElement.setAttribute('data-theme',s);return;}" +
              "}catch(e){}document.documentElement.setAttribute('data-theme','light');})();",
          }}
        />
      </head>
      {/* Tokens, not literals. The old `bg-[#F8FAFC] text-zinc-950` here was a
          hardcoded light background sitting on <body> — it painted over the
          dark theme on every dark-mode page, which is why `background-color:
          var(--bg)` in globals.css could never actually be seen. */}
      <body className="t-bg t-text antialiased selection:bg-[var(--accent-dim)] selection:text-[var(--text-primary)]">
        <PostHogProvider>
          <AuthProvider>
            <PersonMemoryProvider>
              <AppShell>{children}</AppShell>
              <AuthModal />
              <CommandPalette />
              <AIModeSlideDrawer />
              <CookieConsent />
            </PersonMemoryProvider>
          </AuthProvider>
        </PostHogProvider>
      </body>
    </html>
  );
}
