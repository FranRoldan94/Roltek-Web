"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import { createBrowserStore } from "@/lib/browser-store";
import { cn, fill } from "@/lib/utils";
import { useGuideText } from "./text";

/** Completed lessons, tasks and questions. Stays in this browser. */
const store = createBrowserStore<Record<string, boolean>>("ios-guia", {});

export function useProgress() {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

export function DoneButton({ id, todo, done }: { id: string; todo: string; done: string }) {
  const checked = !!useProgress()[id];
  return (
    <button
      type="button"
      onClick={() => store.set({ [id]: !checked })}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-medium transition-colors",
        checked
          ? "border border-line-strong text-fg"
          : "bg-accent-strong text-white hover:brightness-110",
      )}
    >
      {checked && <Check aria-hidden="true" className="size-4 text-accent" />}
      {checked ? done : todo}
    </button>
  );
}

export function Checklist({ items }: { items: { id: string; text: string }[] }) {
  const progress = useProgress();
  return (
    <ul className="border-t border-line">
      {items.map((item) => (
        <li key={item.id} className="border-b border-line">
          <label className="flex min-h-14 cursor-pointer items-center gap-4 py-3 leading-relaxed text-muted has-[:checked]:text-fg">
            <input
              type="checkbox"
              checked={!!progress[item.id]}
              onChange={(event) => store.set({ [item.id]: event.target.checked })}
              className="size-5 shrink-0 accent-accent-strong"
            />
            {item.text}
          </label>
        </li>
      ))}
    </ul>
  );
}

/** Progress of a group of lessons, as text and bar. */
export function ProgressBar({ ids, label }: { ids: string[]; label: string }) {
  const progress = useProgress();
  const text = useGuideText();
  const done = ids.filter((id) => progress[id]).length;
  return (
    <div>
      <p className="font-mono text-xs text-muted">
        {fill(text.progress, { done, total: ids.length })}
      </p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={ids.length}
        aria-valuenow={done}
        className="mt-2 h-1 overflow-hidden rounded-full bg-surface-2"
      >
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${(done / ids.length) * 100}%` }}
        />
      </div>
    </div>
  );
}

/** Goes to the first lesson that is still pending. */
export function ContinueLink({
  lessons,
  fallback,
}: {
  lessons: { id: string; title: string; href: string }[];
  fallback: string;
}) {
  const progress = useProgress();
  const text = useGuideText();
  const started = lessons.some((lesson) => progress[lesson.id]);
  const next = started ? lessons.find((lesson) => !progress[lesson.id]) : undefined;
  return (
    <Link
      href={next?.href ?? fallback}
      className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent-strong px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1d4ed8]"
    >
      {next ? fill(text.resume, { title: next.title }) : started ? text.review : text.start}
    </Link>
  );
}
