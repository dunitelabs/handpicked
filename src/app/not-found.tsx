import Link from "next/link";

import { ArrowRightIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[65vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display-title mt-6 text-6xl sm:text-8xl">
        Lost in the <em className="italic-display text-accent">void</em>.
      </h1>
      <p className="mt-5 max-w-md leading-relaxed text-muted">
        This page does not exist, but the collection is full of better places to be.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/#browse" className="btn-primary">
          Browse all sites
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <Link href="/" className="btn-ghost">
          Back home
        </Link>
      </div>
    </div>
  );
}
