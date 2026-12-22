import type { CSSProperties } from "react";
import Link from "next/link";
import { BookOpen, CodeXml, LayoutGrid, Mail, PenLine, UserRound, type LucideIcon } from "lucide-react";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { siteConfig } from "@/config/site";
import { guidePath } from "@/lib/guide";
import { localizePath } from "@/lib/utils";

/** The portfolio as an iPhone home screen: every icon opens a part of the site. */
export function PortfolioPhone({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const { nav, about, a11y, hero } = dict;
  const to = (path: string) => localizePath(locale, path);

  const apps: { label: string; href: string; background: string; icon?: LucideIcon }[] = [
    { label: nav.guide, href: to(guidePath), background: "linear-gradient(#ff9a4d,#f05138)", icon: BookOpen },
    { label: "StepOrbit", href: to("/projects/steporbit"), background: "#000" },
    { label: nav.projects, href: to("/projects"), background: "linear-gradient(#5ac8fa,#0a7aff)", icon: LayoutGrid },
    { label: nav.about, href: to("/about"), background: "linear-gradient(#a78bfa,#6d3df0)", icon: UserRound },
    { label: nav.blog, href: to("/blog"), background: "linear-gradient(#ffd34d,#f59e0b)", icon: PenLine },
    { label: nav.contact, href: to("/contact"), background: "linear-gradient(#5ee077,#22a83c)", icon: Mail },
  ];

  return (
    <div className="overflow-hidden rounded-[2.5rem] bg-[linear-gradient(165deg,#8ec5ff,#3b6ef5_58%,#5b2fc9)] px-4 pt-12 sm:pt-14">
      <nav
        aria-label={hero.phoneLabel}
        className="animate-device mx-auto w-full max-w-[20.5rem] rounded-t-[3.25rem] border-x-[10px] border-t-[10px] border-phone bg-[#101a3f] bg-[linear-gradient(#1b2c6b,#0b1027)] px-5 pb-12 pt-3 text-white lg:pb-16"
      >
        <div aria-hidden="true" className="mx-auto h-6 w-24 rounded-full bg-black" />

        <div
          className="animate-pop mt-7 rounded-3xl bg-white/15 p-4"
          style={{ "--delay": "300ms" } as CSSProperties}
        >
          <p className="text-xl font-semibold tracking-tight">{siteConfig.founder}</p>
          <p className="mt-0.5 text-sm text-white/80">{about.card.roleValue}</p>
          <p className="mt-3 text-sm text-white/80">React, Java, Swift</p>
        </div>

        <ul className="mt-6 grid grid-cols-3 gap-x-2 gap-y-5">
          {apps.map(({ label, href, background, icon: Icon }, i) => (
            <li
              key={href}
              className="animate-pop"
              style={{ "--delay": `${450 + i * 70}ms` } as CSSProperties}
            >
              <Link href={href} className="group flex flex-col items-center gap-1.5 text-center text-[0.8125rem]">
                <span
                  aria-hidden="true"
                  className="flex size-16 items-center justify-center rounded-[1.1rem] transition-[scale] duration-300 ease-spring group-hover:scale-110 group-active:scale-90"
                  style={{ background }}
                >
                  {Icon ? <Icon className="size-8" strokeWidth={1.75} /> : <StepRing />}
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <a
          href={siteConfig.links.github}
          target="_blank"
          rel="noreferrer"
          className="mt-6 flex min-h-12 transition-colors hover:bg-white/25 items-center justify-center gap-2 rounded-2xl bg-white/15 text-sm font-medium"
        >
          <CodeXml aria-hidden="true" className="size-4" />
          GitHub
          <span className="sr-only">({a11y.externalLink})</span>
        </a>
      </nav>
    </div>
  );
}

function StepRing() {
  return (
    <svg viewBox="0 0 40 40" className="size-10">
      <circle cx="20" cy="20" r="14" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="5" />
      <circle
        cx="20"
        cy="20"
        r="14"
        fill="none"
        className="animate-ring stroke-ring"
        style={{ "--delay": "800ms" } as CSSProperties}
        strokeWidth="5"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="0.68 1"
        transform="rotate(-90 20 20)"
      />
    </svg>
  );
}
