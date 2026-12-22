import type { Metadata } from "next";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { homeJsonLd, pageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/ui/json-ld";
import { Hero } from "@/components/sections/hero";
import { FeaturedWork } from "@/components/sections/featured-work";
import { Person } from "@/components/sections/person";
import { ContactCta } from "@/components/sections/contact-cta";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  return {
    ...pageMetadata({
      locale,
      path: "/",
      socialTitle: dict.meta.title,
      description: dict.meta.description,
    }),
    title: { absolute: dict.meta.title },
  };
}

export default async function HomePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <>
      <JsonLd data={homeJsonLd(locale, dict)} />
      <Hero dict={dict} locale={locale} />
      <FeaturedWork dict={dict} locale={locale} />
      <Person dict={dict} locale={locale} />
      <ContactCta dict={dict} />
    </>
  );
}
