/**
 * Brand positioning — shared copy constants so landing pages, metadata,
 * tool hubs, and footers present a cohesive education marketplace voice.
 */

export const POSITIONING = {
  product: "VividhEdu",
  uspName: "Intelligent Education Marketplace",
  tagline: "Discover the right course. Compare your options. Build your future.",
  headlineLead: "Find the right course.",
  headlineAccent: "Build the future you want.",
  dek: "Explore universities, compare courses, discover career opportunities and find an education pathway that actually fits your ambitions.",
  oneSentence:
    "An intelligent education marketplace that brings together course discovery, institutional profiles, personalised recommendations, career pathways and transparent comparison tools.",
  analog:
    "Course discovery first, institutional transparency second, and personalised analytical decision tools working underneath to back every step.",
} as const;

export const USP_PILLARS = [
  {
    id: "discovery",
    title: "Smarter Course Discovery",
    body: "Browse undergraduate, postgraduate, online degrees, certifications, and executive courses filtered by budget, duration, mode, and specialisation.",
  },
  {
    id: "comparison",
    title: "Transparent Comparisons",
    body: "Evaluate fees, curriculum structures, eligibility criteria, institutional credentials, and verified outcomes side by side.",
  },
  {
    id: "intelligence",
    title: "Personalised Career & ROI Guidance",
    body: "Connect your academic profile and career goals with proprietary career-matching, affordability checks, and AI-era industry insights.",
  },
] as const;

export const COMPETITIVE_CONTRAST = [
  {
    dimension: "Starting point",
    others: "Brochure-first listings or paid ranking placements",
    us: "Course and career discovery tailored to your goals, eligibility, and budget",
  },
  {
    dimension: "Fee & outcome clarity",
    others: "Selective highlights and unverified placement averages",
    us: "Full tuition structure, financing estimates, and verified outcome bounds where measured",
  },
  {
    dimension: "Personalisation",
    others: "Static filters by city or exam only",
    us: "Adaptive Career Finder, Skill Gap Matcher, and side-by-side comparison workspace",
  },
  {
    dimension: "Future readiness",
    others: "Generic articles about changing industries",
    us: "Role-level AI career resilience and skill pathway context linked directly to courses",
  },
  {
    dimension: "Next steps",
    others: "Opaque lead forms or dead-end calculators",
    us: "Transparent enquiry and advisor support tailored to the courses on your shortlist",
  },
] as const;
