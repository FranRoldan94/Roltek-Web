import { siteConfig } from "@/config/site";
import { getDictionary } from "@/i18n/get-dictionary";
import { ogImageMetadata, renderOgImage, resolveOgLocale } from "@/lib/og";

type Props = { params: Promise<{ lang: string }> };

export function generateImageMetadata({ params }: Props) {
  return ogImageMetadata(params, async (locale) => {
    const dict = await getDictionary(locale);
    return `${dict.about.metaTitle} — ${siteConfig.name}`;
  });
}

export default async function Image({ params }: Props) {
  const locale = await resolveOgLocale(params);
  const dict = await getDictionary(locale);
  return renderOgImage({
    locale,
    path: "/about",
    eyebrow: dict.about.eyebrow,
    title: dict.about.title,
    description: dict.about.metaDescription,
    art: "portfolio",
  });
}
