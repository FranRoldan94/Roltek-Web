import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { guides } from "@/content/guides/ios";
import { guidePath, guidePhases, importsId } from "@/lib/guide";
import { pageMetadata, personRef, websiteRef } from "@/lib/seo";
import { absoluteUrl, fill, localizePath } from "@/lib/utils";
import { JsonLd } from "@/components/ui/json-ld";
import { MonoLabel } from "@/components/ui/mono-label";
import { PageHeader } from "@/components/layout/page-header";
import { ContinueLink, ProgressBar } from "@/components/guide/progress";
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
  const { guide } = await getDictionary(locale);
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
      <PageHeader eyebrow={guide.eyebrow} title={guide.title} intro={guide.intro}>
        <div className="mt-8">
          <ContinueLink lessons={lessons} fallback={`${base}/${sections[0].id}`} />
        </div>
      </PageHeader>

      <div className="container-site grid gap-12 py-14 lg:grid-cols-2 lg:gap-16">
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
            <MonoLabel as="p">{fill(guide.phase, { n: phase })}</MonoLabel>
            <h2 id={`phase-${phase}-title`} className="mt-3 text-3xl font-semibold tracking-tight">
              {guide.phases[i]}
            </h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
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
            </ul>
          </section>
        ))}
        <section aria-labelledby="reference-title">
          <MonoLabel as="p">{guide.importsDetail}</MonoLabel>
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
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-surface/40 p-6 transition-colors hover:border-line-strong has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent">
      <div className="flex items-center justify-between gap-4">
        <MonoLabel>{label}</MonoLabel>
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 text-muted transition-colors group-hover:text-accent"
        />
      </div>
      <h3 className="mt-4 text-xl font-semibold tracking-tight">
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
