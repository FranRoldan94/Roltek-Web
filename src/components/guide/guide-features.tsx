import type { ReactNode } from "react";
import type { Dictionary } from "@/i18n/get-dictionary";
import { simulatorLessons } from "@/lib/guide";
import { highlightSwift } from "@/lib/highlight-swift";
import { cn, fill } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";

const code = `struct ExpensesView: View {
    @State private var items = Item.examples

    private var total: Decimal {
        items.reduce(0) { sum, item in
            sum + item.price * Decimal(item.count)
        }
    }

    var body: some View {
        Text(total, format: .currency(code: "EUR"))
    }
}`;

/** What the guide includes. */
export function GuideFeatures({ dict }: { dict: Dictionary }) {
  const { course } = dict;
  const { tiles } = course;

  return (
    <section aria-labelledby="inside-title" className="container-site pt-16 sm:pt-24">
      <Reveal>
        <h2 id="inside-title" className="max-w-3xl text-headline font-semibold text-balance">
          {course.inside}
        </h2>
      </Reveal>
      <Reveal stagger className="mt-10 grid gap-4 md:grid-cols-6">
        <Tile title={tiles.code.title} text={tiles.code.text} className="md:col-span-4">
          <pre
            tabIndex={0}
            role="region"
            aria-label={course.codeLabel}
            className="swift-code mt-6 overflow-x-auto rounded-2xl bg-raised p-5 font-mono text-[0.8125rem] leading-relaxed"
          >
            <code dangerouslySetInnerHTML={{ __html: highlightSwift(code) }} />
          </pre>
        </Tile>
        <Tile title={tiles.reading.title} text={tiles.reading.text} className="md:col-span-2">
          {/* The three backgrounds of the reading mode. */}
          <div aria-hidden="true" className="mt-auto flex pt-8 text-2xl font-semibold">
            {["bg-white text-[#1d1d1f]", "bg-[#f6efe2] text-[#2b2419]", "bg-black text-[#f5f5f7]"].map(
              (theme) => (
                <span
                  key={theme}
                  className={cn(
                    "-mr-3 flex size-20 items-center justify-center rounded-full border border-line-strong",
                    theme,
                  )}
                >
                  Aa
                </span>
              ),
            )}
          </div>
        </Tile>
        <Tile
          title={fill(tiles.simulators.title, { n: simulatorLessons.size })}
          text={tiles.simulators.text}
          className="md:col-span-2"
        />
        <Tile title={tiles.exercises.title} text={tiles.exercises.text} className="md:col-span-2" />
        <Tile title={tiles.progress.title} text={tiles.progress.text} className="md:col-span-2" />
      </Reveal>
    </section>
  );
}

function Tile({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col rounded-[1.75rem] bg-surface p-6 sm:p-8", className)}>
      <h3 className="text-2xl font-semibold tracking-tight text-balance">{title}</h3>
      <p className="mt-2 max-w-lg leading-relaxed text-muted">{text}</p>
      {children}
    </div>
  );
}
