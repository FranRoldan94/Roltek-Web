"use client";

import { useId, useState } from "react";
import { Check, X } from "lucide-react";
import type { GuideLesson } from "@/types/guide";
import { cn } from "@/lib/utils";
import { useGuideText } from "./text";

export function Quiz({ quiz }: { quiz: GuideLesson["quiz"] }) {
  const text = useGuideText();
  const [choice, setChoice] = useState<number>();
  const titleId = useId();
  const answered = choice !== undefined;

  return (
    <section aria-labelledby={titleId}>
      <h3 id={titleId}>{quiz.question}</h3>
      <ul className="mt-4 !list-none space-y-2 !pl-0">
        {quiz.options.map((option, i) => {
          const right = answered && i === quiz.answer;
          const wrong = answered && i === choice && !right;
          return (
            <li key={option} className="!mt-0">
              <button
                type="button"
                aria-pressed={choice === i}
                onClick={() => setChoice(i)}
                className={cn(
                  "flex min-h-12 w-full items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-fg transition-colors",
                  right
                    ? "border-(--guide-ok)"
                    : wrong
                      ? "border-(--guide-bad)"
                      : "border-line-strong hover:border-accent",
                )}
              >
                {option}
                {right && (
                  <span className="text-(--guide-ok)">
                    <Check aria-hidden="true" className="size-5" />
                    <span className="sr-only">{text.rightAnswer}</span>
                  </span>
                )}
                {wrong && (
                  <span className="text-(--guide-bad)">
                    <X aria-hidden="true" className="size-5" />
                    <span className="sr-only">{text.wrongAnswer}</span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="mt-3">
        {answered && (choice === quiz.answer ? text.right : text.wrong) + quiz.why}
      </p>
    </section>
  );
}
