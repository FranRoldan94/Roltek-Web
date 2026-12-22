import type { Locale } from "@/i18n/config";
import { guides } from "@/content/guides/ios";

/** Locale-relative path of the guide. */
export const guidePath = "/apps/ios-guide";
export const importsId = "imports";
export const guidePhases = [1, 2, 3, 4] as const;

/** Both languages share the same section and lesson ids. */
export const guideSectionIds = [...guides.es.sections.map((section) => section.id), importsId];

/** Lessons that include a simulator. */
export const simulatorLessons = new Set([
  "struct-class",
  "derivado",
  "estados",
  "ciclos",
  "uikit-ciclo",
  "conflictos",
  "despliegue",
]);

export function getGuideSection(locale: Locale, id: string) {
  return guides[locale].sections.find((section) => section.id === id);
}

/** Every string inside a content object, joined. */
export function plainText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") return Object.values(value).map(plainText).join(" ");
  return "";
}

export type GuideSearchEntry = {
  id: string;
  title: string;
  section: string;
  path: string;
  text: string;
};

export function guideSearchIndex(locale: Locale): GuideSearchEntry[] {
  const { sections, reference } = guides[locale];
  return [
    ...sections.flatMap((section) =>
      section.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        section: section.label,
        path: `${section.id}#${lesson.id}`,
        text: plainText(lesson),
      })),
    ),
    ...reference.map((item) => ({
      id: item.id,
      title: item.title,
      section: "Imports",
      path: `${importsId}#${item.id}`,
      text: plainText(item),
    })),
  ];
}
