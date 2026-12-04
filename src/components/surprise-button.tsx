"use client";

import { useRouter } from "next/navigation";

/**
 * Jumps to a random site from the collection. The slug list is passed from the
 * server so the button stays a lightweight client island.
 */
export function SurpriseButton({
  slugs,
  className,
  children,
}: {
  slugs: string[];
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        if (slugs.length === 0) {
          return;
        }
        const slug = slugs[Math.floor(Math.random() * slugs.length)];
        router.push(`/sites/${slug}`);
      }}
    >
      {children}
    </button>
  );
}
