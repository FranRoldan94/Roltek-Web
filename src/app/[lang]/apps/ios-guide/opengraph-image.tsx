import { getDictionary } from "@/i18n/get-dictionary";
import { guidePath } from "@/lib/guide";
import { ogImageMetadata, renderOgImage, resolveOgLocale } from "@/lib/og";

type Props = { params: Promise<{ lang: string }> };

export function generateImageMetadata({ params }: Props) {
  return ogImageMetadata(params, async (locale) => {
    const { guide } = await getDictionary(locale);
    return `${guide.home} — ${guide.title}`;
  });
}

export default async function Image({ params }: Props) {
  const locale = await resolveOgLocale(params);
  const { guide } = await getDictionary(locale);
  return renderOgImage({
    locale,
    path: guidePath,
    eyebrow: guide.eyebrow,
    title: guide.home,
    description: guide.title,
    meta: ["Swift", "SwiftUI", "UIKit"],
    art: "phone",
  });
}
