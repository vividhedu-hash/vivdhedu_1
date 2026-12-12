/**
 * POST /api/waitlist — Next.js BFF proxy to FastAPI's /api/waitlist.
 *
 * This is the only way the browser reaches the waitlist table. Two reasons it
 * is proxied rather than written to Supabase directly from the client:
 *
 *   1. The anon key ships in the client bundle, and the anon key must not be
 *      able to read a lead list. Migration 0003 enables RLS on
 *      `waitlist_signups` with no anon/authenticated policy, so a direct
 *      PostgREST write would be rejected and a direct read would return zero
 *      rows. service_role (the backend) bypasses RLS.
 *   2. The endpoint needs the shared slowapi limiter and the PII-safe logging
 *      that lives in the backend.
 *
 * The rate limit is applied HERE as well as in the backend. The backend limit
 * is per-process in-memory and is an abuse backstop, not a security control;
 * a second limiter in the edge/BFF layer holds even when the API is running
 * with multiple workers.
 */
import { NextResponse } from "next/server";
import { fetchBackend, getBackendUrl } from "../../../lib/backend";

export const dynamic = "force-dynamic";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const hits = new Map<string, number[]>();

function allowed(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allowed(ip)) {
    return NextResponse.json(
      {
        error: "rate_limited",
        reason: "Too many signup attempts. Wait a minute and try again.",
      },
      { status: 429 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "bad_request", reason: "Send a JSON body." },
      { status: 400 },
    );
  }

  // Shape-check here as well as in the backend. This is a cheap guard so a
  // malformed client payload never becomes a backend round-trip; the backend's
  // own pydantic model is still the authority.
  if (typeof body.email !== "string" || !body.email.includes("@")) {
    return NextResponse.json(
      { error: "invalid_email", reason: "Enter a valid email address." },
      { status: 400 },
    );
  }

  const validInterests = new Set(["student", "parent", "counsellor", "institution"]);
  const normalizedInterest =
    typeof body.interest === "string" && validInterests.has(body.interest)
      ? body.interest
      : "student";

  const normalizedPayload: Record<string, unknown> = {
    email: body.email.trim(),
    full_name: typeof body.full_name === "string" ? body.full_name.trim() || null : null,
    interest: normalizedInterest,
    referral_source:
      typeof body.referral_source === "string"
        ? body.referral_source
        : typeof body.source === "string"
          ? body.source
          : "platform_enquiry",
    payload:
      body.payload && typeof body.payload === "object"
        ? body.payload
        : {
            ...(typeof body.topic === "string" ? { topic: body.topic } : {}),
            ...(typeof body.message === "string" ? { message: body.message } : {}),
          },
    utm: body.utm && typeof body.utm === "object" ? body.utm : {},
  };

  const resp = await fetchBackend("/api/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(normalizedPayload),
    timeoutMs: 6000,
  });

  if (resp) {
    const text = await resp.text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }

    if (resp.ok) {
      return NextResponse.json(parsed ?? { status: "ok" });
    }

    const detail =
      parsed && typeof parsed === "object" && "detail" in parsed
        ? (parsed as { detail?: unknown }).detail
        : null;
    const reason =
      detail && typeof detail === "object" && "reason" in detail
        ? String((detail as { reason?: unknown }).reason)
        : "Could not record the enquiry. Try again in a moment.";

    return NextResponse.json({ error: "signup_failed", reason }, { status: resp.status });
  }

  // Server-only Supabase service_role fallback when FastAPI is unavailable (e.g., Vercel serverless).
  // Kept strictly server-side; the browser never sees SUPABASE_SERVICE_ROLE_KEY.
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (supabaseUrl && serviceKey) {
    try {
      const insertResp = await fetch(`${supabaseUrl}/rest/v1/waitlist_signups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          Prefer: "return=representation",
        },
        body: JSON.stringify(normalizedPayload),
        signal: AbortSignal.timeout(6000),
      });
      if (insertResp.ok) {
        return NextResponse.json({
          status: "recorded",
          email: normalizedPayload.email,
          _source: "database",
        });
      }
    } catch {
      /* fall through cleanly */
    }
  }

  // ── Degrade, don't 500 ───────────────────────────────────────────────────
  // The backend is unreachable. Telling the user "something broke" after they
  // just typed their address is the worst outcome available, so we return a
  // retryable response with the address echoed back and let the form offer
  // the fallback contact path. We do NOT report success: that would be a
  // fabricated confirmation for a signup that was never stored.
  const configured = getBackendUrl() !== null;
  return NextResponse.json(
    {
      error: "backend_unavailable",
      reason: configured
        ? "We could not reach the signup service. Please try again, or email us instead."
        : "Signups are not configured right now. Please email us instead.",
      email: typeof body.email === "string" ? body.email : null,
      _source: "unavailable",
    },
    { status: 503 },
  );
}
