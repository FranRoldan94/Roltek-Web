import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS: the mark in icon.svg on an opaque square (iOS rounds it). */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(#2997ff, #0066cc)",
        }}
      >
        <svg width="180" height="180" viewBox="0 0 64 64">
          <path
            d="M16 52V12h19a14 14 0 0 1 5.6 26.83L51 52H40.4l-8-12H24v12zM24 20v12h11a6 6 0 0 0 0-12z"
            fill="#fff"
            fillRule="evenodd"
          />
        </svg>
      </div>
    ),
    size,
  );
}
