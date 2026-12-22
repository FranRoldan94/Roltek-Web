import Link from "next/link";
import { BrandMark } from "@/components/ui/brand-mark";
import { cn } from "@/lib/utils";

/** Symbol and wordmark. */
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
        "inline-flex min-h-11 items-center gap-2 text-[1.0625rem] font-semibold tracking-tight text-fg",
        className,
      )}
    >
      <BrandMark size={26} />
      ROLTEK
    </Link>
  );
}
