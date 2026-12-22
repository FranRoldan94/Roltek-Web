import type { Dictionary } from "@/i18n/get-dictionary";
import { siteConfig } from "@/config/site";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";

export function ContactCta({ dict }: { dict: Dictionary }) {
  const { contactCta } = dict;

  return (
    <section aria-labelledby="cta-title" className="border-t border-line">
      <Reveal stagger className="container-site py-24 text-center sm:py-32">
        <h2 id="cta-title" className="text-headline font-semibold text-balance">
          <span className="block">{contactCta.titleLine1}</span>{" "}
          <span className="block text-muted">{contactCta.titleLine2}</span>
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-lg leading-relaxed text-muted text-balance">
          {contactCta.text}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <ButtonLink href={`mailto:${siteConfig.email}`}>{contactCta.emailCta}</ButtonLink>
          <ButtonLink
            href={siteConfig.links.github}
            variant="link"
            external
            externalLabel={dict.a11y.externalLink}
          >
            GitHub
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
