import { getDictionary } from "@/i18n/get-dictionary";
import { getGuideSection, guidePath, guideSectionIds } from "@/lib/guide";
import { ogImageMetadata, renderOgImage, resolveOgLocale } from "@/lib/og";

type Props = { params: Promise<{ lang: string; section: string }> };

export function generateStaticParams() {
  return guideSectionIds.map((section) => ({ section }));
}

export function generateImageMetadata({ params }: Props) {
  return ogImageMetadata(params, async (locale) => {
    const { section: id } = await params;
    const { guide } = await getDictionary(locale);
    return getGuideSection(locale, id)?.title ?? guide.importsTitle;
  });
}

export default async function Image({ params }: Props) {
  const { section: id } = await params;
  const locale = await resolveOgLocale(params);
  const { guide } = await getDictionary(locale);
  const section = getGuideSection(locale, id);
  return renderOgImage({
    locale,
    path: `${guidePath}/${id}`,
    eyebrow: section ? `${guide.home} · ${section.label}` : guide.home,
    title: section?.title ?? guide.importsTitle,
    art: "phone",
  });
}
