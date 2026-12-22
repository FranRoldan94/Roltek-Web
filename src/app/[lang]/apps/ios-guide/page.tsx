import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { guides } from "@/content/guides/ios";
import { guidePath, guidePhases, importsId } from "@/lib/guide";
import { pageMetadata, personRef, websiteRef } from "@/lib/seo";
import { absoluteUrl, fill, localizePath } from "@/lib/utils";
import { JsonLd } from "@/components/ui/json-ld";
import { Label } from "@/components/ui/label";
import { Reveal } from "@/components/ui/reveal";
import { ContinueLink, ProgressBar } from "@/components/guide/progress";
import { GuideFeatures } from "@/components/guide/guide-features";
import { GuideHero } from "@/components/guide/guide-hero";
import { GuideSearch } from "@/components/guide/search";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { guide } = await getDictionary(locale);
  return pageMetadata({
    locale,
    path: guidePath,
    title: guide.metaTitle,
    description: guide.metaDescription,
  });
}

export default async function GuideHomePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const { guide, course } = dict;
  const { sections, reference } = guides[locale];
  const base = localizePath(locale, guidePath);
  const lessons = sections.flatMap((section) =>
    section.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      href: `${base}/${section.id}#${lesson.id}`,
    })),
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: guide.metaTitle,
          description: guide.metaDescription,
          url: absoluteUrl(base),
          inLanguage: locale,
          isAccessibleForFree: true,
          author: personRef,
          isPartOf: websiteRef(locale),
          hasPart: sections.map((section) => ({
            "@type": "LearningResource",
            name: `${section.label}: ${section.title}`,
            url: absoluteUrl(`${base}/${section.id}`),
          })),
        }}
      />
      <GuideHero
        locale={locale}
        dict={dict}
        text={guide.intro}
        note={fill(course.facts, { n: lessons.length })}
      >
        <ContinueLink lessons={lessons} fallback={`${base}/${sections[0].id}`} />
      </GuideHero>

      <GuideFeatures dict={dict} />

      <div className="container-site grid gap-12 py-20 lg:grid-cols-2 lg:gap-16">
        <section aria-labelledby="how-title">
          <h2 id="how-title" className="text-2xl font-semibold tracking-tight">
            {guide.how.title}
          </h2>
          <ol className="mt-5 list-decimal space-y-3 pl-5 leading-relaxed text-muted marker:text-accent">
            {guide.how.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
        <div className="space-y-8">
          <div>
            <ProgressBar ids={lessons.map((lesson) => lesson.id)} label={guide.home} />
            <p className="mt-3 text-sm text-muted">{guide.storage}</p>
          </div>
          <GuideSearch base={base} indexUrl={`${base}/search.json`} />
        </div>
      </div>

      <div className="container-site space-y-16 pb-24">
        {guidePhases.map((phase, i) => (
          <section key={phase} aria-labelledby={`phase-${phase}-title`}>
            <Label>{fill(guide.phase, { n: phase })}</Label>
            <h2 id={`phase-${phase}-title`} className="mt-3 text-3xl font-semibold tracking-tight">
              {guide.phases[i]}
            </h2>
            <Reveal as="ul" stagger className="mt-6 grid gap-4 md:grid-cols-2">
              {sections
                .filter((section) => section.phase === phase)
                .map((section) => (
                  <li key={section.id} className="only:md:col-span-2">
                    <SectionCard
                      href={`${base}/${section.id}`}
                      label={section.label}
                      title={section.title}
                      intro={section.intro}
                    >
                      <ProgressBar
                        ids={section.lessons.map((lesson) => lesson.id)}
                        label={section.label}
                      />
                    </SectionCard>
                  </li>
                ))}
            </Reveal>
          </section>
        ))}
        <section aria-labelledby="reference-title">
          <Label>{guide.importsDetail}</Label>
          <h2 id="reference-title" className="mt-3 text-3xl font-semibold tracking-tight">
            {guide.importsLabel}
          </h2>
          <div className="mt-6">
            <SectionCard
              href={`${base}/${importsId}`}
              label={`${reference.length} ${guide.concepts}`}
              title={guide.importsTitle}
              intro={guide.importsIntro}
            />
          </div>
        </section>
        <p className="text-sm text-muted">{guide.note}</p>
      </div>
    </>
  );
}

function SectionCard({
  href,
  label,
  title,
  intro,
  children,
}: {
  href: string;
  label: string;
  title: string;
  intro: string;
  children?: React.ReactNode;
}) {
  return (
    <article className="group relative flex h-full flex-col rounded-3xl bg-surface p-6 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent">
      <Label>{label}</Label>
      <h3 className="mt-2 text-xl transition-colors group-hover:text-accent font-semibold tracking-tight">
        <Link
          href={href}
          className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
        >
          {title}
        </Link>
      </h3>
      <p className="mt-2 flex-1 leading-relaxed text-muted">{intro}</p>
      {children && <div className="mt-6">{children}</div>}
    </article>
  );
}
