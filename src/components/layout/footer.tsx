import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { footerNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { localizePath } from "@/lib/utils";
import { CurrentYear } from "./current-year";

export async function Footer() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const labels = { ...dict.nav, privacy: dict.footer.privacy, legal: dict.footer.legal };
  const link = "inline-flex min-h-9 items-center text-muted transition-colors hover:text-fg";

  return (
    <footer className="mt-auto bg-surface text-sm">
      <div className="container-site py-10">
        <nav aria-label={dict.footer.navigation}>
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
            {footerNav.map((item) => (
              <li key={item.href}>
                <Link href={localizePath(locale, item.href)} className={link}>
                  {labels[item.key]}
                </Link>
              </li>
            ))}
            {siteConfig.socials.map((social) => (
              <li key={social.href}>
                <a href={social.href} target="_blank" rel="noreferrer" className={link}>
                  {social.label}
                  <span className="sr-only">({dict.a11y.externalLink})</span>
                </a>
              </li>
            ))}
            <li>
              <a href={`/${locale}/feed.xml`} className={link}>
                {dict.footer.rss}
              </a>
            </li>
          </ul>
        </nav>
        <div className="mt-6 flex flex-col gap-1 border-t border-line pt-6 text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CurrentYear /> {siteConfig.name} · {siteConfig.founder}. {dict.footer.rights}
          </p>
          <a href={`mailto:${siteConfig.email}`} className={link}>
            {siteConfig.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
