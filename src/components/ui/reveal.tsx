import type { CSSProperties, ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
  /** Seconds to wait once the element enters the viewport. */
  delay?: number;
  /** Animate the direct children one after another instead of the whole block. */
  stagger?: boolean;
  as?: "div" | "li" | "section" | "ul" | "ol" | "dl";
};

/**
 * Fades content in once it enters the viewport. Rendered on the server and
 * visible by default: only <RevealObserver /> hides it, after hydration and
 * below the fold, so crawlers, no-JS visitors and the LCP never wait for it.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  stagger = false,
  as: Component = "div",
  ...props
}: RevealProps) {
  return (
    <Component
      {...props}
      data-reveal={stagger ? "group" : "self"}
      className={className}
      style={delay ? ({ "--reveal-delay": `${delay}s` } as CSSProperties) : undefined}
    >
      {children}
    </Component>
  );
}
