"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { Menu, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { isActivePath, type NavItem } from "./nav-links";
import { LanguageSwitcher } from "./language-switcher";

type MobileMenuProps = {
  items: NavItem[];
  locale: Locale;
  labels: { open: string; close: string; nav: string; language: string };
};

export function MobileMenu({ items, locale, labels }: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const Icon = open ? X : Menu;

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((value) => !value)}
        className="-mr-3 inline-flex size-11 items-center justify-center text-fg"
      >
        <Icon className="size-5" aria-hidden="true" />
      </button>

      {/*
        The header's backdrop-filter makes it the containing block for fixed
        children: the panel needs an explicit height, and its own backdrop blur
        would see nothing behind it, so the background is opaque.
      */}
      <div
        id={panelId}
        hidden={!open}
        className="fixed inset-x-0 top-14 z-40 h-[calc(100dvh-3.5rem)] overflow-y-auto bg-bg"
      >
        <nav aria-label={labels.nav} className="container-site pt-6">
          <ul>
            {items.map((item, i) => (
              <li
                key={item.href}
                className="animate-rise"
                style={{ "--delay": `${i * 50}ms` } as CSSProperties}
              >
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                  className="block py-3 text-3xl font-semibold tracking-tight aria-[current=page]:text-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <LanguageSwitcher current={locale} label={labels.language} className="mt-8 flex" />
        </nav>
      </div>
    </div>
  );
}
