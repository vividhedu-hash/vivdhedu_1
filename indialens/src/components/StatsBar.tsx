"use client";

import { Activity } from "lucide-react";
import { usePlatformStats } from "@/hooks/useData";

export function StatsBar() {
  const { stats, isLoading } = usePlatformStats();

  // Every figure is `number | null` and null means UNKNOWN, not zero. The
  // 503 branch of the stats endpoint returns all-null, so this bar now renders
  // a row of dashes in place of a row of numbers. Previously the endpoint's
  // failure path returned seed figures tagged `model_version: "v2.0-live"`,
  // and the bar's `isLive` check was `stats?._source === "database"` — so the
  // numbers were real-looking but the badge said SEED, which is a softer lie
  // than an outage deserves and an inconsistent one.
  const programsIndexed = stats?.programs_indexed ?? null;
  const dataPoints = stats?.data_points_collected ?? null;
  const medianRoi = stats?.median_roi_pct ?? null;
  const lastUpdated = stats?.last_updated;

  const isDatabase = stats?._source === "database";
  const isMock = stats?._source === "mock";
  const isUnavailable = stats?._source === "unavailable";

  // A seed dataset is not a healthy system. Reporting it in the same green as
  // live data is the failure this bar is supposed to surface, so seed and
  // unavailable both render amber, and they say different things: one is
  // "these numbers are illustrative", the other is "there are no numbers".
  const accent = isDatabase ? "#22C55E" : "#F59E0B";
  const sourceLabel = isDatabase ? "LIVE" : isMock ? "SAMPLE" : "UNAVAILABLE";

  const lastUpdatedLabel = (() => {
    if (!lastUpdated) return null;
    const diffH = Math.round((Date.now() - new Date(lastUpdated).getTime()) / 3_600_000);
    if (diffH < 1)  return "< 1h ago";
    if (diffH < 24) return `${diffH}h ago`;
    return `${Math.round(diffH / 24)}d ago`;
  })();

  return (
    <div
      style={{
        background: "rgba(30,30,46,0.4)",
        borderBottom: "1px solid #1E1E2E",
        padding: "8px 0",
        backdropFilter: "blur(8px)",
      }}
    >
      <div className="container-xl">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <div className="flex items-center gap-1.5" style={{ color: "var(--text-tertiary)" }}>
            <Activity size={11} />
            <span style={{ fontSize: 11, letterSpacing: "0.02em" }}>
              <span className="font-mono font-semibold" style={{ color: "var(--text-secondary)" }}>
                {isLoading ? "—" : programsIndexed !== null ? programsIndexed.toLocaleString() : "—"}
              </span>{" "}
              programs indexed ·{" "}
              <span className="font-mono font-semibold" style={{ color: "var(--text-secondary)" }}>
                {isLoading ? "—" : dataPoints !== null
                  ? dataPoints >= 1_000_000
                    ? `${(dataPoints / 1_000_000).toFixed(2)}M`
                    : dataPoints.toLocaleString()
                  : "—"}
              </span>{" "}
              data points ·{" "}
              <span className="font-mono font-semibold" style={{ color: "var(--text-secondary)" }}>
                {isLoading ? "—" : medianRoi !== null ? `${medianRoi}` : "—"}
              </span>{" "}
              median ROI score
              {/* Live / sample indicator. Before the guard, this was a two-way
                  `isLive` ternary, so an outage and a sample dataset shared
                  the amber SEED badge — a system with no data behind it
                  announcing itself as merely "not quite live". */}
              {!isLoading && (
                <span
                  style={{
                    marginLeft: 8,
                    fontSize: 9,
                    fontWeight: 700,
                    padding: "1px 6px",
                    borderRadius: 99,
                    background: isDatabase ? "rgba(34,197,94,0.1)" : "rgba(245,158,11,0.1)",
                    color: accent,
                    border: `1px solid ${isDatabase ? "rgba(34,197,94,0.25)" : "rgba(245,158,11,0.25)"}`,
                    letterSpacing: "0.06em",
                  }}
                >
                  {sourceLabel}
                </span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* The pulse dot is a health claim. It only animates when the
                database actually answered. */}
            <span className={isDatabase ? "pulse-dot" : ""} />
            <span style={{ color: accent, fontSize: 11, fontWeight: 600 }}>
              {isUnavailable
                ? "Index unavailable — no figures to show"
                : isMock
                  ? "Sample data — not live"
                  : lastUpdatedLabel
                    ? `Updated ${lastUpdatedLabel}`
                    : isDatabase
                      ? "Live data"
                      : "Connecting to DB"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
