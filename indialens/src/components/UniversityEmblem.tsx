"use client";

import React from "react";

const LOGO_MANIFEST: Record<string, string> = {
  iim: "/logos/iim.png",
  iimb: "/logos/iimb.png",
  iimc: "/logos/iimc.png",
  nlsiu: "/logos/nlsiu.png",
  iitm: "/logos/iitm.png",
  iitd: "/logos/iitd.png",
  iitb: "/logos/iitb.png",
  cmc: "/logos/cmc.png",
  nalsar: "/logos/nalsar.jpg",
  jipmer: "/logos/jipmer.png",
  iitkgp: "/logos/iitkgp.png",
  iitr: "/logos/iitr.png",
  iitg: "/logos/iitg.png",
  loyola: "/logos/loyola.png",
  jadavpur: "/logos/jadavpur.png",
  vit: "/logos/vit.png",
  ceg: "/logos/ceg.png",
  st: "/logos/st.png",
  sibm: "/logos/sibm.png",
  srm: "/logos/srm.png",
  nmims: "/logos/nmims.png",
  bits: "/logos/bits.png",
  cu: "/logos/cu.png",
  dtu: "/logos/dtu.png",
  amity: "/logos/amity.png",
  ashoka: "/logos/ashoka.png",
  iiith: "/logos/iiith.png",
  christ: "/logos/christ.png",
  manipal: "/logos/manipal.png",
  psg: "/logos/psg.png",
  google: "/logos/google.png",
  aws: "/logos/aws.png",
  microsoft: "/logos/microsoft.png",
  coursera: "/logos/coursera.png",
  nid: "/logos/nid.png",
  nift: "/logos/nift.png",
  nitt: "/logos/nitt.png",
  fms: "/logos/fms.png",
  deeplearning: "/logos/deeplearning.png",
  cfa: "/logos/cfa.png",
  thapar: "/logos/thapar.png",
};

const WIDE_WORDMARK_KEYS = new Set([
  "iim",
  "iitb",
  "iitkgp",
  "iitr",
  "iitg",
  "jadavpur",
  "vit",
  "ashoka",
  "iiith",
  "christ",
  "manipal",
  "psg",
  "google",
  "microsoft",
  "coursera",
]);

const NAME_TO_KEY: Array<[RegExp, string]> = [
  [/IIT\s*Bombay|Indian\s*Institute\s*of\s*Technology\s*Bombay/i, "iitb"],
  [/IIT\s*Delhi|Indian\s*Institute\s*of\s*Technology\s*Delhi/i, "iitd"],
  [/IIT\s*Madras|Indian\s*Institute\s*of\s*Technology\s*Madras/i, "iitm"],
  [/IIT\s*Kharagpur|Indian\s*Institute\s*of\s*Technology\s*Kharagpur/i, "iitkgp"],
  [/IIT\s*Roorkee|Indian\s*Institute\s*of\s*Technology\s*Roorkee/i, "iitr"],
  [/IIT\s*Guwahati|Indian\s*Institute\s*of\s*Technology\s*Guwahati/i, "iitg"],
  [/IIM\s*Ahmedabad|Indian\s*Institute\s*of\s*Management\s*Ahmedabad/i, "iim"],
  [/IIM\s*Bangalore|Indian\s*Institute\s*of\s*Management\s*Bangalore/i, "iimb"],
  [/IIM\s*Calcutta|Indian\s*Institute\s*of\s*Management\s*Calcutta/i, "iimc"],
  [/BITS\s*Pilani|Birla\s*Institute\s*of\s*Technology/i, "bits"],
  [/NLSIU|National\s*Law\s*School/i, "nlsiu"],
  [/NALSAR/i, "nalsar"],
  [/JIPMER/i, "jipmer"],
  [/National\s*Institute\s*of\s*Design|\bNID\b/i, "nid"],
  [/National\s*Institute\s*of\s*Fashion|\bNIFT\b/i, "nift"],
  [/Christian\s*Medical|\bCMC\b/i, "cmc"],
  [/NIT\s*Trichy|Tiruchirappalli/i, "nitt"],
  [/FMS|Faculty\s*of\s*Management\s*Studies/i, "fms"],
  [/Jadavpur/i, "jadavpur"],
  [/VIT|Vellore\s*Institute/i, "vit"],
  [/Guindy|Anna\s*University/i, "ceg"],
  [/St\.?\s*Stephen/i, "st"],
  [/Symbiosis|SIBM/i, "sibm"],
  [/\bSRM\b/i, "srm"],
  [/Thapar/i, "thapar"],
  [/NMIMS/i, "nmims"],
  [/Chandigarh\s*University/i, "cu"],
  [/Delhi\s*Technological/i, "dtu"],
  [/Amity/i, "amity"],
  [/Ashoka/i, "ashoka"],
  [/IIIT.*Hyderabad|International\s*Institute\s*of\s*Information\s*Technology/i, "iiith"],
  [/Christ\s*University/i, "christ"],
  [/Manipal\s*Academy|Manipal\s*Institute/i, "manipal"],
  [/PSG\s*College/i, "psg"],
  [/Loyola/i, "loyola"],
  [/DeepLearning/i, "deeplearning"],
  [/Google/i, "google"],
  [/AWS|Amazon\s*Web\s*Services/i, "aws"],
  [/Microsoft/i, "microsoft"],
  [/Coursera/i, "coursera"],
  [/\bCFA\b/i, "cfa"],
];

const KNOWN_MONOGRAMS: Array<[RegExp, string]> = [
  [/AIIMS|All\s*India\s*Institute\s*of\s*Medical\s*Sciences/i, "AIIMS"],
  [/IIT\s*Bombay|Indian\s*Institute\s*of\s*Technology\s*Bombay/i, "IITB"],
  [/IIT\s*Delhi|Indian\s*Institute\s*of\s*Technology\s*Delhi/i, "IITD"],
  [/IIT\s*Madras|Indian\s*Institute\s*of\s*Technology\s*Madras/i, "IITM"],
  [/IIM\s*Ahmedabad|Indian\s*Institute\s*of\s*Management\s*Ahmedabad/i, "IIMA"],
  [/IIM\s*Bangalore|Indian\s*Institute\s*of\s*Management\s*Bangalore/i, "IIMB"],
  [/IIM\s*Calcutta|Indian\s*Institute\s*of\s*Management\s*Calcutta/i, "IIMC"],
  [/SRCC|Shri\s*Ram\s*College/i, "SRCC"],
  [/NLSIU|National\s*Law\s*School/i, "NLSIU"],
  [/XLRI/i, "XLRI"],
  [/Kasturba\s*Medical|KMC/i, "KMC"],
];

function resolveLogoKey(id?: string | null, name?: string): string | null {
  if (name) {
    for (const [pattern, key] of NAME_TO_KEY) {
      if (pattern.test(name) && LOGO_MANIFEST[key]) {
        return key;
      }
    }
  }
  if (id) {
    const cleanId = id.toLowerCase().trim();
    if (LOGO_MANIFEST[cleanId]) return cleanId;
  }
  return null;
}

export function resolveInstitutionLogo(id?: string | null, name?: string): string | null {
  const key = resolveLogoKey(id, name);
  return key ? LOGO_MANIFEST[key] : null;
}

function extractMonogram(name: string): string {
  for (const [pattern, code] of KNOWN_MONOGRAMS) {
    if (pattern.test(name)) return code;
  }
  const cleanWords = name
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0 && !/^(of|and|the|for|in|at|institute|university)$/i.test(w));

  return cleanWords.length >= 2
    ? (cleanWords[0][0] + cleanWords[1][0] + (cleanWords[2]?.[0] ?? "")).toUpperCase().slice(0, 4)
    : (cleanWords[0] || name || "VE").toUpperCase().slice(0, 4);
}

/**
 * Renders the verified institutional or course-provider logo when available,
 * with a crisp typographic monogram fallback when no official mark exists.
 */
export function UniversityEmblem({
  id,
  name,
  size = "md",
  variant = "square",
  className = "",
}: {
  id?: string | null;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "square" | "showcase";
  className?: string;
}) {
  const logoKey = resolveLogoKey(id, name);
  const logoSrc = logoKey ? LOGO_MANIFEST[logoKey] : null;
  const isWideWordmark = logoKey ? WIDE_WORDMARK_KEYS.has(logoKey) : false;
  const code = extractMonogram(name);

  if (variant === "showcase") {
    return (
      <div
        className={`flex h-16 w-full items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2 overflow-hidden ${className}`}
      >
        {logoSrc ? (
          <img
            src={logoSrc}
            alt={`${name} official logo`}
            loading="lazy"
            className="max-h-12 max-w-[160px] w-auto object-contain"
          />
        ) : (
          <span className="font-mono text-base font-extrabold tracking-tight text-[#1D1D1F]">
            {code}
          </span>
        )}
      </div>
    );
  }

  const dims =
    size === "sm"
      ? isWideWordmark && logoSrc
        ? "h-10 w-16 text-[10px] rounded-xl px-2 py-1"
        : "h-10 w-10 text-[10px] rounded-xl p-1"
      : size === "md"
      ? "h-12 w-12 text-[11px] rounded-xl p-1.5"
      : size === "lg"
      ? "h-14 w-14 text-xs rounded-2xl p-1.5"
      : "h-16 w-16 text-sm rounded-2xl p-2";

  if (logoSrc) {
    return (
      <div
        className={`inline-flex shrink-0 items-center justify-center border border-[var(--border)] bg-white overflow-hidden shadow-2xs ${dims} ${className}`}
        title={name}
      >
        <img
          src={logoSrc}
          alt={`${name} logo`}
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center border border-[var(--border)] bg-[var(--bg-surface)] font-mono font-bold tracking-tight t-text select-none ${dims} ${className}`}
      aria-label={`${name} monogram`}
      title={name}
    >
      {code}
    </div>
  );
}
