"use client";

import { useEffect } from "react";

import { MoonIcon, SunIcon } from "@/components/icons";
import { THEME_STORAGE_KEY } from "@/lib/theme";

/**
 * The toggle is driven entirely by the `[data-theme]` attribute (see the
 * `.theme-toggle` rules in globals.css) so the server HTML and the first client
 * render match — there is nothing to hydrate around. It only follows the OS
 * live while the visitor has not made an explicit choice.
 */
export function ThemeToggle({ className }: { className?: string }) {
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      if (localStorage.getItem(THEME_STORAGE_KEY)) {
        return;
      }
      const next = media.matches ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      document.documentElement.style.colorScheme = next;
    };
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return (
    <button
      type="button"
      className={`icon-button theme-toggle ${className ?? ""}`}
      aria-label="Toggle colour theme"
      title="Toggle colour theme"
      onClick={() => {
        const root = document.documentElement;
        const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        root.setAttribute("data-theme", next);
        root.style.colorScheme = next;
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          // Private mode — the choice just will not persist.
        }
      }}
    >
      <SunIcon className="theme-icon-light h-4 w-4" />
      <MoonIcon className="theme-icon-dark h-4 w-4" />
    </button>
  );
}
