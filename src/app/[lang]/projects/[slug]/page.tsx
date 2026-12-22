import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { projects } from "@/content/projects";
import { getNextProject, getProject } from "@/lib/projects";
import { pageMetadata, personRef, websiteRef } from "@/lib/seo";
import { absoluteUrl, localizePath } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/ui/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { ProjectVisual } from "@/components/projects/project-visual";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({
    locale,
    path: `/projects/${slug}`,
    title: project.title[locale],
    description: project.description[locale],
  });
}

export default async function ProjectPage({
  params,
}: PageProps<"/[lang]/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const next = getNextProject(slug);

  const lists = [
    { title: dict.project.challenges, items: project.challenges?.[locale] },
    { title: dict.project.solutions, items: project.solutions?.[locale] },
    { title: dict.project.outcomes, items: project.outcomes?.[locale] },
  ];

  const facts = [
    { label: dict.common.year, value: String(project.year) },
    { label: dict.common.category, value: project.categories.map((c) => dict.categories[c]).join(", ") },
    { label: dict.common.status, value: dict.status[project.status] },
    { label: dict.common.stack, value: project.technologies.join(", ") },
  ];

  return (
    <article>
      {/*
        A case study, not a store listing: SoftwareApplication belongs on a
        product page with real platforms and offers (e.g. /apps/steporbit).
      */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title[locale],
          description: project.description[locale],
          url: absoluteUrl(localizePath(locale, `/projects/${slug}`)),
          inLanguage: locale,
          dateCreated: String(project.year),
          keywords: project.technologies.join(", "),
          image: absoluteUrl(`/${locale}/projects/${slug}/opengraph-image/og`),
          author: { ...personRef, name: siteConfig.founder },
          isPartOf: websiteRef(locale),
          ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
          ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
        }}
      />

      <header className="container-site animate-stagger pt-6 text-center">
        <p className="text-left">
          <Link
            href={localizePath(locale, "/projects")}
            className="inline-flex min-h-11 items-center gap-1 text-accent hover:underline"
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            {dict.nav.projects}
          </Link>
        </p>
        <h1 className="mt-10 text-display font-semibold">{project.title[locale]}</h1>
        <p className="mx-auto mt-5 max-w-2xl text-xl leading-relaxed text-muted text-balance">
          {project.description[locale]}
        </p>
        {(project.appPath || project.liveUrl || project.githubUrl) && (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {project.appPath && (
              <ButtonLink href={localizePath(locale, project.appPath)}>{dict.common.openApp}</ButtonLink>
            )}
            {project.liveUrl && (
              <ButtonLink href={project.liveUrl} external externalLabel={dict.a11y.externalLink}>
                {dict.common.liveSite}
              </ButtonLink>
            )}
            {project.githubUrl && (
              <ButtonLink href={project.githubUrl} variant="link" external externalLabel={dict.a11y.externalLink}>
                {dict.common.sourceCode}
              </ButtonLink>
            )}
          </div>
        )}
      </header>

      <div className="mx-auto mt-14 max-w-[96rem] px-3 sm:px-5">
        <div
          className="animate-rise relative h-72 overflow-hidden rounded-[2rem] bg-surface pt-12 sm:h-[28rem] sm:pt-16"
          style={{ "--delay": "250ms" } as CSSProperties}
        >
          {project.coverImage ? (
            <Image
              src={project.coverImage.src}
              alt={project.coverImage.alt[locale]}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          ) : (
            <ProjectVisual visual={project.visual} className="h-full" />
          )}
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-16 px-4 py-20 sm:px-6 sm:py-24">
        <div>
          {project.summary && <p className="text-xl leading-relaxed">{project.summary[locale]}</p>}
          {project.status === "in-development" && (
            <p className="mt-5 leading-relaxed text-muted">{dict.project.inProgressNote}</p>
          )}
        </div>

        <Reveal as="dl" stagger className="grid grid-cols-2 gap-x-8 gap-y-6">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-sm text-muted">{fact.label}</dt>
              <dd className="mt-1">{fact.value}</dd>
            </div>
          ))}
        </Reveal>

        {lists.map(
          (list) =>
            list.items &&
            list.items.length > 0 && (
              <Reveal as="section" key={list.title}>
                <h2 className="text-3xl font-semibold tracking-tight">{list.title}</h2>
                <ul className="mt-5 list-disc space-y-3 pl-5 leading-relaxed text-muted">
                  {list.items.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              </Reveal>
            ),
        )}

        {project.gallery && project.gallery.length > 0 && (
          <section aria-labelledby="gallery-title">
            <h2 id="gallery-title" className="text-3xl font-semibold tracking-tight">
              {dict.project.gallery}
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {project.gallery.map((image) => (
                <li key={image.src} className="overflow-hidden rounded-2xl">
                  <Image
                    src={image.src}
                    alt={image.alt[locale]}
                    width={image.width}
                    height={image.height}
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="h-auto w-full"
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {(project.privacyPath || next) && (
          <div className="flex flex-col items-start gap-1 border-t border-line pt-6">
            {project.privacyPath && (
              <ButtonLink href={localizePath(locale, project.privacyPath)} variant="link">
                {dict.project.privacyLink}
              </ButtonLink>
            )}
            {next && (
              <ButtonLink href={localizePath(locale, `/projects/${next.slug}`)} variant="link">
                {dict.project.next}: {next.title[locale]}
              </ButtonLink>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
