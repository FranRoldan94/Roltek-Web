import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { siteConfig } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/layout/page-header";
import { CopyEmail } from "@/components/ui/copy-email";
import { ButtonLink } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { contact } = await getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/contact",
    title: contact.metaTitle,
    description: contact.metaDescription,
  });
}

export default async function ContactPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const { contact } = dict;

  return (
    <>
      <PageHeader title={contact.title} intro={contact.intro} />

      <div className="animate-stagger container-site pb-28 pt-12 sm:pb-40">
        <section aria-labelledby="email-title" className="rounded-[2rem] bg-surface p-6 sm:p-12">
          <h2 id="email-title" className="text-muted">
            {contact.emailLabel}
          </h2>
          <a
            href={`mailto:${siteConfig.email}`}
            className="mt-2 block break-all text-[clamp(1.5rem,1rem+3vw,3.25rem)] font-semibold leading-tight tracking-tight transition-colors hover:text-accent"
          >
            {siteConfig.email}
          </a>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href={`mailto:${siteConfig.email}`}>{dict.contactCta.emailCta}</ButtonLink>
            <CopyEmail
              email={siteConfig.email}
              label={dict.common.copyEmail}
              copiedLabel={dict.common.copied}
            />
          </div>
        </section>

        <section aria-labelledby="github-title" className="mt-12">
          <h2 id="github-title" className="text-2xl font-semibold tracking-tight">
            {contact.githubLabel}
          </h2>
          <p className="mt-2 text-lg text-muted">{contact.githubText}</p>
          <ButtonLink
            href={siteConfig.links.github}
            variant="link"
            external
            externalLabel={dict.a11y.externalLink}
          >
            {siteConfig.links.github.replace("https://github.com/", "@")}
          </ButtonLink>
        </section>
      </div>
    </>
  );
}
