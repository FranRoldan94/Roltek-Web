import type { Locale } from "@/i18n/config";
import type { Guide } from "@/types/guide";
import { guide as en } from "./en";
import { guide as es } from "./es";

/** Same sections and lesson ids in every language: only the texts change. */
export const guides: Record<Locale, Guide> = { es, en };
