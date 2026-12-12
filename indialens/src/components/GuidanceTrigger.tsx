"use client";

import { ArrowRight } from "lucide-react";
import { useEnquiry } from "./EnquiryContext";

export function GuidanceTrigger({
  label = "Talk to an Advisor",
  defaultTrack,
  courseName,
  universityName,
  intent = "advisor_callback",
  variant = "primary",
  className = "",
}: {
  label?: string;
  defaultTrack?: string;
  courseName?: string;
  universityName?: string;
  intent?: "course_enquiry" | "brochure_request" | "advisor_callback" | "admission_support";
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const { openEnquiry } = useEnquiry();

  return (
    <button
      type="button"
      onClick={() =>
        openEnquiry({
          defaultTrack,
          courseName,
          universityName,
          intent,
          source: "guidance_trigger",
        })
      }
      className={`${variant === "primary" ? "btn-primary" : "btn-secondary"} inline-flex items-center justify-center gap-2 ${className}`}
    >
      {label}
      <ArrowRight size={14} aria-hidden="true" />
    </button>
  );
}
