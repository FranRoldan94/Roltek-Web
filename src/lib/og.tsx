import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { BrandMark } from "@/components/ui/brand-mark";
import { siteConfig } from "@/config/site";
import { OgPanel, PANEL, type OgArt } from "@/lib/og-art";
import { localizePath } from "@/lib/utils";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const FONT_DIR = path.join(process.cwd(), "src/assets/fonts");

// Fonts don't depend on the request, so they are read once per module. The read
// is synchronous on purpose: with a pending promise, images requested right
// after a cold start fail with "used IO that was not cached".
const regular = readFileSync(path.join(FONT_DIR, "Geist-Regular.ttf"));
const semibold = readFileSync(path.join(FONT_DIR, "Geist-SemiBold.ttf"));

const color = { bg: "#ffffff", plain: "#f5f5f7", fg: "#1d1d1f", muted: "#66666b" };

const PADDING = 72;
const PANEL_MARGIN = 56;

/** Image metadata for a localized route: one image with a translated alt. */
export async function ogImageMetadata(
  params: Promise<{ lang: string }> | { lang: string },
  alt: (locale: Locale) => string | Promise<string>,
) {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "en";
  return [
    {
      id: "og",
      alt: await alt(locale),
      size: ogSize,
      contentType: ogContentType,
    },
  ];
}

export async function resolveOgLocale(params: Promise<{ lang: string }>) {
  const { lang } = await params;
  return isLocale(lang) ? lang : "en";
}

type OgImageInput = {
  locale: Locale;
  /** Locale-relative path, printed as the page address. */
  path: string;
  eyebrow?: string;
  title: string;
  /** Second title line, rendered muted (used by the home hero). */
  titleMuted?: string;
  description?: string;
  /** Short facts printed in the footer row, e.g. status, year, stack. */
  meta?: string[];
  /** Device on the right. Legal pages and articles go without one. */
  art?: OgArt;
};

/** The shared ROLTEK Open Graph card: brand, title and, at most, one device. */
export async function renderOgImage({
  locale,
  path: pagePath,
  eyebrow,
  title,
  titleMuted,
  description,
  meta = [],
  art,
}: OgImageInput) {
  const host = new URL(siteConfig.url).host;
  const dict = await getDictionary(locale);
  const titleSize = titleMuted ? 66 : titleFontSize([title], art !== undefined);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: art ? color.bg : color.plain,
          color: color.fg,
          fontFamily: "Geist",
        }}
      >
        {art ? (
          <div
            style={{ position: "absolute", top: PANEL_MARGIN, right: PANEL_MARGIN, display: "flex" }}
          >
            <OgPanel art={art} dict={dict} locale={locale} />
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: art ? ogSize.width - PANEL.width - PANEL_MARGIN : ogSize.width,
            height: ogSize.height,
            // Top and bottom line up with the panel.
            padding: `${PANEL_MARGIN}px ${art ? 40 : PADDING}px ${PANEL_MARGIN}px ${PADDING}px`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontSize: 32, fontWeight: 600 }}>
            <BrandMark size={52} />
            <span style={{ marginLeft: 16 }}>{siteConfig.name}</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            {eyebrow ? (
              <div style={{ display: "flex", marginBottom: 14, fontSize: 26, color: color.muted }}>
                {eyebrow}
              </div>
            ) : null}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: titleSize,
                fontWeight: 600,
                letterSpacing: -titleSize * 0.03,
                lineHeight: 1.08,
                textWrap: "balance",
              }}
            >
              <span>{title}</span>
              {titleMuted ? <span style={{ color: color.muted }}>{titleMuted}</span> : null}
            </div>
            {description ? (
              <div style={{ marginTop: 22, fontSize: 28, lineHeight: 1.4, color: color.muted }}>
                {description}
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", fontSize: 24, color: color.muted }}>
            {meta.length > 0 ? meta.join(" · ") : `${host}${localizePath(locale, pagePath)}`}
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}

/** Long titles step down so they stay within three lines. */
function titleFontSize(lines: string[], narrow: boolean) {
  const length = Math.max(...lines.map((line) => line.length));
  if (narrow) {
    if (length <= 12) return 96;
    if (length <= 22) return 76;
    if (length <= 40) return 64;
    return 50;
  }
  if (length <= 30) return 88;
  if (length <= 60) return 72;
  if (length <= 90) return 58;
  return 48;
}
