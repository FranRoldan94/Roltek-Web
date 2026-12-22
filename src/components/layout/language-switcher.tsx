"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeCookie, locales, type Locale } from "@/i18n/config";
import { holdStill } from "@/lib/still";
import { cn } from "@/lib/utils";

function swapLocale(pathname: string, target: Locale) {
  const [, , ...rest] = pathname.split("/");
  return `/${[target, ...rest].join("/")}`.replace(/\/$/, "");
}

/** Persists an explicit choice so the proxy stops using Accept-Language. */
function remember(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export function LanguageSwitcher({
  current,
  label,
  className,
}: {
  current: Locale;
  label: string;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "items-center gap-1 text-sm uppercase",
        className,
      )}
    >
      {locales.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            href={swapLocale(pathname, locale)}
            // Same page in another language: stay where the reader was.
            scroll={false}
            hrefLang={locale}
            lang={locale}
            onClick={() => {
              remember(locale);
              if (!active) holdStill(locale);
            }}
            aria-current={active ? "true" : undefined}
            className={cn(
              "inline-flex min-h-11 min-w-9 items-center justify-center transition-colors",
              active ? "font-medium text-fg" : "text-muted hover:text-fg",
            )}
          >
            {locale}
          </Link>
        );
      })}
    </div>
  );
}
