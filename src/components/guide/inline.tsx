import { Fragment, type ReactNode } from "react";

/** Renders the two inline marks used in the guide: `code` and **bold**. */
export function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, i): ReactNode => {
    if (part.startsWith("`") && part.length > 2) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) {
      return (
        <strong key={i}>
          <Inline text={part.slice(2, -2)} />
        </strong>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}
