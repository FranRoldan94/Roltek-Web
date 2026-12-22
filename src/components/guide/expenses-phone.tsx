"use client";

import { useState } from "react";
import { Coffee, Minus, Plus, Sandwich, TrainFront } from "lucide-react";
import { localeTags, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { fill } from "@/lib/utils";

/** Prices in cents, so the sums are exact. */
const items = [
  { price: 140, icon: Coffee, color: "#a2845e" },
  { price: 450, icon: Sandwich, color: "#ff9500" },
  { price: 210, icon: TrainFront, color: "#0a84ff" },
];
const MAX = 9;

/** A small working version of the expenses app built in the guide. */
export function ExpensesPhone({
  locale,
  text,
}: {
  locale: Locale;
  text: Dictionary["course"]["demo"];
}) {
  const [counts, setCounts] = useState([2, 1, 2]);
  const total = items.reduce((sum, item, i) => sum + item.price * counts[i], 0);

  const formatter = new Intl.NumberFormat(localeTags[locale].replace("_", "-"), {
    style: "currency",
    currency: "EUR",
  });
  const money = (cents: number) => formatter.format(cents / 100);
  const change = (index: number, by: number) =>
    setCounts((values) =>
      values.map((value, i) => (i === index ? Math.min(MAX, Math.max(0, value + by)) : value)),
    );

  const button =
    "flex h-11 w-10 items-center justify-center transition-[opacity,scale] duration-200 ease-spring active:scale-75 disabled:opacity-30";

  return (
    <div
      role="group"
      aria-label={text.label}
      className="mx-auto w-full max-w-[20.5rem] rounded-t-[3.25rem] border-x-[10px] border-t-[10px] border-phone bg-surface-2 px-3.5 pb-12 pt-3 lg:pb-20"
    >
      <div aria-hidden="true" className="mx-auto h-6 w-24 rounded-full bg-black" />
      <p className="mt-8 px-1.5 text-3xl font-bold tracking-tight">{text.title}</p>

      <div className="mt-4 rounded-3xl bg-raised p-4">
        <p className="text-sm text-muted">{text.total}</p>
        <p aria-live="polite" className="mt-0.5 text-4xl font-semibold tabular-nums tracking-tight">
          <span className="sr-only">{money(total)}</span>
          {/* Digits that change slide in. */}
          <span aria-hidden="true" className="flex whitespace-pre">
            {[...money(total)].map((char, i) => (
              <span key={`${i}${char}`} className="animate-digit">
                {char}
              </span>
            ))}
          </span>
        </p>
        <div aria-hidden="true" className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-surface-2">
          {items.map((item, i) => (
            <span
              key={item.color}
              className="h-full transition-[width] duration-500 ease-out-expo"
              style={{
                width: total ? `${(item.price * counts[i] * 100) / total}%` : 0,
                background: item.color,
              }}
            />
          ))}
        </div>
      </div>

      <ul className="mt-3 rounded-3xl bg-raised px-3.5 max-[374px]:px-2.5">
        {items.map(({ icon: Icon, price, color }, i) => {
          const name = text.items[i];
          return (
            <li
              key={color}
              className="flex min-h-[4.25rem] items-center gap-3 border-line [&+li]:border-t"
            >
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 max-[374px]:hidden items-center justify-center rounded-[0.6rem] text-white"
                style={{ background: color }}
              >
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate font-medium max-[374px]:text-sm">{name}</span>
                <span className="text-sm tabular-nums text-muted">
                  {counts[i]} × {money(price)}
                </span>
              </span>
              <span className="flex shrink-0 items-center rounded-full bg-surface-2">
                <button
                  type="button"
                  aria-label={fill(text.less, { name })}
                  disabled={counts[i] === 0}
                  onClick={() => change(i, -1)}
                  className={button}
                >
                  <Minus aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label={fill(text.more, { name })}
                  disabled={counts[i] === MAX}
                  onClick={() => change(i, 1)}
                  className={button}
                >
                  <Plus aria-hidden="true" className="size-4" />
                </button>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
