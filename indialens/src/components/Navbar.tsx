"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  ChevronDown,
  Compass,
  FileText,
  GitCompareArrows,
  Globe2,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Laptop,
  LogOut,
  type LucideIcon,
  Menu,
  PhoneCall,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Wallet,
  X,
} from "lucide-react";
import { BRAND } from "@/lib/brand";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "./ThemeToggle";
import { useShortlist } from "./ShortlistContext";
import { useEnquiry } from "./EnquiryContext";

interface NavDropdownItem {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
}

interface NavGroup {
  id: "explore" | "universities" | "careers" | "tools" | "resources";
  label: string;
  href: string;
  columns?: 1 | 2;
  items: NavDropdownItem[];
  footerLink?: { label: string; href: string };
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "explore",
    label: "Explore",
    href: "/marketplace",
    columns: 2,
    items: [
      {
        label: "All Courses",
        description: "Full catalogue of degrees, certifications & skill programmes",
        href: "/marketplace",
        icon: BookOpen,
      },
      {
        label: "Undergraduate Programmes",
        description: "B.Tech, BBA, BCA, B.Com & Honours pathways after Class 12",
        href: "/marketplace?level=UG",
        icon: GraduationCap,
      },
      {
        label: "Postgraduate Programmes",
        description: "MBA, MCA, M.Tech & specialised Master's options",
        href: "/marketplace?level=PG",
        icon: Award,
      },
      {
        label: "Online Degrees",
        description: "Flexible UGC-entitled and university-delivered online tracks",
        href: "/marketplace?mode=online",
        icon: Laptop,
      },
      {
        label: "Professional Certifications",
        description: "Job-ready credentials in AI, Cloud, Data & Finance",
        href: "/marketplace?category=certification",
        icon: ShieldCheck,
      },
      {
        label: "Executive Education",
        description: "Leadership and domain acceleration for working professionals",
        href: "/marketplace?category=executive",
        icon: Briefcase,
      },
      {
        label: "Short-Term Courses",
        description: "Focused bootcamps, test prep & rapid skill sprints",
        href: "/marketplace?category=short-term",
        icon: Sparkles,
      },
    ],
    footerLink: { label: "Browse full course marketplace", href: "/marketplace" },
  },
  {
    id: "universities",
    label: "Universities",
    href: "/universities",
    columns: 1,
    items: [
      {
        label: "Explore Universities",
        description: "Search institutions by location, accreditation & courses offered",
        href: "/universities",
        icon: Building2,
      },
      {
        label: "University Comparisons",
        description: "Compare total fees, duration, mode & verified outcomes side by side",
        href: "/compare",
        icon: GitCompareArrows,
      },
      {
        label: "Online Universities",
        description: "Flexible digital degree institutions and hybrid providers",
        href: "/universities?mode=online",
        icon: Laptop,
      },
      {
        label: "Institutional Profiles",
        description: "Detailed programme directory with fees, cutoffs & placements",
        href: "/explore",
        icon: Layers,
      },
    ],
    footerLink: { label: "View full university directory", href: "/universities" },
  },
  {
    id: "careers",
    label: "Careers",
    href: "/careers",
    columns: 1,
    items: [
      {
        label: "Explore Careers",
        description: "Discover 10 major industry domains and required qualifications",
        href: "/careers",
        icon: Compass,
      },
      {
        label: "Career Finder",
        description: "2-minute personalised match to courses, degrees & skills",
        href: "/onboard",
        icon: Sparkles,
        badge: "Guided",
      },
      {
        label: "Skills & Specialisations",
        description: "Bridge skill gaps and map specialisations to target roles",
        href: "/careers#specialisations",
        icon: TrendingUp,
      },
      {
        label: "Industry Pathways",
        description: "Compare progression trajectories and role outlook over time",
        href: "/career-trajectory",
        icon: Briefcase,
      },
    ],
    footerLink: { label: "Browse all career domains", href: "/careers" },
  },
  {
    id: "tools",
    label: "Tools",
    href: "/compare",
    columns: 2,
    items: [
      {
        label: "Course Comparison",
        description: "Compare up to 4 courses or degrees across fees & outcomes",
        href: "/compare",
        icon: GitCompareArrows,
      },
      {
        label: "ROI Calculator",
        description: "Model long-term financial return, payback & downside range",
        href: "/analyze",
        icon: Calculator,
      },
      {
        label: "Career Assessment",
        description: "Adaptive psychometric diagnostic for domain & work-style fit",
        href: "/psychometric",
        icon: UserCheck,
      },
      {
        label: "AI Career Resilience",
        description: "See how automation shifts demand across roles & courses",
        href: "/job-security",
        icon: ShieldCheck,
      },
      {
        label: "University Verification",
        description: "Check entrance cutoffs, eligibility & admission probability",
        href: "/admissions",
        icon: GraduationCap,
      },
      {
        label: "Education Loan Calculator",
        description: "Estimate EMIs, interest burden & comfortable fee thresholds",
        href: "/compare#loan-calculator",
        icon: Wallet,
      },
      {
        label: "Study Abroad ROI",
        description: "Compare international MS & CS tracks with living cost parity",
        href: "/global",
        icon: Globe2,
      },
      {
        label: "Student Workspace",
        description: "Saved courses, comparisons, roadmaps & portfolio plan",
        href: "/workspace",
        icon: LayoutDashboard,
      },
    ],
    footerLink: { label: "Ask our AI Education Mentor", href: "/advisor" },
  },
  {
    id: "resources",
    label: "Resources",
    href: "/resources",
    columns: 1,
    items: [
      {
        label: "Education Guides",
        description: "How to choose between degrees, online tracks & certifications",
        href: "/resources#education-guides",
        icon: BookOpen,
      },
      {
        label: "Admission Guides",
        description: "Application timelines, entrance exams & eligibility checklists",
        href: "/resources#admission-guides",
        icon: GraduationCap,
      },
      {
        label: "Scholarships",
        description: "Merit aid, education loan tips & fee-waiver frameworks",
        href: "/resources#scholarships",
        icon: Award,
      },
      {
        label: "Articles & Insights",
        description: "Data-backed explainers on skills, hiring & accreditation",
        href: "/resources#articles",
        icon: FileText,
      },
      {
        label: "FAQs",
        description: "Answers on VividhEdu data sources, counselling & shortlisting",
        href: "/resources#faqs",
        icon: HelpCircle,
      },
    ],
    footerLink: { label: "Explore all resources & guides", href: "/resources" },
  },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, setIsAuthModalOpen, logout } = useAuth();
  const { compareIds, saved } = useShortlist();
  const { openEnquiry } = useEnquiry();

  const [openMenu, setOpenMenu] = useState<NavGroup["id"] | "account" | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<NavGroup["id"] | null>("explore");
  const navRef = useRef<HTMLElement | null>(null);

  // Close all popovers cleanly on navigation
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  // Close on Escape or outside pointer click
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  const openSearchPalette = () => {
    setOpenMenu(null);
    setMobileOpen(false);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, ctrlKey: true }));
  };

  const activeGroup = NAV_GROUPS.find((g) => g.id === openMenu);
  const userLabel =
    user?.full_name ||
    user?.email?.split("@")[0] ||
    "Account";

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--nav-bg-scrolled)] backdrop-blur-md transition-colors"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Identity */}
        <div className="flex shrink-0 items-center gap-3 xl:gap-4">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white shadow-sm transition-transform group-hover:scale-105">
              <GraduationCap size={19} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="flex flex-col leading-none whitespace-nowrap">
              <span className="text-[15.5px] font-bold tracking-tight t-text">
                {BRAND.name}
              </span>
              <span className="hidden 2xl:block text-[10px] font-medium tracking-wide t-muted">
                Education Marketplace
              </span>
            </span>
          </Link>

          {/* Center-Left Primary Navigation (Desktop) */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 shrink-0">
            {NAV_GROUPS.map((group) => {
              const isOpen = openMenu === group.id;
              const isActive =
                pathname === group.href ||
                (group.href !== "/" && pathname.startsWith(group.href));
              return (
                <div key={group.id} className="relative shrink-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => setOpenMenu(isOpen ? null : group.id)}
                    className={`inline-flex shrink-0 whitespace-nowrap items-center gap-1 rounded-lg px-2 py-2 text-[13px] font-medium transition-colors ${
                      isOpen || isActive
                        ? "bg-[var(--bg-hover)] t-text font-semibold"
                        : "t-muted hover:bg-[var(--bg-hover)] hover:t-text"
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      size={13}
                      aria-hidden="true"
                      className={`shrink-0 transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right: Utilities, Auth & Primary Green Conversion CTAs */}
        <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
          <button
            type="button"
            onClick={openSearchPalette}
            aria-label="Search courses and universities (Ctrl+K)"
            title="Search courses & universities (⌘K)"
            className="inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-xs t-muted hover:t-text hover:border-[var(--border-focus)] transition-colors"
          >
            <Search size={14} aria-hidden="true" />
            <span className="hidden 2xl:inline">Search</span>
            <kbd className="hidden 2xl:inline-flex items-center rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] font-mono t-faint">
              ⌘K
            </kbd>
          </button>

          {compareIds.length > 0 && (
            <Link
              href="/compare"
              className="hidden sm:inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold t-text hover:border-[var(--accent)] transition-colors"
              title="View course comparison"
            >
              <GitCompareArrows size={13} className="t-accent shrink-0" aria-hidden="true" />
              <span>Compare</span>
              <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-white">
                {compareIds.length}
              </span>
            </Link>
          )}

          <div className="hidden sm:block shrink-0">
            <ThemeToggle />
          </div>

          {user ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                aria-expanded={openMenu === "account"}
                onClick={() => setOpenMenu(openMenu === "account" ? null : "account")}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-semibold t-text hover:bg-[var(--bg-hover)] transition-colors"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-dim)] text-[11px] font-bold t-accent">
                  {userLabel.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[100px] truncate">{userLabel}</span>
                <ChevronDown size={13} aria-hidden="true" />
              </button>

              {openMenu === "account" && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-2 shadow-xl z-50"
                >
                  <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
                    <p className="text-xs font-semibold t-text truncate">{userLabel}</p>
                    <p className="text-[11px] t-muted truncate">{user.email}</p>
                  </div>
                  <Link
                    href="/workspace"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium t-text hover:bg-[var(--bg-hover)]"
                  >
                    <LayoutDashboard size={14} className="t-accent" />
                    My Workspace
                  </Link>
                  <Link
                    href="/workspace#saved"
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium t-text hover:bg-[var(--bg-hover)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <BookOpen size={14} />
                      Saved Shortlist
                    </span>
                    {saved.length > 0 && (
                      <span className="rounded-full bg-[var(--bg-chip)] px-1.5 py-0.5 text-[10px] font-semibold">
                        {saved.length}
                      </span>
                    )}
                  </Link>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium t-text hover:bg-[var(--bg-hover)]"
                  >
                    <Settings size={14} />
                    Settings & Appearance
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      logout();
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-lg border-t border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--red)] hover:bg-[var(--bg-hover)]"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                setIsAuthModalOpen(true);
              }}
              className="hidden md:inline-flex h-9 shrink-0 whitespace-nowrap items-center rounded-full border border-[var(--border)] bg-transparent px-3 text-[12.5px] font-semibold t-text hover:bg-[var(--bg-hover)] transition-colors"
            >
              Sign In
            </button>
          )}

          <Link
            href="/onboard"
            className="hidden sm:inline-flex h-9 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border border-[var(--border-focus)] bg-[var(--bg-surface)] px-3 text-[12px] font-semibold t-text hover:border-[var(--accent)] hover:t-accent transition-colors"
            title="Get your personalized 2-minute career & degree report"
          >
            <Sparkles size={13} className="t-accent shrink-0" aria-hidden="true" />
            <span>2-Min Report</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              openEnquiry({
                intent: "advisor_callback",
                source: "navbar_consultation_cta",
                heading: "Book a Free 1-on-1 Consultation",
                subheading: "Talk to an education advisor about course options, fees, and admissions.",
              });
            }}
            className="hidden sm:inline-flex h-9 shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 text-[12.5px] font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] transition-colors"
          >
            <PhoneCall size={13} aria-hidden="true" />
            <span className="hidden 2xl:inline">Book Free Consultation</span>
            <span className="2xl:hidden">Free Consultation</span>
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setMobileOpen((v) => !v);
            }}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] t-text"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Desktop Mega-Menu Dropdown Panel */}
      {activeGroup && (
        <div
          role="menu"
          aria-label={`${activeGroup.label} submenu`}
          className="hidden lg:block border-t border-[var(--border)] bg-[var(--bg-elevated)] shadow-xl"
        >
          <div className="mx-auto max-w-7xl px-6 py-5 lg:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div
                className={`grid flex-1 gap-2 ${
                  activeGroup.columns === 2
                    ? "grid-cols-2 xl:grid-cols-3"
                    : "grid-cols-2"
                }`}
              >
                {activeGroup.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-[var(--bg-hover)]"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] t-accent group-hover:border-[var(--accent)] transition-colors">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[13.5px] font-semibold t-text group-hover:t-accent transition-colors">
                            {item.label}
                          </span>
                          {item.badge && (
                            <span className="rounded-full bg-[var(--accent-dim)] px-2 py-0.5 text-[10px] font-semibold t-accent">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs leading-snug t-muted line-clamp-2">
                          {item.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Right Contextual Highlight Card */}
              <div className="w-full lg:w-72 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider t-accent">
                    Personalised Guidance
                  </p>
                  <p className="mt-1 text-sm font-bold t-text">
                    Need help shortlisting?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed t-muted">
                    Use Career Finder for instant course matches or request transparent advisor help.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {activeGroup.footerLink && (
                    <Link
                      href={activeGroup.footerLink.href}
                      onClick={() => setOpenMenu(null)}
                      className="btn-secondary text-xs py-2 justify-center"
                    >
                      {activeGroup.footerLink.label}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOpenMenu(null);
                      openEnquiry({
                        intent: "advisor_callback",
                        source: `header_${activeGroup.id}`,
                      });
                    }}
                    className="btn-primary text-xs py-2 justify-center"
                  >
                    Talk to an Advisor
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border)] bg-[var(--bg-elevated)] max-h-[calc(100vh-4rem)] overflow-y-auto px-4 pt-4 pb-24 shadow-2xl">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
            <ThemeToggle showLabel />
            <div className="flex items-center gap-2">
              {compareIds.length > 0 && (
                <Link
                  href="/compare"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary text-xs px-3 py-1.5"
                >
                  Compare ({compareIds.length})
                </Link>
              )}
              {user ? (
                <Link
                  href="/workspace"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary text-xs px-3 py-1.5"
                >
                  My Workspace
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="btn-secondary text-xs px-3 py-1.5"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {NAV_GROUPS.map((group) => {
              const expanded = mobileExpanded === group.id;
              return (
                <div key={group.id} className="py-2">
                  <button
                    type="button"
                    onClick={() => setMobileExpanded(expanded ? null : group.id)}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between py-2.5 text-sm font-semibold t-text"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      size={16}
                      className={`transition-transform ${expanded ? "rotate-180" : ""}`}
                    />
                  </button>
                  {expanded && (
                    <div className="grid gap-1 pb-2 pl-2">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.label}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-[13px] t-muted hover:bg-[var(--bg-hover)] hover:t-text"
                          >
                            <Icon size={15} className="t-accent shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 grid gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openEnquiry({
                  intent: "advisor_callback",
                  source: "mobile_nav_drawer",
                  heading: "Book a Free 1-on-1 Consultation",
                  subheading: "Talk to an advisor about shortlisting, fees, and admissions.",
                });
              }}
              className="btn-accent w-full justify-center py-3 text-sm"
            >
              <PhoneCall size={15} />
              Book Free Consultation
            </button>
            <Link
              href="/onboard"
              onClick={() => setMobileOpen(false)}
              className="btn-primary w-full justify-center py-2.5 text-sm font-semibold"
            >
              <Sparkles size={15} />
              Get Your 2-Min Report
            </Link>
            <Link
              href="/marketplace"
              onClick={() => setMobileOpen(false)}
              className="btn-secondary w-full justify-center py-2.5 text-sm"
            >
              Explore All Courses
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
