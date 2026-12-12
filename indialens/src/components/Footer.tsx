"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, Mail, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { useEnquiry } from "./EnquiryContext";
import { CookieSettingsButton } from "./CookieSettingsButton";

interface CatalogHealthStats {
  total_programs?: number;
  total_colleges?: number;
  _source?: string;
}

export function Footer() {
  const { openEnquiry } = useEnquiry();
  const [stats, setStats] = useState<CatalogHealthStats | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subState, setSubState] = useState<"idle" | "sending" | "done" | "error">("idle");

  useEffect(() => {
    let active = true;
    fetch("/api/colleges/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && typeof data.total_programs === "number") {
          setStats(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function handleQuickSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubState("sending");
    try {
      const resp = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newsletterEmail.trim(),
          interest: "student",
          referral_source: "footer_updates",
          payload: { request_type: "education_guides_updates" },
        }),
      });
      setSubState(resp.ok ? "done" : "error");
      if (resp.ok) setNewsletterEmail("");
    } catch {
      setSubState("error");
    }
  }

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand & Conversion Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
                <GraduationCap size={19} aria-hidden="true" />
              </span>
              <div>
                <span className="block text-base font-bold t-text">{BRAND.name}</span>
                <span className="block text-[11px] t-muted">Education Marketplace</span>
              </div>
            </Link>

            <p className="text-xs leading-relaxed t-muted max-w-sm">
              Discover the right course. Compare your options. Build your future. Explore courses,
              verified institutional information, career pathways, and transparent analytical
              decision tools in one place.
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  openEnquiry({
                    intent: "advisor_callback",
                    source: "footer_cta",
                  })
                }
                className="btn-primary text-xs px-4 py-2"
              >
                Talk to an Advisor
              </button>
              <Link href="/marketplace" className="btn-secondary text-xs px-4 py-2">
                Explore Courses
              </Link>
            </div>

            {/* Secondary Course & Admission Alert Signup */}
            <form onSubmit={handleQuickSubscribe} className="pt-2 max-w-sm">
              <label htmlFor="footer-updates-email" className="block text-[11px] font-semibold t-text mb-1.5">
                Get verified admission deadlines & course updates
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-updates-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="form-input !py-2 text-xs flex-1"
                />
                <button
                  type="submit"
                  disabled={subState === "sending"}
                  className="btn-secondary text-xs px-3 py-2 shrink-0"
                >
                  {subState === "sending" ? "Saving..." : "Notify me"}
                </button>
              </div>
              {subState === "done" && (
                <p className="mt-1.5 text-[11px] text-[var(--green)]">
                  Subscribed. Check your inbox when new cohorts and guides go live.
                </p>
              )}
              {subState === "error" && (
                <p className="mt-1.5 text-[11px] t-muted">
                  Could not subscribe right now — use the{" "}
                  <Link href="/contact" className="underline">
                    contact form
                  </Link>{" "}
                  if you need immediate assistance.
                </p>
              )}
            </form>
          </div>

          {/* Sitemap Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider t-text mb-3">
                Explore
              </h3>
              <ul className="space-y-2 text-xs t-muted">
                <li>
                  <Link href="/marketplace" className="hover:t-text transition-colors">
                    All Courses
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?level=UG" className="hover:t-text transition-colors">
                    Undergraduate Programmes
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?level=PG" className="hover:t-text transition-colors">
                    Postgraduate Programmes
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?mode=online" className="hover:t-text transition-colors">
                    Online Degrees
                  </Link>
                </li>
                <li>
                  <Link href="/marketplace?category=certification" className="hover:t-text transition-colors">
                    Certifications
                  </Link>
                </li>
                <li>
                  <Link href="/universities" className="hover:t-text transition-colors">
                    Universities Directory
                  </Link>
                </li>
                <li>
                  <Link href="/explore" className="hover:t-text transition-colors">
                    Programme Index
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider t-text mb-3">
                Planning Tools
              </h3>
              <ul className="space-y-2 text-xs t-muted">
                <li>
                  <Link href="/onboard" className="hover:t-text transition-colors">
                    Career Finder
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="hover:t-text transition-colors">
                    Course Comparison
                  </Link>
                </li>
                <li>
                  <Link href="/analyze" className="hover:t-text transition-colors">
                    ROI Calculator
                  </Link>
                </li>
                <li>
                  <Link href="/compare#loan-calculator" className="hover:t-text transition-colors">
                    Education Loan Calculator
                  </Link>
                </li>
                <li>
                  <Link href="/psychometric" className="hover:t-text transition-colors">
                    Career Assessment
                  </Link>
                </li>
                <li>
                  <Link href="/job-security" className="hover:t-text transition-colors">
                    AI Career Resilience
                  </Link>
                </li>
                <li>
                  <Link href="/admissions" className="hover:t-text transition-colors">
                    University Verification
                  </Link>
                </li>
                <li>
                  <Link href="/global" className="hover:t-text transition-colors">
                    Study Abroad ROI
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider t-text mb-3">
                Careers & Guides
              </h3>
              <ul className="space-y-2 text-xs t-muted">
                <li>
                  <Link href="/careers" className="hover:t-text transition-colors">
                    Explore Careers
                  </Link>
                </li>
                <li>
                  <Link href="/career-trajectory" className="hover:t-text transition-colors">
                    Industry Pathways
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio-builder" className="hover:t-text transition-colors">
                    Portfolio Studio
                  </Link>
                </li>
                <li>
                  <Link href="/advisor" className="hover:t-text transition-colors">
                    AI Education Mentor
                  </Link>
                </li>
                <li>
                  <Link href="/resources" className="hover:t-text transition-colors">
                    Education & Admission Guides
                  </Link>
                </li>
                <li>
                  <Link href="/resources#scholarships" className="hover:t-text transition-colors">
                    Scholarships & Financing
                  </Link>
                </li>
                <li>
                  <Link href="/resources#faqs" className="hover:t-text transition-colors">
                    FAQs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider t-text mb-3">
                Platform & Legal
              </h3>
              <ul className="space-y-2 text-xs t-muted">
                <li>
                  <Link href="/workspace" className="hover:t-text transition-colors">
                    Student Workspace
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:t-text transition-colors">
                    About {BRAND.name}
                  </Link>
                </li>
                <li>
                  <Link href="/methodology" className="hover:t-text transition-colors">
                    Methodology & Data Sources
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:t-text transition-colors">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:t-text transition-colors">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:t-text transition-colors">
                    Privacy Policy (DPDP)
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:t-text transition-colors">
                    Terms of Use
                  </Link>
                </li>
                <li>
                  <Link href="/cookies" className="hover:t-text transition-colors">
                    Cookie Policy
                  </Link>
                </li>
                <li>
                  <CookieSettingsButton />
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Verified Source Strip */}
        <div className="mt-10 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-[11px] t-muted sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© {new Date().getFullYear()} {BRAND.legalEntity}.</span>
            <span>Operated under {BRAND.governingLaw}.</span>
            {stats && typeof stats.total_programs === "number" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-chip)] px-2 py-0.5 text-[10px] font-medium t-text">
                <ShieldCheck size={11} className="text-[var(--green)]" />
                {stats.total_colleges} institutions · {stats.total_programs} indexed programmes
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${BRAND.supportEmail}`}
              className="inline-flex items-center gap-1 hover:t-text"
            >
              <Mail size={12} />
              {BRAND.supportEmail}
            </a>
            <Link href="/privacy" className="hover:t-text">
              DPDP Notice
            </Link>
            <Link href="/terms" className="hover:t-text">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
