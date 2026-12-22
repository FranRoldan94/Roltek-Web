import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { localeTags } from "@/i18n/config";
import { guides } from "@/content/guides/ios";
import { getGuideSection, guidePath, guideSectionIds, importsId, simulatorLessons } from "@/lib/guide";
import { pageMetadata, personRef, websiteRef } from "@/lib/seo";
import { absoluteUrl, localizePath } from "@/lib/utils";
import { JsonLd } from "@/components/ui/json-ld";
import { MonoLabel } from "@/components/ui/mono-label";
import { GuideNav } from "@/components/guide/guide-nav";
import { Inline } from "@/components/guide/inline";
import { Lesson, ReferenceLesson } from "@/components/guide/lesson";
import { LessonNav } from "@/components/guide/lesson-nav";
import { Checklist, DoneButton, ProgressBar } from "@/components/guide/progress";
import { ReadButton, ReadingMode } from "@/components/guide/reading-mode";
import { ImportPicker, Simulator } from "@/components/guide/simulators";

type Props = PageProps<"/[lang]/apps/ios-guide/[section]">;

export function generateStaticParams() {
  return guideSectionIds.map((section) => ({ section }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section: id } = await params;
  const locale = await getLocale();
  const { guide } = await getDictionary(locale);
  const section = getGuideSection(locale, id);
  if (!section && id !== importsId) return {};
  return pageMetadata({
    locale,
    path: `${guidePath}/${id}`,
    title: section
      ? `${section.label}: ${section.title} · ${guide.home}`
      : `${guide.importsTitle} · ${guide.home}`,
    description: section?.intro ?? guide.importsIntro,
  });
}

export default async function GuideSectionPage({ params }: Props) {
  const { section: id } = await params;
  const locale = await getLocale();
  const { guide } = await getDictionary(locale);
  const { sections, reference, importTasks } = guides[locale];
  const section = getGuideSection(locale, id);
  if (!section && id !== importsId) notFound();

  const base = localizePath(locale, guidePath);
  const index = sections.findIndex((item) => item.id === id);
  const items = (section?.lessons ?? reference).map((item) => ({ id: item.id, title: item.title }));
  const label = section?.label ?? guide.importsDetail;
  const title = section?.title ?? guide.importsTitle;
  const intro = section?.intro ?? guide.importsIntro;

  return (
    <ReadingMode lessons={items}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: section ? `${label}: ${title}` : title,
          description: intro,
          url: absoluteUrl(`${base}/${id}`),
          inLanguage: locale,
          isAccessibleForFree: true,
          teaches: items.map((item) => item.title),
          author: personRef,
          isPartOf: [
            { "@type": "LearningResource", name: guide.metaTitle, url: absoluteUrl(base) },
            websiteRef(locale),
          ],
        }}
      />
      <GuideNav current={id} />

      <header data-reading-hide className="container-site pb-12 pt-10 sm:pt-14">
        <Link
          href={base}
          className="group inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted transition-colors hover:text-fg"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-3.5 transition-transform group-hover:-translate-x-0.5"
          />
          {guide.home}
        </Link>
        <MonoLabel as="p" className="mt-8">
          {label}
        </MonoLabel>
        <h1 className="mt-4 max-w-4xl text-headline font-semibold text-balance">{title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-5">
          <ReadButton id={items[0].id}>{guide.reading}</ReadButton>
          {section && (
            <div className="w-full max-w-72">
              <ProgressBar ids={items.map((item) => item.id)} label={label} />
            </div>
          )}
        </div>
        {section && (
          <dl className="guide-prose mt-10 grid gap-x-10 border-y border-line md:grid-cols-2">
            {[
              [guide.requires, section.requires],
              [guide.ready, section.ready],
            ].map(([term, detail]) => (
              <div key={term} className="py-5 max-md:first:border-b max-md:first:border-line">
                <dt className="text-base font-medium text-fg">{term}</dt>
                <dd className="mt-1 text-base leading-relaxed text-muted">
                  <Inline text={detail} />
                </dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      {!section && (
        <div data-reading-hide className="container-site pb-16">
          <ImportPicker tasks={importTasks} />
        </div>
      )}

      <div
        data-reading-layout
        className="container-site grid grid-cols-[minmax(0,1fr)] gap-10 pb-20 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16"
      >
        <LessonNav items={items} label={section ? guide.lessonIndex : guide.modules} />
        <div>
          {section
            ? section.lessons.map((lesson, i) => (
                <Lesson
                  key={lesson.id}
                  lesson={lesson}
                  position={{ n: i + 1, total: items.length }}
                  text={guide}
                  simulator={
                    simulatorLessons.has(lesson.id) && (
                      <Simulator
                        lesson={lesson.id}
                        numberLocale={localeTags[locale].replace("_", "-")}
                      />
                    )
                  }
                />
              ))
            : reference.map((item, i) => (
                <ReferenceLesson
                  key={item.id}
                  item={item}
                  position={{ n: i + 1, total: items.length }}
                  text={guide}
                />
              ))}
        </div>
      </div>

      {section && (
        <div data-reading-hide className="border-t border-line bg-surface/40">
          <section aria-labelledby="project-title" className="container-site max-w-4xl py-16">
            <h2 id="project-title" className="text-3xl font-semibold tracking-tight">
              {guide.project}
            </h2>
            <p className="mb-6 mt-3 text-muted">{guide.projectIntro}</p>
            <Checklist
              items={section.project.map((text, i) => ({ id: `${section.id}-project-${i + 1}`, text }))}
            />
          </section>
        </div>
      )}

      {section && section.interview.length > 0 && (
        <section
          data-reading-hide
          aria-labelledby="interview-title"
          className="container-site max-w-4xl py-16"
        >
          <h2 id="interview-title" className="text-3xl font-semibold tracking-tight">
            {guide.interview}
          </h2>
          <p className="mb-6 mt-3 text-muted">{guide.interviewIntro}</p>
          {section.interview.map((item, i) => (
            <details key={item.question} className="guide-disclosure border-t border-line last:border-b">
              <summary className="py-4 text-lg font-medium">{item.question}</summary>
              <div className="guide-prose pb-6">
                <p>
                  <Inline text={item.answer} />
                </p>
                <div className="mt-4">
                  <DoneButton
                    id={`${section.id}-interview-${i + 1}`}
                    todo={guide.canExplain}
                    done={guide.explained}
                  />
                </div>
              </div>
            </details>
          ))}
        </section>
      )}

      {section && (
        <nav
          data-reading-hide
          aria-label={guide.sections}
          className="container-site grid gap-4 py-16 sm:grid-cols-2"
        >
          {[sections[index - 1], sections[index + 1]].map((item, i) =>
            item ? (
              <Link
                key={item.id}
                href={`${base}/${item.id}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-line p-6 transition-colors hover:border-line-strong"
              >
                {i === 0 && <ArrowLeft aria-hidden="true" className="size-5 shrink-0 text-accent" />}
                <span className={i === 1 ? "" : "text-right"}>
                  <span className="block text-sm text-muted">{i === 0 ? guide.previous : guide.next}</span>
                  <span className="mt-1 block font-medium">
                    {item.label}: {item.title}
                  </span>
                </span>
                {i === 1 && <ArrowRight aria-hidden="true" className="size-5 shrink-0 text-accent" />}
              </Link>
            ) : (
              <span key={i} className="max-sm:hidden" />
            ),
          )}
        </nav>
      )}
    </ReadingMode>
  );
}
