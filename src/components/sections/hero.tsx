import type { Dictionary } from "@/i18n/get-dictionary";
import type { Locale } from "@/i18n/config";
import { siteConfig } from "@/config/site";
import { localizePath } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { PortfolioPhone } from "./portfolio-phone";

export function Hero({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const { hero } = dict;

  return (
    <section
      aria-labelledby="hero-title"
      className="container-site grid items-center gap-12 pb-16 pt-12 lg:grid-cols-2 lg:pt-8"
    >
      <div className="animate-stagger">
        <p className="text-lg font-semibold">{siteConfig.founder}</p>
        <h1
          id="hero-title"
          className="mt-3 text-display font-semibold text-balance lg:text-[clamp(3rem,5.2vw,4.25rem)]"
        >
          <span className="block">{hero.titleLine1}</span>{" "}
          <span className="block text-muted">{hero.titleLine2}</span>
        </h1>
        <p className="mt-6 max-w-xl text-xl leading-relaxed text-muted">{hero.text}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
          <ButtonLink href={localizePath(locale, "/projects")}>{hero.primaryCta}</ButtonLink>
          <ButtonLink href={localizePath(locale, "/about")} variant="link">
            {dict.nav.about}
          </ButtonLink>
        </div>
      </div>
      <PortfolioPhone dict={dict} locale={locale} />
    </section>
  );
}
