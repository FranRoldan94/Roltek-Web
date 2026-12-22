import type { ProjectVisual as Visual } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * Illustrative artwork used until a project has real screenshots.
 * It is decorative and hidden from assistive technology.
 */
export function ProjectVisual({ visual, className }: { visual?: Visual; className?: string }) {
  if (!visual) return null;
  return (
    <div aria-hidden="true" className={cn("flex justify-center", className)}>
      {visual === "watch" ? <Watch /> : <Phone />}
    </div>
  );
}

/** Apple Watch with the step ring. */
function Watch() {
  return (
    <svg viewBox="0 0 320 320" className="h-full">
      <path d="M108 0h104l8 70H100zM100 250h120l-8 70H108z" className="fill-surface-2" />
      <rect x="82" y="52" width="156" height="216" rx="50" className="fill-phone" />
      <rect x="238" y="118" width="9" height="42" rx="4.5" className="fill-phone" />
      <circle cx="160" cy="160" r="48" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="15" />
      <circle
        cx="160"
        cy="160"
        r="48"
        fill="none"
        className="reveal-ring animate-ring stroke-ring"
        strokeWidth="15"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="0.68 1"
        transform="rotate(-90 160 160)"
      />
    </svg>
  );
}

/** iPhone with the lessons of the guide, cropped by the tile. */
function Phone() {
  return (
    <svg viewBox="0 0 320 320" className="h-full">
      <rect x="55" y="4" width="210" height="400" rx="42" className="fill-phone" />
      <rect x="65" y="14" width="190" height="380" rx="33" className="fill-surface-2" />
      <rect x="130" y="24" width="60" height="16" rx="8" className="fill-phone" />
      <rect x="81" y="66" width="92" height="14" rx="7" className="fill-fg" />
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          <rect x="79" y={98 + row * 48} width="162" height="40" rx="12" className="fill-raised" />
          <circle
            cx="99"
            cy={118 + row * 48}
            r="7"
            strokeWidth="2"
            className={row < 2 ? "fill-swift stroke-swift" : "fill-none stroke-line-strong"}
          />
          <rect
            x="116"
            y={114 + row * 48}
            width={[84, 100, 70, 92, 80][row]}
            height="8"
            rx="4"
            className="fill-line-strong"
          />
        </g>
      ))}
    </svg>
  );
}
