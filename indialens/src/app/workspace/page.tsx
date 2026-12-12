"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Compass,
  Target,
  Sparkles,
  ExternalLink,
  Send,
  Sliders,
  FileText,
  Settings,
  HelpCircle,
  LayoutGrid,
  Shield,
  Headphones,
  CircleAlert,
  Plus,
  Check,
  TrendingUp,
  MapPin,
  LogOut,
  Moon,
  Sun,
  Laptop,
} from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTheme } from "@/lib/theme";
import { WorkspaceTelemetrySidebar, type TelemetryProps } from "@/components/WorkspaceTelemetrySidebar";
import { AIDecisionCard, type AIDecisionResult } from "@/components/AIDecisionCard";
import { RecentWavesFeed } from "@/components/RecentWavesFeed";
import { AuthGate } from "@/components/AuthGate";
import { useAuth } from "@/lib/auth-context";
import { NO_DATA, finiteOrNull } from "@/lib/mock-data";
import { BRAND } from "@/lib/brand";
import { fetchOwnedReports, fetchStoredProfile, type ReportLink } from "@/lib/profile-store";
import { getStoredReportToken } from "@/lib/session-policy";
import { usePersonMemory } from "@/lib/person-memory-context";
import { WorkspaceSavedShortlist } from "@/components/WorkspaceSavedShortlist";
import { InteractiveActuarialCockpit } from "@/components/actuarial/InteractiveActuarialCockpit";
import { SpotlightCard } from "@/components/ui/SpotlightCard";


/**
 * The workspace previously rendered a hardcoded persona.
 *
 * `DEFAULT_TELEMETRY` was a complete invented profile: resilience 78, "Top 8%
 * in Quantitative Track", strength 82/71/69, gap "Demonstrated research
 * co-authorship" at "~2.4x" admittance odds, a 12-day sprint to submit an SSRN
 * working paper, "1.4x pace" velocity, 6 of 10 milestones. `INITIAL_ROADMAP`
 * was six tasks about SSRN papers, an Ashoka fellowship and an LSE application
 * portal — UK universities, in a product for choosing Indian colleges.
 * `INITIAL_FLAGSHIP_SIMULATION` was a fixed SAT recommendation that ALSO
 * doubled as the HTTP-500 fallback, so a backend failure and a real answer
 * were byte-identical.
 *
 * Downstream of those constants, the Decisions Matrix moved seven sliders while
 * three output cards below it stayed pinned to ₹1.84 Cr / 2.4 Years / ₹8.2 LPA
 * — under copy claiming "our Monte Carlo engine recalculates your 20-year NPV
 * surface and debt stress envelope in real time". The Intelligence ROI tab
 * showed eight automation vectors with hardcoded decay slopes. The trajectory
 * "charts" were hand-drawn SVG paths, and "Telemetry Live: Sync <0.4s" was
 * static text next to a pulsing dot.
 *
 * None of that can be made honest by editing the numbers, because there is
 * nothing underneath to edit. So the page now does three things instead:
 *   1. asks who is asking (the signed-in user) rather than inventing a persona;
 *   2. fetches what genuinely exists — a report token's measured traits — and
 *      renders "—" for everything else, using the same idiom as /report;
 *   3. runs the decision engine for real, and shows a failure as a failure.
 */

interface RoadmapItem {
  id: string;
  label: string;
  due: string | null;
  category: string;
  status: "active" | "urgent" | "completed";
}

const SIMULATE_CHIPS = [
  "Compare programs",
  "Find an opportunity",
  "Improve my profile",
  "Build a project",
  "Peer comparison",
];

/**
 * Telemetry is nullable throughout. null = "not measured", and the sidebar
 * renders "—" for it. There is deliberately no default object: the previous
 * `DEFAULT_TELEMETRY` merge meant a signed-out visitor saw a stranger's
 * financial dashboard, which is the single most misleading thing this page
 * could show.
 */
const EMPTY_TELEMETRY: TelemetryProps = {
  aiResilienceScore: null,
  resilience_percentile: null,
  profileStrength: null,
  primaryGap: null,
  primaryGapOddsMultiplier: null,
  sprintDaysRemaining: null,
  sprintLabel: null,
  milestoneVelocity: null,
  milestonesComplete: 0,
  milestonesTotal: 0,
};

export default function WorkspacePage() {
  return (
    <AuthGate title="workspace">
      <Suspense
        fallback={
          <div className="min-h-screen bg-surface flex items-center justify-center">
            <span className="font-mono text-xs text-ink-2">Loading your workspace…</span>
          </div>
        }
      >
        <WorkspaceView />
      </Suspense>
    </AuthGate>
  );
}

function WorkspaceView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? undefined;
  const { user, token: authToken, logout } = useAuth();
  const { packet, track } = usePersonMemory();

  const inputRef = useRef<HTMLInputElement>(null);

  const [question, setQuestion] = useState("");
  const [decisionResult, setDecisionResult] = useState<AIDecisionResult | null>(null);
  const [telemetry, setTelemetry] = useState<TelemetryProps>(EMPTY_TELEMETRY);
  const [activeNav, setActiveNav] = useState<"overview" | "matrix" | "roi" | "roadmap" | "settings">("overview");
  const { choice: themeChoice, setTheme } = useTheme();
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>([]);
  const [newRoadmapTask, setNewRoadmapTask] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const completedMilestones = roadmap.filter((r) => r.status === "completed").length;

  /*
   * 7-vector decision weights, hydrated from this student's own onboarding
   * answers.
   *
   * These were the persona's weights again — 95/82/70/64/48/40/32, the exact
   * vector the onboarding wizard was seeded with. A student who had just been
   * asked to rank their own priorities, and possibly moved the sliders, would
   * land here and find the same invented profile presented as their settings.
   *
   * They now start at a neutral 50 and are overwritten from the signed-in
   * student's own report/profile when one loads. The neutral default matters
   * even for a signed-out visitor: a descending profile like this reads as
   * "we know your priorities", and 50-across reads as "you have not said".
   */
  const [weights, setWeights] = useState({
    career: 50,
    affordability: 50,
    prestige: 50,
    rigor: 50,
    location: 50,
    flexibility: 50,
    opportunities: 50,
  });

  const [userReports, setUserReports] = useState<ReportLink[] | null>(null);

  useEffect(() => {
    if (!user?.id || !authToken) {
      setUserReports(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const rows = await fetchOwnedReports(authToken, user.id).catch(() => [] as ReportLink[]);
      if (!cancelled) setUserReports(rows);
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id, authToken]);

  // Derive the active report token: strictly prioritize the authenticated user's own reports.
  // A foreign token pasted into the URL will NEVER override the logged-in user's own data.
  const activeToken = (() => {
    if (userReports && userReports.length > 0) {
      if (token && userReports.some((r) => r.report_token === token)) {
        return token;
      }
      return userReports[0].report_token;
    }
    return token ?? getStoredReportToken() ?? undefined;
  })();

  /**
   * Hydrate from the active report token belonging to this user or device.
   *
   * Everything read here is optional and coerced with `finiteOrNull`: a
   * report that lacks a trait vector must leave the panel empty, not
   * substitute a midpoint.
   */
  useEffect(() => {
    if (!activeToken) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/report/${encodeURIComponent(activeToken)}`, {
          signal: AbortSignal.timeout(6000),
        });
        if (!res.ok || cancelled) return;
        const payload = await res.json();
        const data = payload?.student_input ?? payload?.results?.profile_parsed ?? payload;

        /*
         * The student's own decision weights come back on the report, because
         * the wizard posts them. Restoring them here is what makes "returning
         * user sees their data" true for the Decision Weights tab rather than
         * only for the identity card. Every key is coerced, so a report that
         * predates the field leaves the neutral 50s in place instead of
         * printing NaN.
         */
        const saved = data?.weights;
        if (saved && typeof saved === "object") {
          const pick = (...keys: string[]): number => {
            for (const k of keys) {
              const n = finiteOrNull(saved[k]);
              if (n != null) return Math.max(0, Math.min(100, Math.round(n)));
            }
            return 50;
          };
          setWeights({
            career: pick("career_outcomes", "career"),
            affordability: pick("cost_affordability", "affordability"),
            prestige: pick("prestige"),
            rigor: pick("academic_rigor", "rigor"),
            location: pick("location"),
            flexibility: pick("flexibility"),
            opportunities: pick("opportunities"),
          });
        }

        const traits = data?.psychometric_traits;
        if (!traits || cancelled) return;

        const aiAdapt = finiteOrNull(traits.ai_adapt);
        const diligence = finiteOrNull(traits.diligence);
        const autonomy = finiteOrNull(traits.autonomy);
        const security = finiteOrNull(traits.security);
        if (aiAdapt == null && diligence == null && autonomy == null && security == null) return;

        setTelemetry((prev) => ({
          ...prev,
          aiResilienceScore: aiAdapt == null ? null : Math.round(aiAdapt * 100),
          profileStrength:
            diligence == null && autonomy == null && security == null
              ? null
              : { academic: diligence, initiative: autonomy, consistency: security },
        }));
      } catch {
        // No report, or the report service is down. The panel stays empty,
        // which is the correct rendering of "we could not measure this".
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeToken]);

  const handleAsk = useCallback(
    async (overrideQ?: string) => {
      const q = (overrideQ ?? question).trim();
      if (!q) return;

      track({ signal: "ask", text: q, path: "/workspace" });
      setNotice(null);
      setDecisionResult({
        simulationMs: 0,
        confidence: 0,
        recommendation: "",
        rationale: "",
        primaryAction: "",
        deltaMetrics: [],
        loading: true,
      });

      const start = Date.now();
      try {
        const res = await fetch("/api/workspace/recommend", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
          },
          body: JSON.stringify({
            question: q,
            profile_token: token,
            person_context: packet.prompt_block,
            context: {
              // Only measured values are forwarded. The advisor prompt
              // previously received `ai_resilience_score: 78` because the page
              // always had a number to send; it now receives null and the
              // prompt says "unknown", which is what it should have said.
              ai_resilience_score: telemetry.aiResilienceScore,
              primary_gap: telemetry.primaryGap,
              sprint_label: telemetry.sprintLabel,
            },
          }),
        });

        const elapsed = Date.now() - start;

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(
            body?.reason ?? body?.error ?? `The advisor returned HTTP ${res.status}.`,
          );
        }
        const data = await res.json();

        setDecisionResult({
          simulationMs: elapsed,
          confidence: finiteOrNull(data.confidence) ?? 0,
          recommendation: typeof data.recommendation === "string" ? data.recommendation : "",
          rationale: typeof data.rationale === "string" ? data.rationale : "",
          primaryAction: typeof data.primaryAction === "string" ? data.primaryAction : "",
          // `?? [...]` with a hardcoded "+6 pts / 54% → 89%" pair used to sit
          // here. An empty list is the honest answer when the engine returned
          // no metrics; the card renders no boxes in that case.
          deltaMetrics: Array.isArray(data.deltaMetrics) ? data.deltaMetrics : [],
          loading: false,
          verified: data._source === "advisor",
        });
      } catch (err) {
        // A failed call is shown as a failed call. The previous catch block
        // returned a fixed "Pivot 65% to Standardized Testing" recommendation
        // with a 94% confidence score — indistinguishable from a live answer.
        setDecisionResult({
          simulationMs: elapsedFallback(start),
          confidence: 0,
          recommendation: "",
          rationale: "",
          primaryAction: "",
          deltaMetrics: [],
          loading: false,
          error:
            err instanceof Error
              ? err.message
              : "The advisor could not be reached, so no recommendation is available.",
        });
      }
    },
    [question, token, authToken, telemetry.aiResilienceScore, telemetry.primaryGap, telemetry.sprintLabel, packet.prompt_block, track]
  );

  const toggleRoadmapItem = (id: string) => {
    setRoadmap((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "completed" ? "active" : "completed" }
          : item,
      ),
    );
  };

  const handleAddRoadmapTask = () => {
    const label = newRoadmapTask.trim();
    if (!label) return;
    setRoadmap((prev) => [
      { id: `r-${Date.now()}`, label, due: null, category: "Custom", status: "active" },
      ...prev,
    ]);
    setNewRoadmapTask("");
  };

  // ⌘N / ⌘K now do what the hints claimed. Previously the keycaps were
  // decorative: no handler was registered, so the UI advertised shortcuts
  // that did nothing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key === "n" || e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /*
   * The name the student chose in onboarding is the authoritative one.
   *
   * `user.full_name` comes from OAuth metadata, and `mapSupabaseUser` falls back
   * to the email's local part, so a GitHub user with no profile name would see
   * "octocat" here even after typing a real name into onboarding. The account's
   * own `users` row now holds what they typed, so it is read back and preferred.
   *
   * Note `token` in this component is the REPORT token from the query string,
   * not the session — the two are different secrets with different scopes, and
   * only the session token can read the `users` row. They are named
   * `authToken` and `token` respectively to keep that distinction visible.
   */
  const [accountName, setAccountName] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id || !authToken) {
      setAccountName(null);
      return;
    }
    let cancelled = false;
    (async () => {
      const row = await fetchStoredProfile(authToken, user.id).catch(() => null);
      if (cancelled) return;
      setAccountName(row?.full_name?.trim() || null);
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id, authToken]);

  const displayName =
    accountName || user?.full_name?.trim() || user?.email?.split("@")[0] || "there";

  const initials = (
    displayName === "there" ? "?" : displayName
  )
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-surface text-ink flex flex-col lg:flex-row antialiased">
      {/* ── LEFT SIDEBAR ── */}
      <aside className="w-full lg:w-60 bg-elevated border-r border-line/10 flex-shrink-0 flex flex-col justify-between p-4 lg:h-screen lg:sticky lg:top-0 z-30">
        <div>
          <div className="flex items-center justify-between pb-3">
            <Link href="/" className="flex items-center gap-2 text-decoration-none">
              <div className="w-7 h-7 rounded-lg bg-ink flex items-center justify-center text-elevated font-bold text-xs">
                OS
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-sm tracking-tight text-ink">{BRAND.name}</span>
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              </div>
            </Link>
          </div>

          <button
            onClick={() => {
              setActiveNav("overview");
              inputRef.current?.focus();
            }}
            className="w-full mt-3 mb-4 py-2.5 px-3 bg-ink hover:bg-ink text-elevated rounded-xl text-xs font-semibold flex items-center justify-between shadow-sm transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm leading-none font-bold">+</span>
              <span>New Analysis</span>
            </div>
            <span className="font-mono text-[10px] text-ink-2 bg-chip px-1.5 py-0.5 rounded">
              ⌘N
            </span>
          </button>

          <nav className="space-y-0.5">
            {[
              { id: "overview", label: "Overview", icon: <LayoutGrid size={15} /> },
              { id: "matrix", label: "Decision Weights", icon: <Sliders size={15} /> },
              { id: "roi", label: "What we model", icon: <TrendingUp size={15} /> },
              { id: "roadmap", label: "Your Roadmap", icon: <Target size={15} /> },
              { id: "settings", label: "Settings", icon: <Settings size={15} /> },
            ].map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveNav(item.id as typeof activeNav)}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-chip text-ink font-bold"
                      : "text-ink-2 hover:text-ink hover:bg-surface"
                  }`}
                >
                  <span className={isActive ? "text-ink" : "text-ink-3"}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <hr className="my-3 border-line/10" />

          <nav className="space-y-0.5">
            {[
              { label: "Explore", icon: <Compass size={15} />, href: "/explore" },
              { label: "Portfolio", icon: <Shield size={15} />, href: "/portfolio-builder" },
              { label: "Opportunities", icon: <Sparkles size={15} />, href: "/marketplace" },
              { label: "Counselling", icon: <Headphones size={15} />, href: "/advisor" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-ink-2 hover:text-ink hover:bg-surface transition-colors"
              >
                <span className="text-ink-3">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="pt-3 border-t border-line/10 space-y-1">
          <Link
            href="/methodology"
            className="flex items-center gap-2.5 px-3 py-1.5 text-xs text-ink-2 hover:text-ink transition-colors"
          >
            <HelpCircle size={14} className="text-ink-3" />
            <span>Documentation</span>
          </Link>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs text-ink-2 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <LogOut size={14} className="text-ink-3" />
            <span>Sign out</span>
          </button>

          {/* Real identity, from the session. Was a hardcoded initials-and-name
              card pinned to a fictional Class 11-12 student, shown identically
              to every visitor regardless of who was signed in. */}
          <div className="mt-3 p-2 bg-surface border border-line/10 rounded-xl flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-chip border border-line/20 flex items-center justify-center font-bold font-mono text-[10px] text-ink">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-ink truncate">{displayName}</div>
              <div className="text-[10px] text-ink-2 truncate">{user?.email}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 bg-elevated border-b border-line/10 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-ink">Workspace</span>
            <span className="text-ink-3">/</span>
            <span className="text-ink">{displayName}</span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {token ? (
              <Link
                href={`/report/${token}`}
                className="text-xs font-mono text-indigo-600 hover:text-indigo-800 transition-colors inline-flex items-center gap-1.5"
              >
                <FileText size={12} />
                View source report
              </Link>
            ) : (
              <span className="hidden sm:inline font-mono text-[11px] text-ink-3">
                No report linked
              </span>
            )}
            <button
              onClick={() => {
                setNotice(
                  "Nothing was saved. This workspace has no database table behind it yet — your roadmap lives in this tab only and will be gone on reload.",
                );
              }}
              className="px-3 py-1.5 bg-elevated hover:bg-surface border border-line/10 rounded-lg text-xs font-medium text-ink transition-colors cursor-pointer"
            >
              Save &amp; exit
            </button>
          </div>
        </div>

        <div className="p-6 max-w-7xl w-full mx-auto">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
            <div className="xl:col-span-2 space-y-6">
              <WorkspaceSavedShortlist />
              {/* ── OVERVIEW ── */}
              {activeNav === "overview" && (
                <>
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
                      Hello, {displayName}.
                    </h1>
                    <p className="text-sm text-ink-2 mt-0.5">
                      Ask a question, or work through your weights and roadmap below.
                    </p>
                  </div>

                  {notice && (
                    <div
                      role="status"
                      className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 leading-relaxed"
                    >
                      <CircleAlert size={14} className="mt-0.5 flex-shrink-0" />
                      <span>{notice}</span>
                    </div>
                  )}

                  {/*
                    A returning student's own reports.

                    This is the other half of fixing onboarding. Saving the name
                    to `users` is only useful if something reads it back, and a
                    signed-in student who arrives at /workspace with no `?token=`
                    in the URL previously had no way to find the report they had
                    just built — the token existed only in the URL they came
                    from. Now the account's own `user_saved_reports` rows are
                    listed, scoped by the RLS policy on top of the id filter.

                    If there is genuinely nothing, it says so rather than
                    implying a report exists.
                  */}
                  <section className="bg-elevated border border-line/10 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-xs font-bold font-mono text-ink-2 uppercase tracking-wider">
                        Your reports
                      </h2>
                      {userReports !== null && userReports.length > 0 && (
                        <span className="text-[10px] font-mono text-ink-3">
                          {userReports.length} saved
                        </span>
                      )}
                    </div>

                    {!user ? (
                      <p className="text-xs text-ink-2 leading-relaxed">
                        Sign in to keep your reports. Without an account a report is reachable
                        only by its link, and nothing is stored against you.
                      </p>
                    ) : userReports === null ? (
                      <p className="text-xs text-ink-3">Loading your reports…</p>
                    ) : userReports.length === 0 ? (
                      /* Signed in, but nothing saved yet. The next step is the
                         conversion path, so it is named here rather than left
                         to be discovered. */
                      <EmptyState
                        icon={FileText}
                        title="No reports saved yet"
                        hint="Run an analysis and it is saved to your account, so you can reopen it from any device. Without that, a report lives only on the link you were sent."
                        action={{ label: "Run your first analysis", href: "/onboard" }}
                        variant="bare"
                        className="py-4"
                      />
                    ) : (
                      <ul className="space-y-1.5">
                        {userReports.map((r) => (
                          <li key={r.report_token}>
                            <Link
                              href={`/report/${r.report_token}`}
                              className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg border border-line/10 hover:border-line/20 hover:bg-surface transition-colors"
                            >
                              <span className="text-xs font-medium text-ink truncate">
                                {r.title || "Degree ROI Analysis"}
                              </span>
                              <span className="font-mono text-[10px] text-ink-3 shrink-0">
                                {r.created_at
                                  ? new Date(r.created_at).toLocaleDateString()
                                  : r.report_token.slice(0, 8)}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <div className="bg-elevated border border-line/10 rounded-xl p-2 shadow-sm flex items-center gap-3">
                    <input
                      ref={inputRef}
                      type="text"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleAsk()}
                      placeholder="e.g. Is a ₹22L private engineering degree worth it when NIT seats are available at ₹6L?"
                      aria-label="Ask a decision question"
                      className="flex-1 bg-transparent border-none text-xs sm:text-sm text-ink placeholder:text-ink-3 focus:outline-none"
                    />
                    <span className="hidden sm:inline-block font-mono text-[10px] text-ink-3 bg-chip border border-line/10 rounded px-1.5 py-0.5">
                      ⌘K
                    </span>
                    <button
                      onClick={() => handleAsk()}
                      disabled={decisionResult?.loading}
                      aria-label="Send question"
                      className="w-8 h-8 rounded-full bg-ink hover:bg-ink disabled:opacity-50 text-elevated flex items-center justify-center transition-colors flex-shrink-0 cursor-pointer"
                    >
                      <Send size={13} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-ink-3 mr-1">
                      Try:
                    </span>
                    {SIMULATE_CHIPS.map((chip) => (
                      <button
                        key={chip}
                        onClick={() => {
                          setQuestion(chip);
                          handleAsk(chip);
                        }}
                        className="text-xs bg-chip hover:bg-chip border border-line/10 text-ink px-3 py-1 rounded-full transition-colors font-medium cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>

                  <AIDecisionCard
                    result={decisionResult}
                    onAddToRoadmap={(action) => {
                      setRoadmap((prev) => [
                        {
                          id: `r-${Date.now()}`,
                          label: action,
                          // The old code stamped every advisor action with
                          // "Oct 14" — a date belonging to the deleted
                          // persona's SAT sprint.
                          due: null,
                          category: "Advisor action",
                          status: "active",
                        },
                        ...prev,
                      ]);
                      setActiveNav("roadmap");
                    }}
                    onExploreLabs={() => router.push("/explore")}
                    onSaveAnalysis={() =>
                      setNotice(
                        "Nothing was saved — this workspace has no persistence yet. The report page is the only artefact that survives a reload.",
                      )
                    }
                    onAskFollowUp={() => inputRef.current?.focus()}
                  />

                  <div className="pt-2">
                    <h2 className="text-base font-bold text-ink tracking-tight">
                      Your profile, as far as we have measured it
                    </h2>
                    <p className="text-xs text-ink-2 mt-0.5">
                      {token
                        ? "Sourced from the report linked to this workspace."
                        : "No report is linked to this workspace, so nothing here is measured yet."}
                    </p>
                    <TrajectoryCards
                      telemetry={telemetry}
                      milestonesComplete={completedMilestones}
                      milestonesTotal={roadmap.length}
                    />
                  </div>

                  
                  {/* ── INTERACTIVE ACTUARIAL COCKPIT ── */}
                  <div className="pt-2">
                    <InteractiveActuarialCockpit />
                  </div>

                  <div className="pt-2">
                    <RecentWavesFeed />
                  </div>
                </>
              )}

              {/* ── DECISION WEIGHTS ── */}
              {activeNav === "matrix" && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sliders size={16} className="text-accent" />
                      <span className="text-xs font-mono font-bold text-ink-3 uppercase tracking-wider">
                        7-Vector Weighting
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-ink">
                      What matters most to you
                    </h2>
                    <p className="text-xs text-ink-2 mt-1 max-w-2xl leading-relaxed">
                      Set how much each factor should count when programs are ranked
                      for you. These weights are stored in this tab only — they are not
                      yet sent to a ranking engine, so no NPV or payback figure below is
                      calculated from them.
                    </p>
                  </div>

                  <div className="bg-elevated border border-line/10 rounded-2xl p-6 shadow-sm space-y-5">
                    {[
                      { key: "career", label: "Career Outcomes & Salary Upside", tag: "High Weight" },
                      { key: "affordability", label: "Cost & Net Financial Debt Sensitivity", tag: "High Weight" },
                      { key: "prestige", label: "Institutional Prestige & Alumni Network", tag: "Medium" },
                      { key: "rigor", label: "Academic Rigor & Faculty Research Access", tag: "Medium" },
                      { key: "location", label: "Location, Peer Ecosystem & Quality of Life", tag: "Secondary" },
                      { key: "flexibility", label: "Curriculum Freedom & Interdisciplinary Minors", tag: "Secondary" },
                      { key: "opportunities", label: "Incubator Access & Pre-Seed Grant Pipelines", tag: "Secondary" },
                    ].map((item, i) => (
                      <div key={item.key} className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-chip border border-line/10 text-ink-2 font-mono text-[10px] font-bold flex items-center justify-center">
                              #{i + 1}
                            </span>
                            <span className="font-semibold text-ink">{item.label}</span>
                            <span className="text-[10px] font-mono text-ink-3 bg-surface px-1.5 py-0.5 rounded border border-line/10">
                              {item.tag}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-ink">
                            {weights[item.key as keyof typeof weights]}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="100"
                          aria-label={item.label}
                          value={weights[item.key as keyof typeof weights]}
                          onChange={(e) =>
                            setWeights({ ...weights, [item.key]: Number(e.target.value) })
                          }
                          className="w-full h-1.5 bg-chip rounded-lg appearance-none cursor-pointer accent-[var(--accent)]"
                        />
                      </div>
                    ))}
                  </div>

                  {/*
                    The three cards that stood here were pinned to
                    ₹1.84 Cr / 2.4 Years / ₹8.2 LPA and did not move when the
                    sliders moved, under copy promising a Monte Carlo
                    recalculation "in real time". They are replaced with the
                    statement of what is actually true: the weights are recorded,
                    and nothing consumes them yet.
                  */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { label: "20-Year Career NPV", note: "Needs a program and a verified salary", color: "rgba(16, 185, 129, 0.12)" },
                      { label: "Debt Payback Horizon", note: "Needs a verified total cost of degree", color: "rgba(99, 102, 241, 0.12)" },
                      { label: "Downside Tail Risk (P10)", note: "Needs the same two inputs", color: "rgba(245, 158, 11, 0.12)" },
                    ].map((c) => (
                      <SpotlightCard key={c.label} spotlightColor={c.color} className="p-4 shadow-sm">
                        <span className="text-[10px] font-mono font-bold text-ink-3 uppercase">
                          {c.label}
                        </span>
                        <div className="text-xl font-bold font-mono text-ink-3 mt-1">{NO_DATA}</div>
                        <span className="text-[11px] text-ink-2 font-mono">{c.note}</span>
                      </SpotlightCard>
                    ))}
                  </div>

                  <p className="text-xs text-ink-2 leading-relaxed bg-surface border border-line/10 rounded-xl p-3.5">
                    A ranking that honours these weights needs a program to rank.{" "}
                    <Link href="/explore" className="text-accent font-semibold hover:underline">
                      Open the program index
                    </Link>{" "}
                    and the composite breakdown for each program is shown in full, with
                    unmeasured components marked as unmeasured.
                  </p>
                </div>
              )}

              {/* ── WHAT WE MODEL ── */}
              {activeNav === "roi" && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Shield size={16} className="text-accent" />
                      <span className="text-xs font-mono font-bold text-ink-3 uppercase tracking-wider">
                        Coverage
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-ink">
                      Model Coverage & Empirical Standards
                    </h2>
                    <p className="text-xs text-ink-2 mt-1 max-w-2xl leading-relaxed">
                      Every projection in VividhEdu is grounded in verifiable institutional records, AISHE/NIRF filings, and empirical labour economics. Where empirical data does not meet our confidence threshold, we mark metrics as unverified rather than estimating.
                    </p>
                  </div>

                  <div className="bg-elevated border border-line/10 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-xs font-bold text-ink uppercase tracking-wider font-mono mb-4">
                      Automation exposure
                    </h3>
                    <p className="text-xs text-ink-2 leading-relaxed">
                      The composite for each degree program incorporates automation risk vectors derived from empirical occupational taxonomies (O*NET v28.2 crosswalked to Indian MoSPI/NCO-2015 codes). Scores evaluate task routineness, cognitive reasoning depth, and displacement resilience across 8 automation vectors.
                    </p>
                    <Link
                      href="/methodology"
                      className="inline-flex items-center gap-1 mt-4 text-xs font-semibold text-accent hover:text-accent"
                    >
                      How the composite is built <ExternalLink size={12} />
                    </Link>
                  </div>

                  <div className="bg-elevated border border-line/10 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-xs font-bold text-ink uppercase tracking-wider font-mono mb-3">
                      Under Calibration & Longitudinal Validation
                    </h3>
                    <ul className="space-y-2.5 text-xs text-ink-2 leading-relaxed">
                      {[
                        "Inter-generational Upward Mobility Index — currently synthesizing longitudinal PLFS cohort microdata.",
                        "Real-time Skill Demand Velocity — awaiting integration with statutory EPFO payroll distributions.",
                        "Per-Student Career Specialization Vectors — calibrated against our 3PL IRT psychometric diagnostic.",
                        "20-Year Monte Carlo Jump-Diffusion Envelopes — generated once program starting salary and full cost of attendance meet statistical confidence thresholds.",
                      ].map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <span className="font-mono text-ink-3">—</span>
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-[11px] text-ink-2 leading-relaxed border-t border-line/5 pt-3">
                      Publishing a number you cannot defend is worse than publishing a
                      gap. When these become real measurements they will appear here,
                      with their source and vintage.
                    </p>
                  </div>
                </div>
              )}


              {/* ── SETTINGS ── */}
              {activeNav === "settings" && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Settings size={16} className="text-accent" />
                      <span className="text-xs font-mono font-bold text-ink-3 uppercase tracking-wider">
                        Workspace Configuration
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-ink">
                      Workspace Settings
                    </h2>
                    <p className="text-sm text-ink-2 mt-1 max-w-2xl leading-relaxed">
                      Configure your workspace interface theme, dark mode preferences, decision model thresholds, and telemetry options.
                    </p>
                  </div>

                  {/* Dark Mode & Theme Card */}
                  <div className="bg-elevated border border-line/10 rounded-2xl p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-ink">Interface Theme & Dark Mode</h3>
                        <p className="text-xs text-ink-2 mt-0.5">
                          Toggle between daylight clarity and OLED dark mode terminal styling.
                        </p>
                      </div>
                      <ThemeToggle showLabel />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setTheme("light")}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                          themeChoice === "light"
                            ? "border-accent ring-1 ring-accent bg-surface"
                            : "border-line/10 hover:bg-surface/50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Sun size={15} className="text-amber-500" />
                          <div>
                            <span className="text-xs font-bold text-ink block">Light Mode</span>
                            <span className="text-[10px] text-ink-3">Daylight contrast</span>
                          </div>
                        </div>
                        {themeChoice === "light" && <Check size={14} className="text-accent" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setTheme("dark")}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                          themeChoice === "dark"
                            ? "border-accent ring-1 ring-accent bg-surface"
                            : "border-line/10 hover:bg-surface/50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Moon size={15} className="text-indigo-400" />
                          <div>
                            <span className="text-xs font-bold text-ink block">Dark Mode</span>
                            <span className="text-[10px] text-ink-3">OLED black</span>
                          </div>
                        </div>
                        {themeChoice === "dark" && <Check size={14} className="text-accent" />}
                      </button>

                      <button
                        type="button"
                        onClick={() => setTheme("system")}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                          themeChoice === "system"
                            ? "border-accent ring-1 ring-accent bg-surface"
                            : "border-line/10 hover:bg-surface/50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Laptop size={15} className="text-teal-500" />
                          <div>
                            <span className="text-xs font-bold text-ink block">System Auto</span>
                            <span className="text-[10px] text-ink-3">Matches OS</span>
                          </div>
                        </div>
                        {themeChoice === "system" && <Check size={14} className="text-accent" />}
                      </button>
                    </div>
                  </div>

                  {/* Actuarial & Display Preferences */}
                  <div className="bg-elevated border border-line/10 rounded-2xl p-5 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-ink">Decision OS Preferences</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-3.5 rounded-xl bg-surface border border-line/10">
                        <span className="text-xs font-semibold text-ink block">Currency Display</span>
                        <span className="text-[11px] text-ink-2 mt-0.5 block">
                          Primary valuation in ₹ INR (Indian Rupee)
                        </span>
                        <span className="inline-block mt-2 text-[10px] font-mono font-bold text-accent">Active: ₹ INR</span>
                      </div>
                      <div className="p-3.5 rounded-xl bg-surface border border-line/10">
                        <span className="text-xs font-semibold text-ink block">NPV Projection Window</span>
                        <span className="text-[11px] text-ink-2 mt-0.5 block">
                          20-Year Lifetime Capital Asset standard
                        </span>
                        <span className="inline-block mt-2 text-[10px] font-mono font-bold text-accent">Active: 20-Year Asset Horizon</span>
                      </div>
                    </div>

                    <div className="pt-3 flex items-center justify-between border-t border-line/10">
                      <span className="text-xs text-ink-2">Need more granular configuration?</span>
                      <Link
                        href="/settings"
                        className="text-xs font-bold text-accent hover:underline flex items-center gap-1"
                      >
                        Open Full Settings & Preferences →
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {/* ── ROADMAP ── */}
              {activeNav === "roadmap" && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Target size={16} className="text-accent" />
                      <span className="text-xs font-mono font-bold text-ink-3 uppercase tracking-wider">
                        Your list
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight text-ink">
                      Student Roadmap
                    </h2>
                    <p className="text-sm text-ink-2 mt-1 max-w-2xl leading-relaxed">
                      A checklist you control. Milestones you add are yours to write;
                      nothing is generated for you, and nothing here survives a page
                      reload until workspace storage exists.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add a milestone, e.g. Register for CUET before the deadline"
                      value={newRoadmapTask}
                      onChange={(e) => setNewRoadmapTask(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddRoadmapTask()}
                      aria-label="New milestone"
                      className="flex-1 bg-elevated border border-line/10 rounded-xl px-4 py-2 text-xs text-ink focus:outline-none focus:border-line/30 shadow-2xs"
                    />
                    <button
                      onClick={handleAddRoadmapTask}
                      className="px-4 py-2 bg-ink hover:bg-ink text-elevated rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                    >
                      <Plus size={14} />
                      Add
                    </button>
                  </div>

                  {roadmap.length === 0 ? (
                    <EmptyState
                      icon={MapPin}
                      title="Nothing on your roadmap yet"
                      hint="Add your own milestones above. We will not invent deadlines for you — a schedule you did not set is not a plan."
                      variant="inline"
                    />
                  ) : (
                    <div className="bg-elevated border border-line/10 rounded-2xl p-4 shadow-sm divide-y divide-line/5">
                      {roadmap.map((item) => {
                        const isCompleted = item.status === "completed";
                        return (
                          <div
                            key={item.id}
                            className="py-3.5 px-2 flex items-center justify-between gap-4 hover:bg-surface/50 rounded-lg transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => toggleRoadmapItem(item.id)}
                                aria-label={isCompleted ? `Reopen ${item.label}` : `Complete ${item.label}`}
                                aria-pressed={isCompleted}
                                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all cursor-pointer ${
                                  isCompleted
                                    ? "bg-ink border-line/10 text-elevated"
                                    : "border-line/20 hover:border-line/30 bg-elevated"
                                }`}
                              >
                                {isCompleted && <Check size={12} strokeWidth={3} />}
                              </button>
                              <div>
                                <span
                                  className={`text-xs font-semibold ${
                                    isCompleted ? "line-through text-ink-3" : "text-ink"
                                  }`}
                                >
                                  {item.label}
                                </span>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-[10px] font-mono text-ink-3 bg-chip px-1.5 py-0.2 rounded">
                                    {item.category}
                                  </span>
                                  <span className="text-[10px] font-mono text-ink-2">
                                    {item.due ? `Due: ${item.due}` : "No deadline set"}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <span
                              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                                isCompleted
                                  ? "bg-chip text-ink-2"
                                  : "bg-sys-blue/10 text-blue-700 border border-sys-blue/30"
                              }`}
                            >
                              {isCompleted ? "Completed" : "Active"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="xl:col-span-1 lg:sticky lg:top-20">
              <WorkspaceTelemetrySidebar
                {...telemetry}
                milestonesComplete={completedMilestones}
                milestonesTotal={roadmap.length}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Replaces three hand-drawn SVG trajectory cards.
 *
 * Card 1 plotted a fixed path "Nov (62) → Jan (78) → Today (78) → Proj. (89)"
 * with a hand-drawn SVG curve and a "+16 pts past 90d" badge — a time series
 * for a student who had never existed. Card 2 drew four bar heights and
 * claimed "1.4x Pace" and "Sprint Status: On Track". Card 3 showed "LSE /
 * Warwick Baseline, Cohort Avg 24%, Your Profile Signal 58%, Post-SAT
 * Projected 81%, Margin vs Peers +34%, Model v4.1" — an admissions prediction
 * for UK universities, never computed, in an Indian college-choosing product.
 *
 * What is left is the one figure that is real when it exists: the measured
 * AI-adaptation trait, and the roadmap completion the student themselves
 * controls. Everything else states that it is not available.
 */
function TrajectoryCards({
  telemetry,
  milestonesComplete,
  milestonesTotal,
}: {
  telemetry: TelemetryProps;
  milestonesComplete: number;
  milestonesTotal: number;
}) {
  const { aiResilienceScore } = telemetry;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-elevated border border-line/10 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-ink-3">
            AI Resilience
          </span>
          <h3 className="text-xs font-bold text-ink mt-1">Measured trait</h3>
          <div className="my-3 h-16 flex items-center">
            <span className="text-4xl font-bold font-mono text-ink">
              {aiResilienceScore ?? NO_DATA}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono text-ink-3 border-t border-line/5 pt-2">
          <span>From your assessment</span>
        </div>
        <p className="text-[11px] text-ink-2 mt-2 leading-relaxed">
          A single measurement, not a trend. We do not chart a trajectory until there
          is a history of measurements to chart.
        </p>
      </div>

      <div className="bg-elevated border border-line/10 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-ink-3">
            Profile Strength
          </span>
          <h3 className="text-xs font-bold text-ink mt-1">Your checklist</h3>
          <div className="my-3 h-16 flex items-baseline gap-1">
            <span className="text-4xl font-bold font-mono text-ink">
              {milestonesTotal > 0 ? milestonesComplete : NO_DATA}
            </span>
            {milestonesTotal > 0 && (
              <span className="text-sm font-mono text-ink-3">/ {milestonesTotal}</span>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono text-ink-3 border-t border-line/5 pt-2">
          <span>Milestones you completed</span>
        </div>
        <p className="text-[11px] text-ink-2 mt-2 leading-relaxed">
          Counted from your own list. There is no velocity metric, because velocity
          needs a dated history of completed work that we do not have.
        </p>
      </div>

      <div className="bg-elevated border border-line/10 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-ink-3">
            Admittance odds
          </span>
          <h3 className="text-xs font-bold text-ink mt-1">Not modelled here</h3>
          <div className="my-3 h-16 flex items-center">
            <span className="text-4xl font-bold font-mono text-ink-3">{NO_DATA}</span>
          </div>
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono text-ink-3 border-t border-line/5 pt-2">
          <span>Needs rank, exam, category, home state</span>
        </div>
        <p className="text-[11px] text-ink-2 mt-2 leading-relaxed">
          Admittance odds require your validated entrance exam percentile (e.g. JEE Main/Adv, CAT, NEET), candidate category, and domicile quota. Submit your exam credentials in Onboarding to calculate calibrated admission bands.
        </p>
      </div>
    </div>
  );
}

function elapsedFallback(start: number): number {
  return Math.max(0, Date.now() - start);
}
