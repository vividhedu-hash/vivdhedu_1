"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, CheckCircle2, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { BRAND, mailtoLink } from "@/lib/brand";

const INTEREST_TRACKS = [
  "Online Degree (MBA, MCA, BBA, BCA, M.Sc)",
  "Gen AI, Cloud & Tech Upskilling Course",
  "Portfolio Building & Study Abroad",
  "1:1 Career & Admissions Mentorship",
] as const;

export function ConsultationModal({
  open,
  onClose,
  defaultTrack,
}: {
  open: boolean;
  onClose: () => void;
  defaultTrack?: string;
}) {
  const [track, setTrack] = useState<string>(defaultTrack || INTEREST_TRACKS[0]);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [goal, setGoal] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (defaultTrack) setTrack(defaultTrack);
  }, [defaultTrack]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!fullName.trim() || !email.includes("@")) {
      setErrorMsg("Please enter your name and a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          full_name: fullName.trim(),
          source: "guidance_modal",
          topic: "counsellor",
          message: `Track: ${track}${phone.trim() ? ` | Phone: ${phone.trim()}` : ""}${goal.trim() ? ` | Goal: ${goal.trim()}` : ""}`,
        }),
      });
      if (resp.ok) {
        setSubmitted(true);
        return;
      }
      const data = (await resp.json().catch(() => null)) as { reason?: string } | null;
      setErrorMsg(
        data?.reason ||
          "We could not reach the booking service right now. You can use the instant Career Finder or email us below.",
      );
    } catch {
      setErrorMsg("Network issue while submitting. Try the instant Career Finder or email us below.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guidance-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-line/15 bg-elevated p-6 sm:p-8 shadow-lg">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 rounded-full p-2 text-ink-3 hover:bg-surface hover:text-ink transition-colors"
        >
          <X size={18} />
        </button>

        {submitted ? (
          <div className="py-4 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface border border-line/10 text-sys-green">
              <CheckCircle2 size={24} />
            </div>
            <h3 id="guidance-modal-title" className="text-xl font-bold text-ink">
              Request received
            </h3>
            <p className="mt-2 text-[13.5px] text-ink-2 leading-relaxed">
              Thanks, {fullName}. While our team reviews your details for{" "}
              <span className="font-semibold text-ink">{track}</span>, you can get an
              instant personalized roadmap using our connected tools right now.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
              <Link
                href="/onboard"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 text-[13px] font-semibold text-elevated hover:opacity-95 transition-all"
              >
                Get Career Sorted (2 mins) <ArrowRight size={14} />
              </Link>
              <Link
                href="/advisor"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-line/15 bg-surface px-5 py-3 text-[13px] font-semibold text-ink hover:border-line/30 transition-all"
              >
                <Sparkles size={14} className="text-accent" /> Ask AI Mentor Now
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-accent">
              Free 1:1 Guidance · {BRAND.name}
            </p>
            <h3 id="guidance-modal-title" className="mt-1.5 text-xl font-bold tracking-tight text-ink">
              Get matched to the right course &amp; career path
            </h3>
            <p className="mt-1.5 text-[13px] text-ink-2 leading-relaxed">
              Tell us what you are exploring. Zero spam, zero paid university bias — just clear
              course, ROI, and portfolio guidance.
            </p>

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-3.5">
              <div>
                <label className="form-label" htmlFor="guidance-track">
                  What are you looking for?
                </label>
                <select
                  id="guidance-track"
                  value={track}
                  onChange={(e) => setTrack(e.target.value)}
                  className="form-input w-full text-[13px]"
                >
                  {INTEREST_TRACKS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="form-label" htmlFor="guidance-name">
                    Your name
                  </label>
                  <input
                    id="guidance-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="form-input w-full text-[13px]"
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="guidance-phone">
                    Phone / WhatsApp (optional)
                  </label>
                  <input
                    id="guidance-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="form-input w-full text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label className="form-label" htmlFor="guidance-email">
                  Email address
                </label>
                <input
                  id="guidance-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="form-input w-full text-[13px]"
                />
              </div>

              <div>
                <label className="form-label" htmlFor="guidance-goal">
                  Current stage or budget goal (optional)
                </label>
                <input
                  id="guidance-goal"
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="e.g. Working pro looking for Online MBA / GenAI switch"
                  className="form-input w-full text-[13px]"
                />
              </div>

              {errorMsg && (
                <div className="rounded-xl border border-line/15 bg-surface px-3.5 py-2.5 text-[12px] text-ink-2">
                  <p>{errorMsg}</p>
                  <a
                    href={mailtoLink(`Guidance request: ${track}`)}
                    className="mt-1 inline-block font-semibold text-accent hover:underline"
                  >
                    Email {BRAND.supportEmail} directly →
                  </a>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-[13.5px] font-bold text-white shadow-sm hover:opacity-95 transition-all disabled:opacity-60"
                >
                  {submitting ? <Loader2 size={15} className="animate-spin" /> : null}
                  <span>{submitting ? "Sending…" : "Book Free 1:1 Guidance"}</span>
                </button>
                <Link
                  href="/onboard"
                  onClick={onClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-full border border-line/15 bg-surface px-5 py-3 text-[13px] font-semibold text-ink hover:border-line/30 transition-all"
                >
                  Or Get Sorted Now <ArrowRight size={13} />
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
