import { ImageResponse } from "next/og";
import { BrandMark } from "@/components/ui/brand-mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon for iOS: the symbol on an opaque square (iOS rounds it). */
export default function AppleIcon() {
  return new ImageResponse(<BrandMark size={size.width} rounded={false} />, size);
}
