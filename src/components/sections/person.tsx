import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { localizePath } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

/** What Fran does, with a way to know more. */
export function Person({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const { person } = dict;

  return (
    <section aria-labelledby="person-title" className="container-site py-24 sm:py-32">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal stagger>
          <h2 id="person-title" className="text-headline font-semibold text-balance">
            {person.title}
          </h2>
          <p className="mt-6 max-w-lg text-xl leading-relaxed text-muted">{person.text}</p>
          <ButtonLink href={localizePath(locale, "/about")} variant="link" className="mt-4">
            {dict.nav.about}
          </ButtonLink>
        </Reveal>
        <Reveal as="ul" stagger>
          {person.items.map((item) => (
            <li key={item.title} className="border-t border-line py-5 first:border-t-0 first:pt-0">
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 leading-relaxed text-muted">{item.description}</p>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
