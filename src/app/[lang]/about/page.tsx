import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { pageMetadata, profilePageJsonLd } from "@/lib/seo";
import { PageHeader } from "@/components/layout/page-header";
import { ContactCta } from "@/components/sections/contact-cta";
import { JsonLd } from "@/components/ui/json-ld";
import { Reveal } from "@/components/ui/reveal";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { about } = await getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/about",
    title: about.metaTitle,
    description: about.metaDescription,
  });
}

export default async function AboutPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const { about } = dict;

  return (
    <>
      <JsonLd data={profilePageJsonLd(locale, dict)} />
      <PageHeader title={about.title} />

      <div className="container-site space-y-20 pb-24 pt-10 sm:pb-32">
        <section className="animate-stagger max-w-2xl space-y-6 text-xl leading-relaxed text-muted [&>p:first-child]:text-fg">
          {about.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>

        <section aria-labelledby="how-title">
          <h2 id="how-title" className="text-3xl font-semibold tracking-tight">
            {about.philosophyTitle}
          </h2>
          <Reveal as="ul" stagger className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {about.philosophy.map((item) => (
              <li key={item.title}>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{item.text}</p>
              </li>
            ))}
          </Reveal>
        </section>

        <section aria-labelledby="stack-title">
          <h2 id="stack-title" className="text-3xl font-semibold tracking-tight">
            {about.stackTitle}
          </h2>
          <Reveal as="dl" stagger className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {about.stack.map((group) => (
              <div key={group.group}>
                <dt className="text-lg font-semibold">{group.group}</dt>
                <dd className="mt-2 leading-relaxed text-muted">{group.items.join(", ")}</dd>
              </div>
            ))}
          </Reveal>
        </section>

        <section aria-labelledby="roltek-title" className="max-w-2xl">
          <h2 id="roltek-title" className="text-3xl font-semibold tracking-tight">
            {about.roltekTitle}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted">{about.roltekText}</p>
        </section>
      </div>
      <ContactCta dict={dict} />
    </>
  );
}
