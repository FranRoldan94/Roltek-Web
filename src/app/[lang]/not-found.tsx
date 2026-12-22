import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { localizePath } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";

export default async function NotFound() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  return (
    <section className="container-site py-32 text-center sm:py-40">
      <p className="text-muted">{dict.notFound.code}</p>
      <h1 className="mt-3 text-headline font-semibold text-balance">{dict.notFound.title}</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-muted">{dict.notFound.text}</p>
      <ButtonLink href={localizePath(locale)} className="mt-8">
        {dict.notFound.cta}
      </ButtonLink>
    </section>
  );
}
