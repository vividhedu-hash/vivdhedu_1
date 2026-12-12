"use client";

import { useState } from "react";
import { Sliders, ChevronDown, ChevronUp } from "lucide-react";
import { InteractiveActuarialCockpit } from "@/components/actuarial/InteractiveActuarialCockpit";

export function RoiPreviewDrawer() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-8 rounded-3xl border border-line/10 bg-elevated shadow-xs overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-surface border border-line/10 flex items-center justify-center text-accent flex-shrink-0">
            <Sliders size={18} />
          </div>
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-accent">
              Live Interactive Engine
            </p>
            <h3 className="text-[16px] font-bold text-ink mt-0.5">
              Test the 20-Year ROI &amp; Loan Payback Calculator
            </h3>
            <p className="text-[12.5px] text-ink-2 mt-1 max-w-xl leading-relaxed">
              Adjust discount rates, loan interest, and AI-automation exposure in real time to
              compare degree payback timelines before you enroll.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[13px] font-semibold text-elevated hover:opacity-95 transition-all flex-shrink-0"
        >
          <span>{expanded ? "Hide ROI Simulator" : "Open Live Simulator"}</span>
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {expanded && (
        <div className="border-t border-line/10 bg-surface p-5 sm:p-7">
          <InteractiveActuarialCockpit />
        </div>
      )}
    </div>
  );
}
