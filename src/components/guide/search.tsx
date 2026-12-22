"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Search as SearchIcon } from "lucide-react";
import type { GuideSearchEntry } from "@/lib/guide";
import { useGuideText } from "./text";

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Full-text search. The index is only downloaded when the field gets focus. */
export function GuideSearch({ base, indexUrl }: { base: string; indexUrl: string }) {
  const text = useGuideText().search;
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<GuideSearchEntry[]>();
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);

  async function load() {
    if (index || loading.current) return;
    loading.current = true;
    setFailed(false);
    try {
      const response = await fetch(indexUrl);
      if (!response.ok) throw new Error(String(response.status));
      const entries: GuideSearchEntry[] = await response.json();
      setIndex(entries.map((entry) => ({ ...entry, text: normalize(entry.text) })));
    } catch {
      setFailed(true);
    } finally {
      loading.current = false;
    }
  }

  const needle = normalize(query.trim());
  const results =
    needle && index
      ? index
          .filter((entry) => entry.text.includes(needle))
          .sort(
            (a, b) =>
              Number(normalize(b.title).includes(needle)) -
              Number(normalize(a.title).includes(needle)),
          )
      : [];

  const status = !needle
    ? ""
    : failed
      ? text.failed
      : !index
        ? text.loading
        : results.length === 0
          ? text.empty
          : `${results.length} ${results.length === 1 ? text.one : text.many}`;

  return (
    <search>
      <label htmlFor="guide-search" className="text-sm font-medium">
        {text.label}
      </label>
      <div className="relative mt-2">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted"
        />
        <input
          id="guide-search"
          type="search"
          autoComplete="off"
          placeholder={text.placeholder}
          value={query}
          onFocus={load}
          onChange={(event) => {
            setQuery(event.target.value);
            void load();
          }}
          className="h-12 w-full rounded-full border border-line-strong bg-surface pl-11 pr-4 text-base text-fg placeholder:text-muted"
        />
      </div>
      <p aria-live="polite" className="mt-3 min-h-6 text-sm text-muted">
        {status}
      </p>
      {results.length > 0 && (
        <ul className="mt-2 max-h-96 overflow-y-auto border-t border-line">
          {results.map((entry) => (
            <li key={entry.id} className="border-b border-line">
              <Link
                href={`${base}/${entry.path}`}
                className="flex min-h-12 items-center justify-between gap-4 py-2 transition-colors hover:text-accent"
              >
                {entry.title}
                <span className="shrink-0 font-mono text-xs text-muted">{entry.section}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </search>
  );
}
