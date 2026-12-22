"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useProgress } from "./progress";
import { useGuideText } from "./text";

type Item = { id: string; title: string };

/** Lesson index: collapsible on small screens, sticky column on large ones. */
export function LessonNav({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState<string>();
  const progress = useProgress();
  const text = useGuideText();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [items]);

  const list = (
    <ol className="border-l border-line text-sm">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={active === item.id ? "location" : undefined}
            className={cn(
              "-ml-px flex min-h-11 items-center justify-between gap-2 border-l py-1.5 pl-4 transition-colors lg:min-h-9",
              active === item.id
                ? "border-accent text-fg"
                : "border-transparent text-muted hover:text-fg",
            )}
          >
            {item.title}
            {progress[item.id] && (
              <span className="text-accent">
                <Check aria-hidden="true" className="size-4" />
                <span className="sr-only">{text.done}</span>
              </span>
            )}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div data-reading-hide>
      <details className="guide-disclosure rounded-xl border border-line bg-surface px-4 lg:hidden">
        <summary className="text-sm font-medium">
          {label} ({items.length})
        </summary>
        <nav aria-label={label} className="pb-4">
          {list}
        </nav>
      </details>
      <nav
        aria-label={label}
        className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto lg:block"
      >
        <p className="mb-4 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-muted">
          {label}
        </p>
        {list}
      </nav>
    </div>
  );
}
