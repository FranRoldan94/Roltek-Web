import type { Dictionary } from "@/i18n/dictionaries/en";
import { guidePath } from "@/lib/guide";

export type NavKey = keyof Dictionary["nav"];

/** Paths are locale-relative; `localizePath` adds the prefix. */
export const mainNav: { key: NavKey; href: string }[] = [
  { key: "projects", href: "/projects" },
  { key: "guide", href: guidePath },
  { key: "about", href: "/about" },
  { key: "contact", href: "/contact" },
];

export const footerNav: { key: NavKey | "privacy" | "legal"; href: string }[] = [
  { key: "home", href: "/" },
  { key: "guide", href: guidePath },
  { key: "projects", href: "/projects" },
  { key: "about", href: "/about" },
  { key: "blog", href: "/blog" },
  { key: "contact", href: "/contact" },
  { key: "privacy", href: "/privacy" },
  { key: "legal", href: "/legal" },
];
