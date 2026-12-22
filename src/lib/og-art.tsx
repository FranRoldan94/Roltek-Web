import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { localeTags, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * The pictures of the Open Graph cards: still versions of the devices on the
 * site. They are drawn apart because the image renderer supports a small part
 * of CSS and no client components. Keep them in step with PortfolioPhone,
 * ExpensesPhone and ProjectVisual.
 */
export type OgArt = "portfolio" | "guide" | "watch";

export const PANEL = { width: 430, height: 518 };

const backgrounds: Record<OgArt, string> = {
  portfolio: "linear-gradient(165deg, #8ec5ff, #3b6ef5 58%, #5b2fc9)",
  guide: "linear-gradient(165deg, #ffb067, #f05138 62%, #d9364f)",
  watch: "#f5f5f7",
};

export function OgPanel({ art, dict, locale }: { art: OgArt; dict: Dictionary; locale: Locale }) {
  return (
    <div
      style={{
        ...PANEL,
        display: "flex",
        justifyContent: "center",
        alignItems: art === "watch" ? "center" : "flex-start",
        paddingTop: art === "watch" ? 0 : 48,
        borderRadius: 48,
        overflow: "hidden",
        backgroundImage: art === "watch" ? undefined : backgrounds[art],
        backgroundColor: art === "watch" ? backgrounds.watch : undefined,
      }}
    >
      {art === "portfolio" && <PortfolioScreen dict={dict} />}
      {art === "guide" && <ExpensesScreen dict={dict} locale={locale} />}
      {art === "watch" && <Watch />}
    </div>
  );
}

function Phone({ background, children }: { background: string; children: ReactNode }) {
  return (
    <div
      style={{
        width: 320,
        height: 640,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "14px 14px 0",
        border: "10px solid #1d1d1f",
        borderRadius: 54,
        background,
      }}
    >
      <div style={{ width: 92, height: 24, borderRadius: 12, background: "#000" }} />
      {children}
    </div>
  );
}

function PortfolioScreen({ dict }: { dict: Dictionary }) {
  const { nav, about } = dict;
  const apps = [
    { label: nav.guide, background: "linear-gradient(#ff9a4d, #f05138)", icon: icons.book },
    { label: "StepOrbit", background: "linear-gradient(#000, #000)", icon: null },
    { label: nav.projects, background: "linear-gradient(#5ac8fa, #0a7aff)", icon: icons.grid },
    { label: nav.about, background: "linear-gradient(#a78bfa, #6d3df0)", icon: icons.person },
    { label: nav.blog, background: "linear-gradient(#ffd34d, #f59e0b)", icon: icons.pen },
    { label: nav.contact, background: "linear-gradient(#5ee077, #22a83c)", icon: icons.mail },
  ];

  return (
    <Phone background="linear-gradient(#1b2c6b, #0b1027)">
      <div
        style={{
          width: "100%",
          marginTop: 26,
          padding: "16px 16px",
          display: "flex",
          flexDirection: "column",
          borderRadius: 24,
          background: "rgba(255,255,255,0.15)",
          color: "#fff",
        }}
      >
        <div style={{ fontSize: 22, fontWeight: 600 }}>{siteConfig.founder}</div>
        <div style={{ marginTop: 4, fontSize: 14, color: "rgba(255,255,255,0.8)" }}>
          {about.card.roleValue}
        </div>
      </div>
      <div style={{ width: "100%", marginTop: 24, display: "flex", flexWrap: "wrap", rowGap: 20 }}>
        {apps.map((app) => (
          <div
            key={app.label}
            style={{
              width: "33.33%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              color: "#fff",
              fontSize: 14,
            }}
          >
            <div
              style={{
                width: 66,
                height: 66,
                marginBottom: 7,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 18,
                backgroundImage: app.background,
              }}
            >
              {app.icon ? <Icon size={34}>{app.icon}</Icon> : <Ring size={42} />}
            </div>
            {app.label}
          </div>
        ))}
      </div>
    </Phone>
  );
}

function ExpensesScreen({ dict, locale }: { dict: Dictionary; locale: Locale }) {
  const { demo } = dict.course;
  const formatter = new Intl.NumberFormat(localeTags[locale].replace("_", "-"), {
    style: "currency",
    currency: "EUR",
  });
  const rows = [
    { count: 2, price: 1.4, color: "#a2845e", icon: icons.coffee },
    { count: 1, price: 4.5, color: "#ff9500", icon: icons.sandwich },
    { count: 2, price: 2.1, color: "#0a84ff", icon: icons.train },
  ];
  const total = rows.reduce((sum, row) => sum + row.count * row.price, 0);

  return (
    <Phone background="#e8e8ed">
      <div style={{ width: "100%", marginTop: 28, paddingLeft: 6, fontSize: 30, fontWeight: 600 }}>
        {demo.title}
      </div>
      <div
        style={{
          width: "100%",
          marginTop: 16,
          padding: 16,
          display: "flex",
          flexDirection: "column",
          borderRadius: 24,
          background: "#fff",
        }}
      >
        <div style={{ fontSize: 15, color: "#66666b" }}>{demo.total}</div>
        <div style={{ marginTop: 2, fontSize: 38, fontWeight: 600, letterSpacing: -1 }}>
          {formatter.format(total)}
        </div>
        <div style={{ marginTop: 14, height: 10, display: "flex", borderRadius: 5, overflow: "hidden" }}>
          {rows.map((row) => (
            <div
              key={row.color}
              style={{ width: `${((row.count * row.price) / total) * 100}%`, background: row.color }}
            />
          ))}
        </div>
      </div>
      <div
        style={{
          width: "100%",
          marginTop: 12,
          padding: "0 14px",
          display: "flex",
          flexDirection: "column",
          borderRadius: 24,
          background: "#fff",
        }}
      >
        {rows.map((row, i) => (
          <div key={row.color} style={{ height: 68, display: "flex", alignItems: "center" }}>
            <div
              style={{
                width: 38,
                height: 38,
                marginRight: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 10,
                background: row.color,
              }}
            >
              <Icon size={22}>{row.icon}</Icon>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 17, fontWeight: 600 }}>{demo.items[i]}</div>
              <div style={{ marginTop: 2, fontSize: 14, color: "#66666b" }}>
                {`${row.count} × ${formatter.format(row.price)}`}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Phone>
  );
}

function Watch() {
  return (
    <svg width="470" height="470" viewBox="0 0 320 320">
      <path d="M108 0h104l8 70H100zM100 250h120l-8 70H108z" fill="#dcdce1" />
      <rect x="82" y="52" width="156" height="216" rx="50" fill="#1d1d1f" />
      <rect x="238" y="118" width="9" height="42" rx="4.5" fill="#1d1d1f" />
      <circle cx="160" cy="160" r="48" fill="none" stroke="#454547" strokeWidth="15" />
      <path d={arc(160, 48)} fill="none" stroke="#2997ff" strokeWidth="15" strokeLinecap="round" />
    </svg>
  );
}

function Ring({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="14" fill="none" stroke="#333" strokeWidth="5" />
      <path d={arc(20, 14)} fill="none" stroke="#2997ff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** 68% of a ring: an arc from 12 o'clock, clockwise. */
function arc(center: number, radius: number) {
  const angle = 0.68 * 2 * Math.PI;
  const x = center + radius * Math.sin(angle);
  const y = center - radius * Math.cos(angle);
  return `M${center} ${center - radius} A${radius} ${radius} 0 1 1 ${x.toFixed(2)} ${y.toFixed(2)}`;
}

function Icon({ size, children }: { size: number; children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fff"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/** Lucide paths (ISC licence): its components can't run in the image renderer. */
const icons = {
  book: (
    <path d="M12 5v16M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />
  ),
  grid: (
    <path d="M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1zM4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z" />
  ),
  person: <path d="M12 3a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM20 21a8 8 0 0 0-16 0" />,
  pen: (
    <path d="M13 21h8M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
  ),
  mail: (
    <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
  ),
  coffee: (
    <path d="M10 2v2M14 2v2M6 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
  ),
  sandwich: (
    <path d="m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9M6.67 15l6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2M3 11h18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z" />
  ),
  train: (
    <path d="M8 3.1V7a4 4 0 0 0 8 0V3.1M9 15l-1-1M15 15l1-1M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5ZM8 19l-2 3M16 19l2 3" />
  ),
};
