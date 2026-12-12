import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardRedirect } from "@/components/DashboardRedirect";
import { AmbientParticleBackground } from "@/components/ui/AmbientParticleBackground";
import { CourseCategoryBrowser } from "@/components/CourseCategoryBrowser";
import { GuidanceTrigger } from "@/components/GuidanceTrigger";
import { HeroShowcaseCard } from "@/components/HeroShowcaseCard";
import { RoiPreviewDrawer } from "@/components/RoiPreviewDrawer";
import { CollegeCard } from "@/components/CollegeCard";
import { fetchCollegeList } from "../lib/live-colleges";
import type { CollegeDegreeRecord } from "@/lib/mock-data";
import { APP_URL, BRAND } from "@/lib/brand";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Calculator,
  BookOpen,
  Layers,
  Sparkles,
  GraduationCap,
  ShieldCheck,
  Wallet,
  Users,
} from "lucide-react";

export const metadata: Metadata = {
  title: `${BRAND.name} — Courses, Online Degrees, Portfolio Building & Real ROI`,
  description:
    "Compare accredited online degrees, Gen AI and skill courses, and portfolio tracks — connected directly to 20-year ROI math, admission odds, and 1:1 mentorship. Free during launch.",
  alternates: { canonical: APP_URL },
};

function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${APP_URL}/#organization`,
        name: BRAND.name,
        url: APP_URL,
        description: BRAND.descriptor,
        email: BRAND.supportEmail,
        areaServed: "IN",
        knowsLanguage: "en-IN",
        contactPoint: [
          {
            "@type": "ContactPoint",
            contactType: "customer support",
            email: BRAND.supportEmail,
            areaServed: "IN",
            availableLanguage: ["en"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${APP_URL}/#website`,
        url: APP_URL,
        name: BRAND.name,
        description: BRAND.tagline,
        publisher: { "@id": `${APP_URL}/#organization` },
        inLanguage: "en-IN",
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

const JOURNEY_STEPS = [
  {
    n: "01",
    title: "Free 1:1 Guidance",
    body: "Share your background, budget, and target career in 2 minutes or speak with an advisor.",
  },
  {
    n: "02",
    title: "ROI & Course Match",
    body: "Shortlist UGC-approved degrees and skill courses backed by 20-year payback and EMI clarity.",
  },
  {
    n: "03",
    title: "Portfolio & Applications",
    body: "Strengthen your profile with projects, research checks, X-Y-Z bullets, and cutoff checks.",
  },
  {
    n: "04",
    title: "Admission & Career Support",
    body: "Complete applications, LMS onboarding, and milestone tracking inside one Workspace.",
  },
];

const LINKAGE_TOOLS = [
  {
    icon: Calculator,
    title: "20-Year ROI & Payback Engine",
    body: "See P10–P90 salary trajectories, loan stress, and AI-automation risk before paying a rupee.",
    href: "/explore",
    cta: "Compare degree ROI",
    color: "var(--blue)",
  },
  {
    icon: BookOpen,
    title: "Skill-Gap Course Matcher",
    body: "Match Gen AI, cloud, finance, and degree tracks to your exact target role and monthly budget.",
    href: "/marketplace",
    cta: "Match courses",
    color: "var(--accent)",
  },
  {
    icon: Layers,
    title: "Portfolio & Spike Studio",
    body: "Score extracurriculars for spike authenticity, structure X-Y-Z bullets, and audit journals.",
    href: "/portfolio-builder",
    cta: "Open studio",
    color: "var(--purple)",
  },
  {
    icon: Sparkles,
    title: "Admissions Odds & AI Mentor",
    body: "Check verified closing-rank probabilities and ask our search-grounded 1:1 mentor anytime.",
    href: "/advisor",
    cta: "Ask AI mentor",
    color: "var(--green)",
  },
];

const WHY_US = [
  {
    icon: BookOpen,
    title: "Courses & Degrees Together",
    body: "Online MBAs, MCAs, Gen AI bootcamps, certifications, and study-abroad pathways in one clean place.",
  },
  {
    icon: Calculator,
    title: "Real ROI Linkages",
    body: "Unlike generic portals, every degree connects to 20-year NPV, salary bands, and automation exposure.",
  },
  {
    icon: Layers,
    title: "Portfolio & Research Studio",
    body: "Build tangible projects and admissions spikes that make employers and universities take notice.",
  },
  {
    icon: Users,
    title: "1:1 Guidance Till Clearance",
    body: "From course discovery and documentation to admissions clearance and career milestones.",
  },
  {
    icon: Wallet,
    title: "Fee & EMI Clarity",
    body: "Upfront tuition, living costs, and monthly budget matching — no hidden surprises.",
  },
  {
    icon: ShieldCheck,
    title: "Zero Pay-to-Rank Bias",
    body: "No college or course partner can pay to alter its score, rank, or recommendation.",
  },
];

const FAQS = [
  {
    q: "How is VividhEdu different from other course & degree portals?",
    a: "We combine simple course and online degree comparison with connected intelligence tools — a 20-year ROI calculator, verified admissions cutoff odds, a Portfolio & Spike Studio, and a search-grounded 1:1 AI mentor.",
  },
  {
    q: "What kinds of courses and degrees can I explore here?",
    a: "You can explore UGC-approved online degrees (MBA, MCA, M.Sc, BBA, BCA, B.Com), Executive programs, Doctorate pathways, Study Abroad options, and high-growth skill courses in Gen AI, Cloud, Data Engineering, and Finance.",
  },
  {
    q: "How does Portfolio Building work alongside online courses?",
    a: "Taking a course is only half the story. Our Portfolio Studio helps turn projects, internships, and research into quantifiable X-Y-Z achievements, scores your angular spike, and verifies research journals.",
  },
  {
    q: "Do I have to pay for counselling or the career tools?",
    a: "No. Guidance, the 2-minute Career Sorted roadmap, ROI modeling, course matching, and Portfolio Studio are all free during our public launch.",
  },
  {
    q: "Can universities or course providers pay to rank higher?",
    a: "Never. No institution can buy placement or higher scores on VividhEdu. Affiliate links in the Course Catalog are clearly disclosed and never influence fit scores.",
  },
];

export default async function LandingPage({
  searchParams,
}: {
  searchParams?: { public?: string };
}) {
  const cookieStore = cookies();
  const hasUserCookie =
    cookieStore.get("vividhedu_user") || cookieStore.get("vividhedu_session");
  if (hasUserCookie && searchParams?.public !== "true") {
    redirect("/workspace");
  }

  let liveSample: CollegeDegreeRecord[] = [];
  let isLive = false;
  try {
    const featured = await fetchCollegeList({ per_page: 3, sort_by: "compositeScore" });
    if (featured.source === "database" && featured.data.length > 0) {
      liveSample = featured.data;
      isLive = true;
    }
  } catch {
    // Storefront remains clean even if live DB preview is unreachable.
  }

  return (
    <div className="bg-surface text-ink min-h-screen">
      <OrganizationJsonLd />
      <DashboardRedirect />

      {/* ── 1. CLEAN IMMERSIVE 2-COLUMN HERO ──────────────────────── */}
      <section className="relative overflow-hidden px-5 pt-12 pb-16 sm:pt-16 sm:pb-20">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-hero-glow" />
          <div className="absolute inset-0 bg-hero-glow-bottom" />
          <AmbientParticleBackground />
        </div>

        <div className="relative mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-12 items-center">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-line/10 bg-elevated/90 px-3.5 py-1.5 text-[12px] font-medium text-ink-2 shadow-2xs backdrop-blur-sm">
              <span className="inline-block h-2 w-2 rounded-full bg-accent" />
              Courses · Online Degrees · Portfolio Studio · 1:1 Mentorship
            </div>

            <h1 className="mt-6 text-[clamp(2.2rem,4.8vw,3.75rem)] font-extrabold leading-[1.06] tracking-[-0.035em] text-ink text-balance">
              Find the right course, degree &amp; career path.
              <br />
              <span className="font-semibold text-ink-2">
                Because &ldquo;figure it out yourself&rdquo; is not support.
              </span>
            </h1>

            <p className="mx-auto lg:mx-0 mt-5 max-w-[54ch] text-pretty text-[16px] leading-relaxed text-ink-2">
              Compare accredited online degrees, Gen AI &amp; skill courses, and
              portfolio tracks — connected directly to real 20-year ROI math,
              admission odds, and 1:1 guidance.
            </p>

            <div className="mt-7 flex flex-col sm:flex-row items-center lg:justify-start justify-center gap-3">
              <GuidanceTrigger label="Get Free 1:1 Guidance" variant="primary" />
              <Link
                href="/marketplace"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line/15 bg-elevated px-7 py-3.5 text-[15px] font-semibold text-ink shadow-xs transition-all hover:bg-surface active:scale-[0.98] sm:w-auto"
              >
                Explore Courses &amp; Degrees
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-[12.5px] text-ink-2">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-sys-green" />
                Online Degrees &amp; Skill Courses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-sys-green" />
                Portfolio &amp; Admissions Support
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-sys-green" />
                Built-in 20-Year ROI Linkages
              </span>
            </div>
          </div>

          <HeroShowcaseCard />
        </div>
      </section>

      {/* ── 2. 2-MINUTE CAREER SORTED BANNER ──────────────────────── */}
      <section className="px-5 pb-16">
        <div className="max-w-5xl mx-auto rounded-3xl border border-line/10 bg-elevated p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-line/10 px-3 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-accent">
                2 Min Assessment · Free &amp; Instant Roadmap
              </span>
              <h2 className="mt-3 text-[clamp(1.45rem,3vw,2rem)] font-bold tracking-tight text-ink leading-snug">
                Not sure which course, degree, or career fits you?
              </h2>
              <p className="mt-2 text-[14px] text-ink-2 leading-relaxed">
                Answer a few quick questions to get matched to the right online
                degrees, upskilling courses, and portfolio milestones tailored to
                your budget and goals.
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] font-medium text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-sys-green" /> Adaptive Career Fit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-sys-green" /> 20-Year ROI &amp; EMI Clarity
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-sys-green" /> Portfolio &amp; Course Plan
                </span>
              </div>
            </div>

            <div className="flex-shrink-0">
              <Link
                href="/onboard"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[14px] font-bold text-elevated shadow-sm hover:opacity-95 transition-all active:scale-[0.98]"
              >
                Find My Best Course &amp; Career
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. EDUPARTNER-STYLE TABBED COURSE & PATHWAY EXPLORER ──── */}
      <section className="py-16 px-5 border-t border-line/10 bg-elevated/40">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent mb-2">
              Programs, Courses &amp; Services
            </p>
            <h2 className="text-[clamp(1.7rem,3.4vw,2.4rem)] font-bold tracking-tight text-ink leading-tight">
              Everything you need, across every stage
            </h2>
            <p className="mt-2 text-[14px] text-ink-2 leading-relaxed">
              Browse online degrees, Gen AI certifications, executive tracks, and
              portfolio building — every card links straight into VividhEdu&apos;s
              ROI and career tools.
            </p>
          </div>

          <CourseCategoryBrowser />
        </div>
      </section>

      {/* ── 4. 4-STEP GUIDED JOURNEY ──────────────────────────────── */}
      <section className="py-16 px-5 border-t border-line/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent mb-2">
              Our Step-by-Step Process
            </p>
            <h2 className="text-[clamp(1.7rem,3.4vw,2.3rem)] font-bold tracking-tight text-ink">
              From shortlisting to clearance, we are with you
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {JOURNEY_STEPS.map((step) => (
              <div
                key={step.n}
                className="bg-elevated rounded-2xl p-5 border border-line/10 shadow-xs"
              >
                <span className="font-mono text-[11px] font-bold text-accent">
                  STEP {step.n}
                </span>
                <h3 className="text-[15px] font-bold text-ink mt-1.5">{step.title}</h3>
                <p className="text-[12.5px] text-ink-2 leading-relaxed mt-1.5">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. CONNECTED LINKAGES (THE VIVIDHEDU ADVANTAGE) ───────── */}
      <section className="py-16 px-5 border-t border-line/10 bg-elevated/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent mb-2">
                Connected Decision Tools
              </p>
              <h2 className="text-[clamp(1.7rem,3.4vw,2.3rem)] font-bold tracking-tight text-ink leading-tight">
                Simple to browse. Powerful underneath.
              </h2>
              <p className="mt-2 text-[14px] text-ink-2 leading-relaxed">
                Other portals stop at brochures. Every VividhEdu course and degree
                connects directly to real ROI modeling, cutoff odds, and portfolio
                building.
              </p>
            </div>
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink hover:text-accent transition-colors flex-shrink-0"
            >
              Open Decision Workspace <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LINKAGE_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="group bg-elevated border border-line/10 rounded-2xl p-5 shadow-xs hover:border-accent/40 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="w-9 h-9 rounded-xl bg-surface border border-line/10 flex items-center justify-center mb-3.5"
                      style={{ color: tool.color }}
                    >
                      <Icon size={17} />
                    </div>
                    <h3 className="text-[14.5px] font-bold text-ink group-hover:text-accent transition-colors">
                      {tool.title}
                    </h3>
                    <p className="text-[12.5px] text-ink-2 leading-relaxed mt-1.5">
                      {tool.body}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-line/10 flex items-center justify-between text-[12px] font-semibold text-accent">
                    <span>{tool.cta}</span>
                    <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>

          {/* 1-click expandable full interactive ROI simulator */}
          <RoiPreviewDrawer />

          {/* Live indexed degree spotlight (only shown when live DB responds) */}
          {isLive && liveSample.length > 0 && (
            <div className="mt-10">
              <div className="flex items-center justify-between mb-4">
                <div className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink">
                  <GraduationCap size={15} className="text-accent" />
                  <span>Top-ranked degrees from our live index</span>
                </div>
                <Link
                  href="/explore"
                  className="text-[12.5px] font-semibold text-accent hover:underline flex items-center gap-1"
                >
                  View all degrees <ChevronRight size={13} />
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {liveSample.map((record) => (
                  <CollegeCard key={record.id} record={record} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── 6. WHY STUDENTS TRUST VIVIDHEDU ───────────────────────── */}
      <section className="py-16 px-5 border-t border-line/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent mb-2">
              Why Choose VividhEdu
            </p>
            <h2 className="text-[clamp(1.7rem,3.4vw,2.3rem)] font-bold tracking-tight text-ink">
              Transparent guidance built around your return
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WHY_US.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-elevated border border-line/10 rounded-2xl p-5 shadow-xs"
                >
                  <div className="w-8 h-8 rounded-lg bg-surface border border-line/10 flex items-center justify-center text-accent mb-3">
                    <Icon size={16} />
                  </div>
                  <h3 className="text-[14.5px] font-bold text-ink">{item.title}</h3>
                  <p className="text-[12.5px] text-ink-2 leading-relaxed mt-1.5">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 7. FAQS + BOTTOM CONVERSION BANNER ────────────────────── */}
      <section className="py-16 px-5 border-t border-line/10 bg-elevated/40">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-accent mb-2">
              FAQs
            </p>
            <h2 className="text-[clamp(1.6rem,3vw,2.1rem)] font-bold tracking-tight text-ink">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="bg-elevated border border-line/10 rounded-2xl divide-y divide-line/10 shadow-xs">
            {FAQS.map((item) => (
              <details key={item.q} className="group px-6 py-4">
                <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-[14px] font-semibold text-ink">
                  <span>{item.q}</span>
                  <ChevronRight
                    size={16}
                    className="text-ink-3 flex-shrink-0 transition-transform group-open:rotate-90"
                  />
                </summary>
                <p className="mt-2.5 text-[13px] text-ink-2 leading-relaxed">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ─────────────────────────────────────────────── */}
      <section className="py-20 px-5 text-center border-t border-line/10">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-[clamp(1.9rem,4vw,3rem)] font-extrabold tracking-tight text-ink leading-tight">
            Still confused about which course or degree to choose?
          </h2>
          <p className="mt-3 text-[15px] text-ink-2 leading-relaxed">
            Get clear, honest guidance tailored to your career goals, budget, and
            portfolio — before you apply.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <GuidanceTrigger label="Book Free Consultation" variant="primary" />
            <Link
              href="/marketplace"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-line/15 bg-elevated px-7 py-3.5 text-[15px] font-semibold text-ink shadow-xs hover:bg-surface transition-all"
            >
              Browse All Courses
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
