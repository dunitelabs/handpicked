import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRightIcon, CheckIcon, GitHubIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { siteConfig } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contribute a site",
  description:
    "Add a site to Handpicked with a pull request. One JSON file, a short description, and a preview image. Here is the full guide.",
  path: "/contribute",
});

const fields = [
  { name: "name", required: true, notes: "The site's display name, 2–60 characters." },
  { name: "url", required: true, notes: "A valid https:// URL. HTTP links are rejected." },
  {
    name: "tagline",
    required: true,
    notes: "One line, 8–90 characters. No trailing period needed.",
  },
  {
    name: "description",
    required: true,
    notes: "60–320 characters. Two clear sentences about what the site is and why it is good.",
  },
  {
    name: "note",
    required: false,
    notes: "20–400 characters. A curator's tip: what to try first, or a detail worth knowing.",
  },
  { name: "category", required: true, notes: "One slug from content/categories.json." },
  { name: "tags", required: true, notes: "1–6 lowercase kebab-case tags, no duplicates." },
  { name: "featured", required: false, notes: "boolean. Leave false unless a maintainer asks." },
  { name: "addedAt", required: true, notes: "The date you add it, in YYYY-MM-DD format." },
  { name: "accent", required: true, notes: "A 6-digit hex color used for the card's glow." },
  {
    name: "preview",
    required: false,
    notes:
      "Optional. A local /previews/name.jpg or https:// URL; overrides the slug-matched image.",
  },
];

const example = `{
  "name": "Bruno Simon",
  "url": "https://bruno-simon.com/",
  "tagline": "A portfolio you can drive.",
  "description": "Bruno Simon's portfolio drops you into a tiny 3D world where you steer a toy car across hills, ramps, and playful obstacles. It remains one of the most ambitious WebGL sites ever built.",
  "note": "Turn the sound on and take the scenic route.",
  "category": "design",
  "tags": ["3d", "webgl", "portfolio"],
  "featured": false,
  "addedAt": "2026-12-03",
  "accent": "#ffd166"
}`;

export default function ContributePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Contribute a site",
    url: `${siteConfig.url}/contribute`,
    description:
      "How to add a site to Handpicked with a pull request, including the JSON schema and review checklist.",
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
  };

  return (
    <div className="container-page py-16 sm:py-20">
      <JsonLd data={jsonLd} />

      <header className="max-w-3xl">
        <p className="eyebrow">Contribute</p>
        <h1 className="display-title mt-6 text-5xl sm:text-7xl">
          Add a site in one <em className="italic-display text-accent">pull request</em>.
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">
          The collection is open source and content-first. If you can write a short, honest
          description and find a site that deserves more attention, you can add it.
        </p>
        <p className="mt-6 text-sm text-muted">
          Prefer not to write JSON?{" "}
          <Link href="/submit" className="font-medium text-accent hover:text-accent-soft">
            Use the submission form
          </Link>{" "}
          instead — no GitHub account needed.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href={siteConfig.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <GitHubIcon className="h-4 w-4" />
            Open the repository
          </a>
          <a
            href={`${siteConfig.repo}/blob/main/CONTRIBUTING.md`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost"
          >
            Read the contributing guide
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="prose-page max-w-2xl">
          <h2>The short version</h2>
          <ol>
            <li>
              Fork the repository and create a branch, for example <code>add/my-site</code>.
            </li>
            <li>
              Add one JSON file at <code>content/sites/&lt;slug&gt;.json</code>. The file name is
              the URL slug, so <code>the-pudding.json</code> becomes <code>/sites/the-pudding</code>
              .
            </li>
            <li>
              Run <code>pnpm install</code>, then <code>pnpm validate</code> and{" "}
              <code>pnpm dev</code>. Check the card and the detail page locally.
            </li>
            <li>Open a pull request. Fill in the template and link the site you added.</li>
          </ol>

          <h2>The file</h2>
          <p>
            Copy an existing entry or run <code>pnpm new</code> to generate a file interactively.
            Here is a complete example:
          </p>
          <pre>
            <code>{example}</code>
          </pre>

          <h2>Field reference</h2>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              What we look for
            </h2>
            <ul className="mt-4 space-y-3">
              {[
                "It does something distinctive with the browser.",
                "The description is specific, not marketing copy.",
                "The link is alive and the site is safe to visit.",
                "The category and tags actually fit.",
              ].map((item) => (
                <li key={item} className="flex gap-2.5 text-sm text-muted">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              What gets closed
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li>Paid placements, affiliate links, and SEO spam.</li>
              <li>Content farms, scrapers, and AI-generated filler.</li>
              <li>Malware, phishing, or anything unsafe to open.</li>
              <li>Duplicate entries, or links that no longer resolve.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-surface/50 p-6">
            <h2 className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Commands
            </h2>
            <pre className="mt-4 overflow-x-auto rounded-lg border border-line bg-ink-soft p-4 font-mono text-xs leading-relaxed text-paper/85">
              <code>{`pnpm install
pnpm new
pnpm validate
pnpm dev`}</code>
            </pre>
          </div>
        </aside>
      </div>

      <section className="mt-6 max-w-4xl">
        <div className="overflow-hidden rounded-2xl border border-line">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="bg-surface/70">
                <th className="px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                  Field
                </th>
                <th className="px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                  Required
                </th>
                <th className="px-5 py-3 font-mono text-[10px] tracking-[0.16em] text-muted uppercase">
                  Notes
                </th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field) => (
                <tr key={field.name} className="border-t border-line/70 align-top">
                  <td className="px-5 py-3.5 font-mono text-xs text-paper">{field.name}</td>
                  <td className="px-5 py-3.5 text-xs text-muted">
                    {field.required ? "Yes" : "No"}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-muted">{field.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="prose-page mt-16 max-w-2xl">
        <h2>Preview image</h2>
        <p>
          Add a 4:3 image named after the site in <code>public/previews/</code> — for example{" "}
          <code>public/previews/my-site.jpg</code> — and it is matched to{" "}
          <code>content/sites/my-site.json</code> automatically. A site without an image shows a
          typographic monogram, so nothing looks broken. To use another file name or a remote URL,
          set the optional <code>preview</code> field instead.
        </p>

        <h2>Review</h2>
        <p>
          A maintainer will check the link, read the description, and make sure the entry fits the
          collection. Expect small copy edits. The goal is a list that stays useful, not a list that
          grows fastest.
        </p>
      </section>

      <section className="mt-16 flex flex-col gap-6 rounded-[2rem] border border-line bg-surface/50 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
        <div>
          <h2 className="display-title text-3xl sm:text-4xl">Ready when you are.</h2>
          <p className="mt-3 text-sm text-muted">
            If you are unsure, open an issue first. A link and a sentence is enough to start.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={`${siteConfig.repo}/issues/new?template=add-site.yml`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Suggest a site
            <ArrowUpRightIcon className="h-3.5 w-3.5" />
          </a>
          <Link href="/submit" className="btn-ghost">
            Use the form
          </Link>
        </div>
      </section>
    </div>
  );
}
