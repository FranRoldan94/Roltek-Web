import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { getFeaturedProjects } from "@/lib/projects";
import { ProjectCard } from "@/components/projects/project-card";
import { Reveal } from "@/components/ui/reveal";
import { Course } from "./course";

/** The iOS guide first, then the projects marked as featured. */
export function FeaturedWork({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  return (
    <section aria-labelledby="featured-title" className="pt-12 sm:pt-16">
      <Reveal className="container-site">
        <h2 id="featured-title" className="text-headline font-semibold">
          {dict.featured.title}
        </h2>
      </Reveal>
      <div className="mx-auto mt-10 grid max-w-[96rem] gap-5 px-3 sm:px-5">
        <Course dict={dict} locale={locale} />
        {getFeaturedProjects().map((project) => (
          <ProjectCard key={project.slug} project={project} locale={locale} dict={dict} />
        ))}
      </div>
    </section>
  );
}
