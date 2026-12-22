/**
 * The ROLTEK symbol: an R drawn in one stroke. It uses inline styles only, so
 * the header, the iOS icon and the Open Graph images can all render it. Keep it
 * in step with app/icon.svg and app/favicon.ico, which are static files.
 */
export function BrandMark({ size, rounded = true }: { size: number; rounded?: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        display: "flex",
        borderRadius: rounded ? (size * 15) / 64 : 0,
        backgroundImage: "linear-gradient(#2997ff, #0066cc)",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64">
        <path
          d="M18 50V26a12 12 0 0 1 12-12h5a12 12 0 0 1 0 24h-1L46 50"
          fill="none"
          stroke="#fff"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
