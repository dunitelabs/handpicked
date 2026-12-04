import { NextResponse } from "next/server";

import { getCategories } from "@/lib/sites";
import { deliverSubmission, SubmissionSchema } from "@/lib/submission";

/**
 * Receives a site submission, validates it against the same schema used for
 * `content/sites/`, and forwards it to the configured destination.
 */

/** Best-effort in-memory rate limit. Fine for a single instance; swap for a
 * shared store (Upstash, etc.) if you run many instances. */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ ok: false, error: "Invalid submission." }, { status: 400 });
  }

  // Honeypot: real users never fill this. Accept silently so bots think it worked.
  const honeypot = (body as Record<string, unknown>).website;
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions from this connection. Please try again shortly." },
      { status: 429 },
    );
  }

  const parsed = SubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please fix the highlighted fields.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 422 },
    );
  }

  const categorySlugs = getCategories().map((category) => category.slug);
  if (!categorySlugs.includes(parsed.data.category)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please fix the highlighted fields.",
        issues: [{ path: "category", message: "Choose a category from the list." }],
      },
      { status: 422 },
    );
  }

  const result = await deliverSubmission(parsed.data);
  if (!result.ok) {
    const status = result.reason === "unconfigured" ? 503 : 502;
    const error =
      result.reason === "unconfigured"
        ? "Submissions are not configured on this deployment yet."
        : "We could not deliver your submission. Please try again.";
    console.error("[submit] delivery failed:", result.reason, result.detail ?? "");
    return NextResponse.json({ ok: false, error }, { status });
  }

  return NextResponse.json({ ok: true, via: result.via });
}
