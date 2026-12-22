const ANIMATED = '[class*="animate-"], .animate-stagger > *';

/**
 * Skips every entrance while the page is rebuilt in another language: the
 * reader is already looking at it, so it must not animate in again.
 * A style sheet, because React resets the attributes of <html> on the way.
 */
export function holdStill(language: string) {
  if (!("adoptedStyleSheets" in document)) return;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(
    `main :is(${ANIMATED}) { animation: none !important; }
     main :is([data-reveal], [data-reveal] *) { transition: none !important; }`,
  );
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

  const release = () => {
    // Without this, the animations would start as soon as the sheet goes away.
    for (const element of document.querySelectorAll<HTMLElement>(`main :is(${ANIMATED})`)) {
      element.style.animation = "none";
    }
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((item) => item !== sheet);
  };

  const started = performance.now();
  const wait = () => {
    const done = document.documentElement.lang === language;
    if (done || performance.now() - started > 8000) window.setTimeout(release, 400);
    else window.setTimeout(wait, 50);
  };
  wait();
}
