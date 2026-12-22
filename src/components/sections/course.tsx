import Link from "next/link";
import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { guides } from "@/content/guides/ios";
import { guidePath, guidePhases } from "@/lib/guide";
import { fill, localizePath } from "@/lib/utils";
import { GuidePanel } from "@/components/guide/guide-hero";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

/** The iOS guide, first and largest of the featured projects. */
export function Course({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const { course, guide } = dict;
  const { sections } = guides[locale];
  const base = localizePath(locale, guidePath);
  const total = sections.reduce((sum, section) => sum + section.lessons.length, 0);

  return (
    <article className="scroll-grow min-w-0 rounded-[2rem] bg-surface px-5 py-10 sm:px-10 lg:py-12">
      <div className="mx-auto max-w-[65rem]">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal stagger>
            <p className="text-lg font-semibold text-swift">{guide.home}</p>
            <h3 className="mt-2 text-headline font-semibold text-balance">{guide.title}</h3>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{course.text}</p>
            <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3">
              <ButtonLink href={base}>{course.explore}</ButtonLink>
              <ButtonLink href={`${base}/${sections[0].id}`} variant="link">
                {course.start}
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-muted">{fill(course.facts, { n: total })}</p>
          </Reveal>
          <div className="min-w-0 max-sm:-mx-2">
            <GuidePanel locale={locale} dict={dict} motion="scroll-lift" />
          </div>
        </div>

        <Reveal
          as="ol"
          stagger
          aria-label={course.path}
          className="mt-14 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {guidePhases.map((phase, i) => (
            <li key={phase} className="group relative border-t border-line-strong pt-4">
              <p className="text-sm text-muted">{fill(guide.phase, { n: phase })}</p>
              <h4 className="mt-1 text-lg font-semibold tracking-tight">
                <Link
                  href={`${base}/${sections.find((section) => section.phase === phase)!.id}`}
                  className="transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-accent"
                >
                  {guide.phases[i]}
                </Link>
              </h4>
              <p className="mt-1.5 leading-relaxed text-muted">{course.phases[i]}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </article>
  );
}
