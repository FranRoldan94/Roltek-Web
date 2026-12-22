import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { isLocale, type Locale } from "@/i18n/config";
import type { ProjectVisual } from "@/types/content";
import { siteConfig } from "@/config/site";
import { localizePath } from "@/lib/utils";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const FONT_DIR = path.join(process.cwd(), "src/assets/fonts");

// Fonts don't depend on the request, so they are read once per module. The read
// is synchronous on purpose: with a pending promise, images requested right
// after a cold start fail with "used IO that was not cached".
const regular = readFileSync(path.join(FONT_DIR, "Geist-Regular.ttf"));
const semibold = readFileSync(path.join(FONT_DIR, "Geist-SemiBold.ttf"));

const color = {
  bg: "#f5f5f7",
  fg: "#1d1d1f",
  muted: "#6a6a6f",
  raised: "#ffffff",
  screen: "#e8e8ed",
  line: "#c7c7cc",
  swift: "#f05138",
  ring: "#2997ff",
};

const PADDING = 72;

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
  art?: ProjectVisual;
};

/** The shared ROLTEK Open Graph card: name, title and, at most, one device. */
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
  const titleSize = titleFontSize([title, titleMuted ?? ""], art !== undefined);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: color.bg,
          color: color.fg,
          fontFamily: "Geist",
        }}
      >
        {art ? (
          <div
            style={{
              position: "absolute",
              top: art === "phone" ? 96 : 115,
              left: 770,
              display: "flex",
            }}
          >
            {art === "phone" ? <Phone /> : <Watch />}
          </div>
        ) : null}

        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: art ? 770 : ogSize.width,
            height: ogSize.height,
            padding: PADDING,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", fontSize: 28, fontWeight: 600 }}>{siteConfig.name}</div>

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
    if (length <= 12) return 88;
    if (length <= 22) return 68;
    if (length <= 40) return 58;
    return 48;
  }
  if (length <= 30) return 88;
  if (length <= 60) return 72;
  if (length <= 90) return 58;
  return 48;
}

function Watch() {
  return (
    <svg width="400" height="400" viewBox="0 0 320 320">
      <path d="M108 0h104l8 70H100zM100 250h120l-8 70H108z" fill={color.screen} />
      <rect x="82" y="52" width="156" height="216" rx="50" fill={color.fg} />
      <rect x="238" y="118" width="9" height="42" rx="4.5" fill={color.fg} />
      <circle cx="160" cy="160" r="48" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="15" />
      {/* 68% of the ring: an arc from 12 o'clock, clockwise. */}
      <path
        d={arcPath(160, 160, 48, 0.68)}
        fill="none"
        stroke={color.ring}
        strokeWidth="15"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** iPhone with the lessons of the guide, cropped by the bottom edge. */
function Phone() {
  return (
    <svg width="350" height="667" viewBox="0 0 210 400">
      <rect width="210" height="400" rx="42" fill={color.fg} />
      <rect x="10" y="10" width="190" height="380" rx="33" fill={color.screen} />
      <rect x="75" y="20" width="60" height="16" rx="8" fill={color.fg} />
      <rect x="26" y="62" width="92" height="14" rx="7" fill={color.fg} />
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          <rect x="24" y={94 + row * 48} width="162" height="40" rx="12" fill={color.raised} />
          <circle
            cx="44"
            cy={114 + row * 48}
            r="7"
            strokeWidth="2"
            fill={row < 2 ? color.swift : "none"}
            stroke={row < 2 ? color.swift : color.line}
          />
          <rect
            x="61"
            y={110 + row * 48}
            width={[84, 100, 70, 92, 80][row]}
            height="8"
            rx="4"
            fill={color.line}
          />
        </g>
      ))}
    </svg>
  );
}

function arcPath(cx: number, cy: number, r: number, fraction: number) {
  const angle = fraction * 2 * Math.PI;
  const x = cx + r * Math.sin(angle);
  const y = cy - r * Math.cos(angle);
  const largeArc = fraction > 0.5 ? 1 : 0;
  return `M${cx} ${cy - r} A${r} ${r} 0 ${largeArc} 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
}
