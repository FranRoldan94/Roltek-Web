import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/layout/page-header";

type Section = { title: string; body: readonly string[] };

const placeholders: Record<string, string> = {
  name: siteConfig.owner.name,
  taxId: siteConfig.owner.taxId,
  address: siteConfig.owner.address,
  email: siteConfig.email,
  domain: new URL(siteConfig.url).host,
};

/** Fills {name}, {taxId}, {address}, {email} and {domain} in the dictionary text. */
function fill(text: string) {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => placeholders[key] ?? match);
}

/** Sections shared by the privacy policy and the legal notice. */
export function LegalDocument({
  locale,
  title,
  updatedLabel,
  lastUpdated,
  sections,
  children,
}: {
  locale: Locale;
  title: string;
  updatedLabel: string;
  lastUpdated: string;
  sections: readonly Section[];
  children?: ReactNode;
}) {
  return (
    <>
      <PageHeader title={title}>
        <p className="mt-4 text-muted">
          {updatedLabel}: <time dateTime={lastUpdated}>{formatDate(lastUpdated, locale)}</time>
        </p>
      </PageHeader>

      <div className="container-site pb-24 pt-12">
        <div className="max-w-2xl space-y-10">
          {children}
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold tracking-tight">{section.title}</h2>
              <div className="mt-3 space-y-3 leading-relaxed text-muted">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{fill(paragraph)}</p>
                ))}
              </div>
            </section>
          ))}
          <p className="border-t border-line pt-8">
            <a
              href={`mailto:${siteConfig.email}`}
              className="text-accent underline-offset-4 hover:underline"
            >
              {siteConfig.email}
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
