import Link from "next/link";
import type { ComponentProps } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const variants = {
  primary: "bg-accent-strong px-6 text-white hover:brightness-110",
  secondary: "bg-surface-2 px-6 text-fg hover:brightness-95",
  /** Text link with a chevron, for the second action of a group. */
  link: "group/link text-accent hover:underline underline-offset-4",
};

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: keyof typeof variants;
  className?: string;
  external?: boolean;
  externalLabel?: string;
};

export function ButtonLink({
  variant = "primary",
  className,
  children,
  external,
  externalLabel,
  ...props
}: ButtonLinkProps) {
  const classes = cn(
    "inline-flex min-h-11 items-center justify-center gap-1 rounded-full text-[1.0625rem] transition-[filter,scale] duration-300 ease-out-expo active:scale-95",
    variants[variant],
    className,
  );

  const content = (
    <>
      <span>{children}</span>
      {variant === "link" && <ChevronRight aria-hidden="true" className="size-4 shrink-0 transition-[translate] duration-300 ease-out-expo group-hover/link:translate-x-1" />}
    </>
  );

  if (external) {
    return (
      <a href={String(props.href)} target="_blank" rel="noreferrer" className={classes}>
        {content}
        {externalLabel && <span className="sr-only">({externalLabel})</span>}
      </a>
    );
  }

  return (
    <Link className={classes} {...props}>
      {content}
    </Link>
  );
}
