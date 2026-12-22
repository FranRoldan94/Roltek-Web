import type { ReactNode } from "react";

/** Opening block shared by interior pages. */
export function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="container-site animate-stagger pt-16 sm:pt-24">
      {eyebrow && <p className="mb-3 font-semibold text-swift">{eyebrow}</p>}
      <h1 className="max-w-4xl text-headline font-semibold text-balance">{title}</h1>
      {intro && <p className="mt-6 max-w-2xl text-xl leading-relaxed text-muted">{intro}</p>}
      {children}
    </header>
  );
}
