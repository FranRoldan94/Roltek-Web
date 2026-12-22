import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/page-header";
import { ProjectCard } from "@/components/projects/project-card";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/projects",
    title: dict.projects.metaTitle,
    description: dict.projects.metaDescription,
  });
}

export default async function ProjectsPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <>
      <PageHeader title={dict.projects.title} intro={dict.projects.intro} />
      <div className="mx-auto grid max-w-[96rem] gap-5 px-3 pb-24 pt-14 sm:px-5">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} locale={locale} dict={dict} headingLevel="h2" />
        ))}
      </div>
    </>
  );
}
