"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  GraduationCap,
  Info,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";

const BACKGROUND_OPTIONS = [
  "Class 10 / Early Planning",
  "Class 12 / Undergraduate Applicant",
  "Graduate / Postgraduate Applicant",
  "Working Professional (Upskilling / MBA)",
  "Study Abroad Applicant",
  "Parent / Family Advisor",
] as const;

export interface EnquiryModalProps {
  open: boolean;
  onClose: () => void;
  initialCourse?: string;
  initialUniversity?: string;
  defaultTrack?: string;
  intent?: "course_enquiry" | "brochure_request" | "advisor_callback" | "admission_support";
  source?: string;
  heading?: string;
  subheading?: string;
}

export function EnquiryModal({
  open,
  onClose,
  initialCourse = "",
  initialUniversity = "",
  defaultTrack,
  intent = "course_enquiry",
  source = "marketplace_enquiry",
  heading,
  subheading,
}: EnquiryModalProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [courseInterest, setCourseInterest] = useState(initialCourse);
  const [preferredUniversity, setPreferredUniversity] = useState(initialUniversity);
  const [academicBackground, setAcademicBackground] = useState<string>(
    defaultTrack || BACKGROUND_OPTIONS[1],
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCourseInterest(initialCourse || "");
      setPreferredUniversity(initialUniversity || "");
      if (defaultTrack) setAcademicBackground(defaultTrack);
      setSubmitted(false);
      setError(null);
    }
  }, [open, initialCourse, initialUniversity, defaultTrack]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const resolvedHeading =
    heading ||
    (intent === "brochure_request"
      ? "Request Programme Details & Brochure"
      : intent === "admission_support"
        ? "Assisted Admission & Eligibility Check"
        : "Enquire About This Programme");

  const resolvedSubheading =
    subheading ||
    "Share your preferences below. An education advisor will follow up with verified fee structures, eligibility details, and admission timelines.";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) {
      setError("Please enter your name and email address.");
      return;
    }
    setSubmitting(true);
    setError(null);

    const interestRole = academicBackground.toLowerCase().includes("parent")
      ? "parent"
      : "student";

    try {
      const resp = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          full_name: fullName.trim(),
          interest: interestRole,
          referral_source: source,
          payload: {
            request_type: intent,
            phone: phone.trim() || null,
            course_interest: courseInterest.trim() || null,
            preferred_institution: preferredUniversity.trim() || null,
            academic_background: academicBackground,
          },
        }),
      });

      const body = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setError(
          body?.reason ||
            body?.detail ||
            "We could not submit your enquiry right now. Please try again in a moment.",
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Network error while sending your enquiry. Please check your connection and retry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-heading"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-2xl t-text">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-dim)] px-2.5 py-0.5 text-[11px] font-semibold t-accent">
              <Sparkles size={12} aria-hidden="true" />
              Assisted Guidance & Admissions Enquiry
            </div>
            <h2
              id="enquiry-modal-heading"
              className="mt-2 text-lg font-bold tracking-tight t-text"
            >
              {resolvedHeading}
            </h2>
            <p className="mt-1 text-xs leading-relaxed t-muted">{resolvedSubheading}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry dialog"
            className="rounded-lg p-1.5 t-muted hover:bg-[var(--bg-hover)] hover:t-text transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--green-dim)] text-[var(--green)]">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold t-text">Enquiry submitted</h3>
              <p className="mt-1.5 text-xs leading-relaxed t-muted max-w-md mx-auto">
                Thank you, <span className="font-semibold t-text">{fullName}</span>. Your enquiry
                {courseInterest ? ` for ${courseInterest}` : ""} has been logged for advisor
                follow-up at <span className="font-medium t-text">{email}</span>.
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3 text-left text-[11px] t-muted flex gap-2.5">
              <Info size={14} className="shrink-0 mt-0.5 t-accent" />
              <span>
                Submitting an enquiry does not charge any fee or bind enrolment. Our advisor team
                assists with verified brochures, fee breakdowns, and official application steps.
              </span>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <Link
                href="/compare"
                onClick={onClose}
                className="btn-secondary text-xs px-4 py-2"
              >
                Compare Options
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="btn-primary text-xs px-5 py-2"
              >
                Continue Exploring
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="enq-name" className="form-label flex items-center gap-1.5">
                  <User size={12} aria-hidden="true" />
                  Full Name *
                </label>
                <input
                  id="enq-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                  className="form-input"
                />
              </div>
              <div>
                <label htmlFor="enq-phone" className="form-label flex items-center gap-1.5">
                  <Phone size={12} aria-hidden="true" />
                  Phone Number
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="form-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="enq-email" className="form-label flex items-center gap-1.5">
                <Mail size={12} aria-hidden="true" />
                Email Address *
              </label>
              <input
                id="enq-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="form-input"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="enq-course" className="form-label">
                  Course or Degree of Interest
                </label>
                <input
                  id="enq-course"
                  type="text"
                  value={courseInterest}
                  onChange={(e) => setCourseInterest(e.target.value)}
                  placeholder="e.g., Online MBA, B.Tech CSE, Data Science"
                  className="form-input"
                />
              </div>
              <div>
                <label htmlFor="enq-inst" className="form-label">
                  Preferred University / Provider
                </label>
                <input
                  id="enq-inst"
                  type="text"
                  value={preferredUniversity}
                  onChange={(e) => setPreferredUniversity(e.target.value)}
                  placeholder="Optional — leave blank to get matches"
                  className="form-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="enq-bg" className="form-label flex items-center gap-1.5">
                <GraduationCap size={12} aria-hidden="true" />
                Academic Background
              </label>
              <select
                id="enq-bg"
                value={academicBackground}
                onChange={(e) => setAcademicBackground(e.target.value)}
                className="form-input"
              >
                {BACKGROUND_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <div role="alert" className="notice notice-warn text-xs">
                <Info size={14} className="notice-icon shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-[11px] leading-relaxed t-muted flex items-start gap-2">
              <ShieldCheck size={14} className="shrink-0 mt-0.5 text-[var(--green)]" />
              <span>
                Transparent assisted-enquiry process: we provide verified programme facts, fee
                comparisons, and admission steps. No hidden fees or automatic charges.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost text-xs px-4 py-2.5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary text-xs px-5 py-2.5 disabled:opacity-60"
              >
                {submitting ? "Sending enquiry…" : "Submit Enquiry"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
