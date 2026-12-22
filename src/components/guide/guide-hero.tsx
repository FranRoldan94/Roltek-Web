import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { ExpensesPhone } from "./expenses-phone";

/** Opening of the guide: the course and the app it builds. */
export function GuideHero({
  locale,
  dict,
  text,
  note,
  children,
}: {
  locale: Locale;
  dict: Dictionary;
  text: string;
  note: string;
  /** Actions. */
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby="guide-hero-title"
      className="container-site grid items-center gap-12 pb-16 pt-12 lg:grid-cols-2 lg:pt-8"
    >
      <div className="animate-stagger">
        <p className="text-lg font-semibold text-swift">{dict.guide.home}</p>
        <h1 id="guide-hero-title" className="mt-3 text-display font-semibold text-balance lg:text-[clamp(3.25rem,5.6vw,4.5rem)]">
          {dict.guide.title}
        </h1>
        <p className="mt-6 max-w-xl text-xl leading-relaxed text-muted">{text}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">{children}</div>
        <p className="mt-5 text-sm text-muted">{note}</p>
      </div>
      <GuidePanel locale={locale} dict={dict} motion="animate-device" />
    </section>
  );
}

/** The expenses app on Swift's colour. */
export function GuidePanel({
  locale,
  dict,
  motion,
}: {
  locale: Locale;
  dict: Dictionary;
  /** How the phone comes in: on load, or with the scroll. */
  motion: "animate-device" | "scroll-lift";
}) {
  return (
    <div className="min-w-0 overflow-clip rounded-[2.5rem] bg-[linear-gradient(165deg,#ffb067,#f05138_62%,#d9364f)] px-2.5 pt-12 sm:px-4 sm:pt-14">
      <div className={motion}>
        <ExpensesPhone locale={locale} text={dict.course.demo} />
      </div>
    </div>
  );
}
