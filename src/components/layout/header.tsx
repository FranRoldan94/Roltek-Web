import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { mainNav } from "@/config/navigation";
import { localizePath } from "@/lib/utils";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { MobileMenu } from "./mobile-menu";
import { LanguageSwitcher } from "./language-switcher";

export async function Header() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);

  const items = mainNav.map((item) => ({
    href: localizePath(locale, item.href),
    label: dict.nav[item.key],
  }));

  return (
    <header className="sticky top-0 z-50 bg-bg/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="container-site flex h-14 items-center justify-between gap-6">
        <Logo href={localizePath(locale)} label={dict.a11y.home} />
        <NavLinks items={items} label={dict.a11y.mainNav} />
        <LanguageSwitcher
          current={locale}
          label={dict.a11y.language}
          className="hidden md:flex"
        />
        <MobileMenu
          items={items}
          locale={locale}
          labels={{
            open: dict.a11y.openMenu,
            close: dict.a11y.closeMenu,
            nav: dict.a11y.mainNav,
            language: dict.a11y.language,
          }}
        />
      </div>
    </header>
  );
}
