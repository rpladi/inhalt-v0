import { useId } from "react";

/**
 * Clapper, Inhalt's character. A soft orange body with a slate clapper lid for a hat.
 * The lid, eyes and mouth carry the expression, so it still reads at 24 px.
 * Motion lives in globals.css (.clapper-*) and switches off under prefers-reduced-motion.
 */
export type MascotState = "idle" | "thinking" | "listening" | "working" | "success" | "attention" | "error";
export type MascotSize = "xs" | "sm" | "md" | "lg" | "xl";

const PX: Record<MascotSize, number> = { xs: 24, sm: 36, md: 64, lg: 120, xl: 180 };

export const MASCOT_LABEL: Record<MascotState, string> = {
  idle: "Inhalt is ready",
  thinking: "Inhalt is thinking",
  listening: "Inhalt is listening",
  working: "Inhalt is updating the record",
  success: "Inhalt finished",
  attention: "Inhalt needs you",
  error: "Inhalt can't reach a source",
};

const INK = "#27272a";

function Eyes({ state }: { state: MascotState }) {
  switch (state) {
    case "success":
      return (
        <g fill="none" stroke={INK} strokeWidth="3.6" strokeLinecap="round">
          <path d="M41 74q6-8 12 0" />
          <path d="M67 74q6-8 12 0" />
        </g>
      );
    case "working":
      return (
        <g fill={INK}>
          <ellipse cx="47" cy="76" rx="5.2" ry="3.6" />
          <ellipse cx="73" cy="76" rx="5.2" ry="3.6" />
        </g>
      );
    case "error":
      return (
        <g>
          <g fill={INK}>
            <ellipse cx="47" cy="74" rx="5" ry="6" />
            <ellipse cx="73" cy="74" rx="5" ry="6" />
          </g>
          {/* heavy lids */}
          <g fill="#fff">
            <rect x="40" y="65" width="14" height="7" />
            <rect x="66" y="65" width="14" height="7" />
          </g>
          <g fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round">
            <path d="M40 64l12 3" />
            <path d="M80 64l-12 3" />
          </g>
        </g>
      );
    default: {
      const big = state === "listening" || state === "attention";
      const dx = state === "thinking" ? 2.5 : 0;
      const dy = state === "thinking" ? -3 : 0;
      return (
        <g className="clapper-eyes">
          <g fill={INK}>
            <ellipse cx={47 + dx} cy={73 + dy} rx={big ? 6 : 5} ry={big ? 8 : 7} />
            <ellipse cx={73 + dx} cy={73 + dy} rx={big ? 6 : 5} ry={big ? 8 : 7} />
          </g>
          <g fill="#fff">
            <circle cx={49 + dx} cy={70 + dy} r="1.9" />
            <circle cx={75 + dx} cy={70 + dy} r="1.9" />
          </g>
          {state === "attention" && (
            <g fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round">
              <path d="M40 60q6-4 12-1" />
              <path d="M80 60q-6-4-12-1" />
            </g>
          )}
        </g>
      );
    }
  }
}

function Mouth({ state }: { state: MascotState }) {
  const stroke = { fill: "none", stroke: INK, strokeWidth: 2.8, strokeLinecap: "round" as const };
  switch (state) {
    case "success":
      return <path d="M52 85q8 8 16 0" {...stroke} />;
    case "thinking":
      return <circle cx="64" cy="87" r="2.4" fill={INK} />;
    case "listening":
    case "attention":
      return <ellipse cx="60" cy="87" rx="3.2" ry="3.8" fill={INK} />;
    case "working":
      return <path d="M55 87h10" {...stroke} />;
    case "error":
      return <path d="M54 89q6-5 12 0" {...stroke} />;
    default:
      return <path d="M54 85q6 5 12 0" {...stroke} />;
  }
}

function Extras({ state }: { state: MascotState }) {
  switch (state) {
    case "thinking":
      return (
        <g className="clapper-dots" fill="#6366f1">
          <circle cx="100" cy="22" r="3.4" />
          <circle cx="110" cy="14" r="2.6" />
          <circle cx="116" cy="5" r="1.9" />
        </g>
      );
    case "listening":
      return (
        <g className="clapper-arcs" fill="none" stroke="#6366f1" strokeWidth="3" strokeLinecap="round">
          <path d="M108 62q5 8 0 16" />
          <path d="M114 56q9 14 0 28" />
        </g>
      );
    case "success":
      return (
        <g className="clapper-check">
          <circle cx="102" cy="100" r="12" fill="#22c55e" />
          <path d="M96 100l4 4 8-8" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    case "attention":
      return <rect className="clapper-ring" x="10" y="28" width="100" height="88" rx="34" fill="none" stroke="#f97316" strokeWidth="3" />;
    case "error":
      return (
        <g>
          <circle cx="102" cy="100" r="12" fill="#fff" stroke="#e4e4e7" strokeWidth="2" />
          <path d="M102 94v7" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="102" cy="106" r="1.9" fill="#ef4444" />
        </g>
      );
    default:
      return null;
  }
}

export function Mascot({
  state = "idle",
  size = "md",
  label,
  decorative = false,
  className = "",
}: {
  state?: MascotState;
  size?: MascotSize;
  /** Accessible name. Defaults to a description of the state. */
  label?: string;
  /** True when text beside the mascot already says what it is doing. */
  decorative?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const px = PX[size];
  return (
    <span className={`clapper clapper-${size} ${className}`} data-state={state} style={{ width: px, height: px }}>
      <svg
        viewBox="0 0 120 120"
        width={px}
        height={px}
        role={decorative ? undefined : "img"}
        aria-hidden={decorative ? true : undefined}
        aria-label={decorative ? undefined : (label ?? MASCOT_LABEL[state])}
      >
        <defs>
          <clipPath id={`${id}-lid`}>
            <rect x="16" y="16" width="86" height="15" rx="5" />
          </clipPath>
          <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fb923c" />
            <stop offset="1" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <g className="clapper-float">
          {/* body */}
          <rect x="14" y="30" width="92" height="84" rx="32" fill={`url(#${id}-body)`} />
          <rect x="26" y="50" width="68" height="52" rx="24" fill="#fff" />
          <ellipse className="clapper-cheek" cx="35" cy="88" rx="5" ry="3.2" fill="#fdba74" />
          <ellipse className="clapper-cheek" cx="85" cy="88" rx="5" ry="3.2" fill="#fdba74" />
          <Eyes state={state} />
          <Mouth state={state} />
          {/* clapper lid, hinged at the top left of the body */}
          <g className="clapper-lid">
            <rect x="16" y="16" width="86" height="15" rx="5" fill={INK} />
            <g clipPath={`url(#${id}-lid)`} fill="#fff">
              <path d="M30 16h9l-9 15h-9zM52 16h9l-9 15h-9zM74 16h9l-9 15h-9zM96 16h9l-9 15h-9z" />
            </g>
            <circle cx="22" cy="31" r="3.2" fill="#71717a" />
          </g>
        </g>
        <g className="clapper-extra">
          <Extras state={state} />
        </g>
      </svg>
    </span>
  );
}
