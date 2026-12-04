import { z } from "zod";

import { SiteSchema } from "./schema";

/**
 * A site submission.
 *
 * It mirrors the site content schema so an accepted submission can be dropped
 * straight into `content/sites/`, but omits the fields the maintainer owns
 * (`addedAt`, `featured`) and adds optional submitter details.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SubmissionSchema = SiteSchema.omit({ addedAt: true, featured: true }).extend({
  submittedBy: z.string().trim().max(80).optional(),
  email: z.string().trim().regex(EMAIL_RE, "Enter a valid email address").max(200).optional(),
});

export type Submission = z.infer<typeof SubmissionSchema>;

/** Where a submission was delivered, for logging and the API response. */
export type DeliveryResult =
  | { ok: true; via: "webhook" | "email" | "dev" }
  | { ok: false; reason: "unconfigured" | "failed"; detail?: string };

const DATE = new Date().toISOString().slice(0, 10);

function suggestSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

/**
 * Renders the final, ready-to-save JSON file plus the submitter's note. This is
 * what lands in the maintainer's inbox or webhook, so it is formatted to be
 * copied directly into `content/sites/<slug>.json`.
 */
export function renderSubmission(submission: Submission): string {
  const { submittedBy, email, ...site } = submission;
  const file = {
    ...site,
    featured: false,
    addedAt: DATE,
  };

  const lines = [
    `New site submission: ${submission.name}`,
    `Suggested slug: ${suggestSlug(submission.name)}`,
    "",
    "— content/sites/" + suggestSlug(submission.name) + ".json —",
    JSON.stringify(file, null, 2),
    "",
    "— raw submission —",
    JSON.stringify(submission, null, 2),
  ];

  if (submittedBy || email) {
    lines.push("", `Submitted by: ${submittedBy ?? "(no name)"}${email ? ` <${email}>` : ""}`);
  }

  return lines.join("\n");
}

/**
 * Delivers a submission to the first configured destination:
 *   1. SUBMISSION_WEBHOOK_URL — POST the JSON (Slack, Discord, Zapier, a bot…)
 *   2. RESEND_API_KEY + SUBMISSION_EMAIL — email it via Resend
 *   3. development only — log it to the server console
 *
 * Everything here is server-only; no submission data is ever bundled client-side.
 */
export async function deliverSubmission(submission: Submission): Promise<DeliveryResult> {
  const webhook = process.env.SUBMISSION_WEBHOOK_URL?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.SUBMISSION_EMAIL?.trim();
  const from = process.env.RESEND_FROM?.trim() || "Handpicked <onboarding@resend.dev>";
  const payload = {
    type: "site-submission",
    receivedAt: new Date().toISOString(),
    submission,
  };

  if (webhook) {
    try {
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        return { ok: false, reason: "failed", detail: `Webhook responded ${response.status}` };
      }
      return { ok: true, via: "webhook" };
    } catch (error) {
      return {
        ok: false,
        reason: "failed",
        detail: error instanceof Error ? error.message : "Webhook request failed",
      };
    }
  }

  if (resendKey && to) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${resendKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from,
          to,
          subject: `New site submission: ${submission.name}`,
          text: renderSubmission(submission),
        }),
      });
      if (!response.ok) {
        return {
          ok: false,
          reason: "failed",
          detail: `Email provider responded ${response.status}`,
        };
      }
      return { ok: true, via: "email" };
    } catch (error) {
      return {
        ok: false,
        reason: "failed",
        detail: error instanceof Error ? error.message : "Email request failed",
      };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(
      "[submit] No destination configured. Submission received:\n" + renderSubmission(submission),
    );
    return { ok: true, via: "dev" };
  }

  return { ok: false, reason: "unconfigured" };
}
