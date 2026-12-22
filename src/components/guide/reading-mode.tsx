"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight, BookOpen, X } from "lucide-react";
import { createBrowserStore } from "@/lib/browser-store";
import { cn, fill } from "@/lib/utils";
import { useGuideText } from "./text";

const PARAM = "read";

const themes = ["dark", "sepia", "light"] as const;
const scales = [0.9, 1, 1.15, 1.3, 1.5, 1.75];
const leadings = [1.55, 1.7, 2];

type Settings = { theme: (typeof themes)[number]; scale: number; leading: number };
const settingsStore = createBrowserStore<Settings>("ios-guide-reading", {
  theme: "dark",
  scale: 1,
  leading: 1.7,
});

/*
 * The open lesson lives in the URL (?read=<id>): it can be shared, and the
 * phone's back gesture leaves the reading mode instead of the page.
 */
const urlListeners = new Set<() => void>();
const readUrl = () => new URLSearchParams(window.location.search).get(PARAM);
function subscribeUrl(listener: () => void) {
  urlListeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    urlListeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}
function writeUrl(method: "pushState" | "replaceState", url: string) {
  window.history[method](null, "", url);
  urlListeners.forEach((listener) => listener());
}

const ReadingContext = createContext<(id: string) => void>(() => {});

export function ReadingMode({
  lessons,
  children,
}: {
  lessons: { id: string; title: string }[];
  children: ReactNode;
}) {
  const param = useSyncExternalStore(subscribeUrl, readUrl, () => null);
  const index = lessons.findIndex((lesson) => lesson.id === param);
  const current = index >= 0 ? lessons[index] : undefined;
  const currentId = current?.id;

  const pushed = useRef(false);
  const lastId = useRef<string>(undefined);

  const open = useCallback((id: string) => {
    pushed.current = true;
    // Leaving goes back in history: the page then returns to the lesson being
    // read, not to the position the browser remembers.
    window.history.scrollRestoration = "manual";
    writeUrl("pushState", `?${PARAM}=${id}`);
  }, []);

  const close = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    } else {
      writeUrl("replaceState", window.location.pathname);
    }
  }, []);

  // Shows one lesson, with its in-depth explanation already open.
  useEffect(() => {
    if (!currentId) {
      const id = lastId.current;
      if (!id) return;
      lastId.current = undefined;
      pushed.current = false;
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
      window.history.scrollRestoration = "auto";
      document
        .querySelector<HTMLElement>(`[data-reading-trigger="${id}"]`)
        ?.focus({ preventScroll: true });
      return;
    }

    lastId.current = currentId;
    const root = document.documentElement;
    const lesson = document.getElementById(currentId);
    const closed = [...(lesson?.querySelectorAll<HTMLDetailsElement>("[data-deep]:not([open])") ?? [])];
    closed.forEach((details) => (details.open = true));
    root.dataset.reading = "";
    lesson?.setAttribute("data-current", "");
    window.scrollTo({ top: 0, behavior: "instant" });
    lesson?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });

    return () => {
      closed.forEach((details) => (details.open = false));
      lesson?.removeAttribute("data-current");
      delete root.dataset.reading;
    };
  }, [currentId]);

  return (
    <ReadingContext value={open}>
      {children}
      {current && (
        <ReadingControls
          title={current.title}
          position={index + 1}
          total={lessons.length}
          previous={lessons[index - 1]}
          next={lessons[index + 1]}
          onSelect={(id) => writeUrl("replaceState", `?${PARAM}=${id}`)}
          onClose={close}
        />
      )}
    </ReadingContext>
  );
}

export function ReadButton({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  const open = useContext(ReadingContext);
  return (
    <button
      type="button"
      data-reading-hide
      data-reading-trigger={id}
      onClick={() => open(id)}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-medium text-fg transition-colors hover:bg-white/[0.05]",
        className,
      )}
    >
      <BookOpen aria-hidden="true" className="size-4 text-accent" />
      {children}
    </button>
  );
}

type ControlsProps = {
  title: string;
  position: number;
  total: number;
  previous?: { id: string; title: string };
  next?: { id: string; title: string };
  onSelect: (id: string) => void;
  onClose: () => void;
};

function ReadingControls({ title, position, total, previous, next, onSelect, onClose }: ControlsProps) {
  const settings = useSyncExternalStore(
    settingsStore.subscribe,
    settingsStore.get,
    settingsStore.getServer,
  );
  const guide = useGuideText();
  const text = guide.reader;
  const [panel, setPanel] = useState(false);
  const panelButton = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.readingTheme = settings.theme;
    root.style.setProperty("--reading-scale", String(settings.scale));
    root.style.setProperty("--reading-leading", String(settings.leading));
    return () => {
      delete root.dataset.readingTheme;
      root.style.removeProperty("--reading-scale");
      root.style.removeProperty("--reading-leading");
    };
  }, [settings]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (panel) {
        setPanel(false);
        panelButton.current?.focus();
      } else {
        onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panel, onClose]);

  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
      bar.current?.style.setProperty("--read", String(ratio));
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [title]);

  const step = useMemo(() => {
    const at = scales.indexOf(settings.scale);
    return at === -1 ? 1 : at;
  }, [settings.scale]);

  const control = "inline-flex min-h-11 items-center justify-center rounded-full px-3 text-sm text-fg";
  const option = (active: boolean) =>
    cn(
      "min-h-11 flex-1 rounded-lg border px-2 text-sm text-fg",
      active ? "border-accent bg-surface-2 font-medium" : "border-line-strong",
    );

  return (
    <div role="region" aria-label={text.controls}>
      <div className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 max-w-[44rem] items-center justify-between gap-2 px-2 sm:px-4">
          <button type="button" onClick={onClose} className={control}>
            <X aria-hidden="true" className="mr-1.5 size-4" />
            {text.exit}
            <span className="sr-only"> {text.exitWhat}</span>
          </button>
          <p className="font-mono text-xs text-muted" aria-live="polite">
            <span className="sr-only">{title}, </span>
            {fill(text.position, { n: position, total })}
          </p>
          <button
            ref={panelButton}
            type="button"
            aria-expanded={panel}
            aria-controls="reading-settings"
            aria-label={text.settings}
            onClick={() => setPanel((value) => !value)}
            className={cn(control, "min-w-11 text-lg font-semibold")}
          >
            Aa
          </button>
        </div>
        <div ref={bar} aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5">
          <div
            className="h-full origin-left bg-accent"
            style={{ transform: "scaleX(var(--read, 0))" } as CSSProperties}
          />
        </div>

        {panel && (
          <div
            id="reading-settings"
            className="mx-auto max-h-[calc(100dvh-8rem)] max-w-[44rem] space-y-4 overflow-y-auto border-t border-line px-4 py-4"
          >
            <div role="group" aria-label={text.size} className="flex items-center gap-2">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => settingsStore.set({ scale: scales[step - 1] })}
                className={cn(option(false), "disabled:border-line disabled:text-muted")}
              >
                <span aria-hidden="true">A−</span>
                <span className="sr-only">{text.smaller}</span>
              </button>
              <span aria-live="polite" className="w-16 text-center font-mono text-sm text-muted">
                {Math.round(settings.scale * 100)} %
              </span>
              <button
                type="button"
                disabled={step === scales.length - 1}
                onClick={() => settingsStore.set({ scale: scales[step + 1] })}
                className={cn(option(false), "text-lg disabled:border-line disabled:text-muted")}
              >
                <span aria-hidden="true">A+</span>
                <span className="sr-only">{text.larger}</span>
              </button>
            </div>
            <div role="group" aria-label={text.theme} className="flex gap-2">
              {themes.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  aria-pressed={settings.theme === theme}
                  onClick={() => settingsStore.set({ theme })}
                  className={option(settings.theme === theme)}
                >
                  {text.themes[theme]}
                </button>
              ))}
            </div>
            <div role="group" aria-label={text.leading} className="flex gap-2">
              {leadings.map((leading, i) => (
                <button
                  key={leading}
                  type="button"
                  aria-pressed={settings.leading === leading}
                  onClick={() => settingsStore.set({ leading })}
                  className={option(settings.leading === leading)}
                >
                  {text.leadings[i]}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <nav
        aria-label={guide.lessonIndex}
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid h-16 max-w-[44rem] grid-cols-2 gap-2 px-2 sm:px-4">
          {previous ? (
            <button
              type="button"
              onClick={() => onSelect(previous.id)}
              className="flex min-w-0 items-center gap-2 text-left text-sm text-fg"
            >
              <ArrowLeft aria-hidden="true" className="size-4 shrink-0 text-accent" />
              <span className="sr-only">{guide.previous}: </span>
              <span className="truncate">{previous.title}</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button
              type="button"
              onClick={() => onSelect(next.id)}
              className="flex min-w-0 items-center justify-end gap-2 text-right text-sm text-fg"
            >
              <span className="sr-only">{guide.next}: </span>
              <span className="truncate">{next.title}</span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-accent" />
            </button>
          ) : (
            <button type="button" onClick={onClose} className="text-right text-sm text-fg">
              {text.finish}
            </button>
          )}
        </div>
      </nav>
    </div>
  );
}
