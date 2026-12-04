"use client";

import { useState, type FormEvent } from "react";

import { CheckIcon } from "@/components/icons";

type CategoryOption = { slug: string; name: string };

type Issue = { path: string; message: string };

type Status = "idle" | "submitting" | "success" | "error";

const inputClass =
  "mt-2 w-full rounded-xl border border-line bg-surface/60 px-4 py-3 text-sm text-paper transition-colors placeholder:text-muted/60 focus:border-accent/60 focus:outline-none";

const labelClass = "font-mono text-[10px] tracking-[0.18em] text-muted uppercase";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-red-400">{message}</p>;
}

export function SubmitForm({ categories }: { categories: CategoryOption[] }) {
  const [mode, setMode] = useState<"form" | "json">("form");
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);

  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState(categories[0]?.slug ?? "");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [note, setNote] = useState("");
  const [tags, setTags] = useState("");
  const [accent, setAccent] = useState("#3b82f6");
  const [submittedBy, setSubmittedBy] = useState("");
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [jsonText, setJsonText] = useState("");

  const issueFor = (path: string) => issues.find((issue) => issue.path === path)?.message;

  function buildSite(): Record<string, unknown> {
    const payload: Record<string, unknown> = {
      name: name.trim(),
      url: url.trim(),
      tagline: tagline.trim(),
      description: description.trim(),
      category,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      accent,
    };
    if (note.trim()) payload.note = note.trim();
    return payload;
  }

  function currentJson(): string {
    if (mode === "json") return jsonText;
    return JSON.stringify({ ...buildSite(), featured: false, addedAt: "<set on review>" }, null, 2);
  }

  async function copyJson() {
    try {
      await navigator.clipboard.writeText(currentJson());
      setServerError(null);
    } catch {
      setServerError("Could not copy to the clipboard.");
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setServerError(null);
    setIssues([]);

    let payload: Record<string, unknown>;
    if (mode === "json") {
      try {
        const parsed = JSON.parse(jsonText) as unknown;
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
          throw new Error("not an object");
        }
        payload = parsed as Record<string, unknown>;
      } catch {
        setStatus("error");
        setServerError("That is not valid JSON. Paste a single JSON object.");
        return;
      }
    } else {
      payload = buildSite();
    }

    if (submittedBy.trim()) payload.submittedBy = submittedBy.trim();
    if (email.trim()) payload.email = email.trim();
    payload.website = honeypot; // honeypot, checked server-side

    setStatus("submitting");
    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { ok: boolean; error?: string; issues?: Issue[] };

      if (!response.ok || !data.ok) {
        setIssues(data.issues ?? []);
        setServerError(data.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }

      setStatus("success");
    } catch {
      setServerError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-accent/40 bg-surface/60 p-8 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-accent/15 text-accent">
          <CheckIcon className="h-6 w-6" />
        </span>
        <h2 className="mt-5 text-xl font-semibold text-paper">Thanks — it is in the queue.</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          A maintainer reviews every submission by hand. If it fits the collection you will see it
          live within a few days.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setStatus("idle");
              setName("");
              setUrl("");
              setTagline("");
              setDescription("");
              setNote("");
              setTags("");
              setJsonText("");
            }}
          >
            Submit another site
          </button>
          <button type="button" className="btn-ghost" onClick={copyJson}>
            Copy JSON
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="inline-flex rounded-full border border-line bg-surface/50 p-1">
        {(["form", "json"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setMode(value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              mode === value ? "bg-accent text-on-accent" : "text-muted hover:text-paper"
            }`}
          >
            {value === "form" ? "Fill the form" : "Paste JSON"}
          </button>
        ))}
      </div>

      {mode === "form" ? (
        <div className="grid gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="name">
                Name
              </label>
              <input
                id="name"
                className={inputClass}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Bruno Simon"
                maxLength={60}
                required
              />
              <FieldError message={issueFor("name")} />
            </div>
            <div>
              <label className={labelClass} htmlFor="url">
                URL
              </label>
              <input
                id="url"
                type="url"
                className={inputClass}
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://example.com/"
                required
              />
              <FieldError message={issueFor("url")} />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="category">
                Category
              </label>
              <select
                id="category"
                className={inputClass}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {categories.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.name}
                  </option>
                ))}
              </select>
              <FieldError message={issueFor("category")} />
            </div>
            <div>
              <label className={labelClass} htmlFor="accent">
                Accent color
              </label>
              <div className="mt-2 flex items-center gap-3">
                <input
                  id="accent"
                  type="color"
                  className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-surface/60"
                  value={accent}
                  onChange={(event) => setAccent(event.target.value)}
                />
                <input
                  aria-label="Accent hex value"
                  className={inputClass.replace("mt-2", "")}
                  value={accent}
                  onChange={(event) => setAccent(event.target.value)}
                  pattern="#[0-9a-fA-F]{6}"
                  maxLength={7}
                />
              </div>
              <FieldError message={issueFor("accent")} />
            </div>
          </div>

          <div>
            <label className={labelClass} htmlFor="tagline">
              Tagline
            </label>
            <input
              id="tagline"
              className={inputClass}
              value={tagline}
              onChange={(event) => setTagline(event.target.value)}
              placeholder="A portfolio you can drive."
              maxLength={90}
              required
            />
            <FieldError message={issueFor("tagline")} />
          </div>

          <div>
            <label className={labelClass} htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              className={`${inputClass} min-h-28 resize-y`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Two clear sentences about what the site is and why it is good. (60–320 characters)"
              maxLength={320}
              required
            />
            <FieldError message={issueFor("description")} />
          </div>

          <div>
            <label className={labelClass} htmlFor="note">
              Curator&apos;s note <span className="normal-case">(optional)</span>
            </label>
            <textarea
              id="note"
              className={`${inputClass} min-h-20 resize-y`}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What to try first, or a detail worth knowing. (20–400 characters)"
              maxLength={400}
            />
            <FieldError message={issueFor("note")} />
          </div>

          <div>
            <label className={labelClass} htmlFor="tags">
              Tags
            </label>
            <input
              id="tags"
              className={inputClass}
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="3d, webgl, portfolio"
            />
            <p className="mt-1.5 text-xs text-muted">
              Comma-separated, 1–6 lowercase kebab-case tags (a-z, 0-9, dashes).
            </p>
            <FieldError message={issueFor("tags")} />
          </div>
        </div>
      ) : (
        <div>
          <label className={labelClass} htmlFor="json">
            Site JSON
          </label>
          <textarea
            id="json"
            className={`${inputClass} min-h-72 resize-y font-mono text-xs leading-relaxed`}
            value={jsonText}
            onChange={(event) => setJsonText(event.target.value)}
            placeholder={`{\n  "name": "Bruno Simon",\n  "url": "https://bruno-simon.com/",\n  "tagline": "A portfolio you can drive.",\n  "description": "…two sentences, 60–320 characters…",\n  "category": "${categories[0]?.slug ?? "design"}",\n  "tags": ["3d", "webgl", "portfolio"],\n  "accent": "#ffd166"\n}`}
          />
          <p className="mt-1.5 text-xs text-muted">
            Paste a single object matching the schema on this page. Unknown fields are ignored.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-line bg-surface/40 p-5">
        <p className={labelClass}>About you (optional)</p>
        <div className="mt-3 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="sr-only" htmlFor="submittedBy">
              Your name
            </label>
            <input
              id="submittedBy"
              className={inputClass.replace("mt-2", "")}
              value={submittedBy}
              onChange={(event) => setSubmittedBy(event.target.value)}
              placeholder="Your name"
              maxLength={80}
            />
          </div>
          <div>
            <label className="sr-only" htmlFor="email">
              Your email
            </label>
            <input
              id="email"
              type="email"
              className={inputClass.replace("mt-2", "")}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com (only if you want a reply)"
              maxLength={200}
            />
          </div>
        </div>
        <p className="mt-3 text-xs text-muted">
          We only use these to credit you or reply. See the{" "}
          <a className="underline hover:text-paper" href="/privacy">
            privacy policy
          </a>
          .
        </p>
      </div>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {serverError ? (
        <p
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-300"
        >
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" disabled={status === "submitting"}>
          {status === "submitting" ? "Sending…" : "Submit for review"}
        </button>
        <button type="button" className="btn-ghost" onClick={copyJson}>
          Copy as JSON
        </button>
      </div>
    </form>
  );
}
