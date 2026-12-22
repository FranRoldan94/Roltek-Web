"use client";

import { useState } from "react";
import { useGuideText } from "./text";

export function CopyCode({ source }: { source: string }) {
  const text = useGuideText();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(source);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    setTimeout(() => setStatus("idle"), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-11 px-3 text-sm text-muted transition-colors hover:text-fg"
    >
      <span aria-live="polite">
        {status === "copied" ? text.copied : status === "failed" ? text.copyFailed : text.copy}
      </span>
      <span className="sr-only"> {text.copyWhat}</span>
    </button>
  );
}
