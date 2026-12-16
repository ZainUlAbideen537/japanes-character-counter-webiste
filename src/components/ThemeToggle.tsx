"use client";

import { useState } from "react";

/**
 * Dark mode toggle. Light Sakura theme is the default (PRD section 9).
 * The preference is kept only for this visit — nothing is stored.
 */
export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-bold text-sakura-primary hover:bg-sakura-soft sm:text-base"
    >
      {dark ? "明るい表示" : "暗い表示"}
    </button>
  );
}
