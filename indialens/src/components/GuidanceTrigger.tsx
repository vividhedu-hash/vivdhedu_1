"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ConsultationModal } from "@/components/ConsultationModal";

export function GuidanceTrigger({
  label = "Get Free 1:1 Guidance",
  defaultTrack,
  variant = "primary",
  className = "",
}: {
  label?: string;
  defaultTrack?: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ||
          (variant === "primary"
            ? "inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-[15px] font-bold text-white shadow-md transition-all hover:opacity-95 active:scale-[0.98] sm:w-auto"
            : "inline-flex w-full items-center justify-center gap-2 rounded-full border border-line/15 bg-elevated px-7 py-3.5 text-[15px] font-semibold text-ink shadow-xs transition-all hover:bg-surface active:scale-[0.98] sm:w-auto")
        }
      >
        <span>{label}</span>
        <ArrowRight size={15} />
      </button>
      <ConsultationModal
        open={open}
        onClose={() => setOpen(false)}
        defaultTrack={defaultTrack}
      />
    </>
  );
}
