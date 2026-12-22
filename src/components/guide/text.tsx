"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { GuideText } from "@/i18n/dictionaries/guide.en";

const TextContext = createContext<GuideText | null>(null);

/** Shares the translated interface texts with the guide's client components. */
export function GuideTextProvider({ text, children }: { text: GuideText; children: ReactNode }) {
  return <TextContext value={text}>{children}</TextContext>;
}

export function useGuideText() {
  const text = useContext(TextContext);
  if (!text) throw new Error("useGuideText must be used inside GuideTextProvider");
  return text;
}
