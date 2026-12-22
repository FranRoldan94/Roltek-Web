import Link from "next/link";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { guides } from "@/content/guides/ios";
import { guidePath, guidePhases, importsId } from "@/lib/guide";
import { cn, fill, localizePath } from "@/lib/utils";

/** Two levels: phases, and the modules of phase 1 when it is open. */
export async function GuideNav({ current }: { current: string }) {
  const locale = await getLocale();
  const { guide } = await getDictionary(locale);
  const { sections } = guides[locale];
  const base = localizePath(locale, guidePath);
  const phase = sections.find((section) => section.id === current)?.phase;

  const tabs = [
    ...guidePhases.map((number, i) => ({
      href: `${base}/${sections.find((section) => section.phase === number)!.id}`,
      label: fill(guide.phase, { n: number }),
      detail: guide.phases[i],
      active: number === phase,
    })),
    {
      href: `${base}/${importsId}`,
      label: guide.importsLabel,
      detail: guide.importsDetail,
      active: current === importsId,
    },
  ];

  return (
    <nav aria-label={guide.sections} data-reading-hide className="border-b border-line">
      <ul className="container-site grid grid-cols-5 gap-1 sm:gap-2">
        {tabs.map((tab) => (
          <li key={tab.href}>
            <Link
              href={tab.href}
              aria-current={tab.active ? "true" : undefined}
              className={cn(
                "flex h-full flex-col items-center border-b-2 px-1 py-3 text-center transition-colors",
                tab.active ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg",
              )}
            >
              <span className="text-sm font-medium sm:text-base">{tab.label}</span>
              <span className="hidden text-xs text-muted sm:block">{tab.detail}</span>
            </Link>
          </li>
        ))}
      </ul>
      {phase === 1 && (
        <ul className="container-site grid grid-cols-2 gap-2 border-t border-line py-3 md:grid-cols-4">
          {sections
            .filter((section) => section.phase === 1)
            .map((section) => {
              const active = section.id === current;
              return (
                <li key={section.id}>
                  <Link
                    href={`${base}/${section.id}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center justify-center rounded-full border px-3 text-sm transition-colors",
                      active
                        ? "border-accent bg-accent/10 font-medium text-fg"
                        : "border-line text-muted hover:text-fg",
                    )}
                  >
                    {section.label} · {section.short}
                  </Link>
                </li>
              );
            })}
        </ul>
      )}
    </nav>
  );
}
