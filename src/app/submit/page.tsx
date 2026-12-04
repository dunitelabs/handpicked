import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRightIcon, CheckIcon } from "@/components/icons";
import { SubmitForm } from "@/components/submit-form";
import { legalConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { getCategories } from "@/lib/sites";

export const metadata: Metadata = pageMetadata({
  title: "Submit a site",
  description:
    "Suggest a website for Handpicked. Fill the form or paste JSON — a maintainer reviews every submission by hand.",
  path: "/submit",
});

const checks = [
  "It does something distinctive with the browser.",
  "The description is specific, not marketing copy.",
  "The link is alive and safe to visit.",
  "The category and tags actually fit.",
];

export default function SubmitPage() {
  const categories = getCategories().map((category) => ({
    slug: category.slug,
    name: category.name,
  }));

  return (
    <div className="container-page py-16 sm:py-20">
      <header className="max-w-3xl">
        <p className="eyebrow">Submit</p>
        <h1 className="display-title mt-6 text-5xl sm:text-7xl">
          Send us a site worth <em className="italic-display text-accent">keeping</em>.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
          Fill in the form, or paste a site JSON object if you prefer. Either way it is validated
          the moment you send it, and a maintainer reviews it by hand before it goes live.
        </p>
        <p className="mt-4 text-sm text-muted">
          Prefer Git?{" "}
          <Link href="/contribute" className="font-medium text-accent hover:text-accent-soft">
            Contribute with a pull request
          </Link>{" "}
          instead.
        </p>
      </header>

      <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
        <div className="rounded-3xl border border-line bg-surface/30 p-6 sm:p-8">
          <SubmitForm categories={categories} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              What we look for
            </h2>
            <ul className="mt-4 space-y-3">
              {checks.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm text-muted">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              How it works
            </h2>
            <ol className="mt-4 space-y-3 text-sm text-muted">
              <li>
                <span className="font-mono text-xs text-paper">1.</span> You send the details — the
                JSON is validated against our schema.
              </li>
              <li>
                <span className="font-mono text-xs text-paper">2.</span> We check the link, read the
                description, and tidy the copy.
              </li>
              <li>
                <span className="font-mono text-xs text-paper">3.</span> We set the date and feature
                flag, and it ships with the next deploy.
              </li>
            </ol>
          </div>

          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Removal requests
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Own a site that is listed and want it changed or removed? Email{" "}
              <a
                className="text-accent hover:text-accent-soft"
                href={`mailto:${legalConfig.contactEmail}?subject=Listing%20removal%20request`}
              >
                {legalConfig.contactEmail}
              </a>{" "}
              and it will be handled, free of charge.
            </p>
            <Link
              href="/legal"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-soft"
            >
              Content policy
              <ArrowUpRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
