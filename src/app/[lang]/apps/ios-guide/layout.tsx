import { getDictionary } from "@/i18n/get-dictionary";
import { GuideTextProvider } from "@/components/guide/text";
import "@/styles/guide.css";

export default async function GuideLayout({ children }: LayoutProps<"/[lang]/apps/ios-guide">) {
  const { guide } = await getDictionary();
  return <GuideTextProvider text={guide}>{children}</GuideTextProvider>;
}
