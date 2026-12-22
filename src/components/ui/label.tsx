import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Small secondary text above a title. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-sm text-muted", className)}>{children}</p>;
}
