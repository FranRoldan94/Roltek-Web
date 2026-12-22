import Link from "next/link";
import { cn } from "@/lib/utils";

/** Typographic wordmark. */
export function Logo({
  href,
  label,
  className,
}: {
  href: string;
  label: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "inline-flex min-h-11 items-center text-[1.0625rem] font-semibold tracking-tight text-fg",
        className,
      )}
    >
      ROLTEK
    </Link>
  );
}
