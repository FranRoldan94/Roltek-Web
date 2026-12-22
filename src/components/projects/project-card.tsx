import Link from "next/link";
import Image from "next/image";
import type { Project } from "@/types/content";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";
import { localizePath } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { ProjectVisual } from "./project-visual";

/** Full-width tile: name, one sentence, links and the picture. */
export function ProjectCard({
  project,
  locale,
  dict,
  headingLevel: Heading = "h3",
}: {
  project: Project;
  locale: Locale;
  dict: Dictionary;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <article className="scroll-grow group min-w-0 overflow-clip rounded-[2rem] bg-surface px-5 pt-14 text-center sm:pt-16">
      <Reveal stagger>
      <Heading className="text-headline font-semibold">
        <Link href={localizePath(locale, `/projects/${project.slug}`)}>{project.title[locale]}</Link>
      </Heading>
      <p className="mx-auto mt-3 max-w-xl text-lg leading-relaxed text-muted text-balance">
        {project.description[locale]}
      </p>
      {project.status !== "live" && (
        <p className="mt-2 text-sm text-muted">{dict.status[project.status]}</p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        {project.appPath && (
          <ButtonLink href={localizePath(locale, project.appPath)}>{dict.common.openApp}</ButtonLink>
        )}
        <ButtonLink href={localizePath(locale, `/projects/${project.slug}`)} variant="link">
          {dict.common.viewProject}
          <span className="sr-only">: {project.title[locale]}</span>
        </ButtonLink>
      </div>

      <div className="relative mx-auto mt-10 h-64 max-w-3xl sm:h-80">
        {project.coverImage ? (
          <Image
            src={project.coverImage.src}
            alt={project.coverImage.alt[locale]}
            fill
            sizes="(min-width: 768px) 768px, 100vw"
            className="object-contain object-bottom origin-bottom transition-[scale] duration-700 ease-out-expo group-hover:scale-105"
          />
        ) : (
          <ProjectVisual visual={project.visual} className="h-full origin-bottom transition-[scale] duration-700 ease-out-expo group-hover:scale-105" />
        )}
      </div>
      </Reveal>
    </article>
  );
}
