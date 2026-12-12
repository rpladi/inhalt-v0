import type { CSSProperties } from "react";

/**
 * Spool: Inhalt's companion. A warm rounded frame with a film-perforation strip down
 * one edge, two eyes and a small mouth. It nods to film without becoming a robot or a
 * sparkle. Two flat colours, so it reads at 24 px and still works at 160 px.
 *
 * Rejected concepts: a single lens (one eye reads as surveillance, which is the opposite
 * of what a private studio brain should feel like), and a notebook (the diary is the
 * habit Inhalt replaces, so it should not be the mascot).
 */
export type MascotState =
  | "idle"
  | "listening"
  | "thinking"
  | "working"
  | "done"
  | "needs-you"
  | "offline";

const ANIMATION: Partial<Record<MascotState, string>> = {
  idle: "mascot-idle",
  listening: "mascot-listening",
  thinking: "mascot-thinking",
};

const LABEL: Record<MascotState, string> = {
  idle: "Inhalt",
  listening: "Inhalt is listening",
  thinking: "Inhalt is reading a message",
  working: "Inhalt is updating the record",
  done: "Inhalt is done",
  "needs-you": "Inhalt needs you",
  offline: "Inhalt cannot reach a source",
};

export function Mascot({
  state = "idle",
  size = 32,
  className = "",
}: {
  state?: MascotState;
  size?: number;
  className?: string;
}) {
  const style: CSSProperties = { width: size, height: size };
  const eye = state === "done" ? "happy" : state === "offline" ? "soft" : "open";
  const animation = ANIMATION[state] ?? "";
  return (
    <span
      className={`inline-flex shrink-0 ${animation} ${className}`}
      style={style}
      role="img"
      aria-label={LABEL[state]}
      title={LABEL[state]}
    >
      <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
        <rect
          x="4"
          y="7"
          width="40"
          height="34"
          rx="11"
          className={state === "offline" ? "fill-base-300" : "fill-primary"}
        />
        {/* Film perforations: the one detail that says video. */}
        <g className={state === "offline" ? "fill-base-100/70" : "fill-primary-content/55"}>
          <rect x="8" y="12" width="4" height="5" rx="1.6" />
          <rect x="8" y="21.5" width="4" height="5" rx="1.6" />
          <rect x="8" y="31" width="4" height="5" rx="1.6" />
        </g>
        <rect x="16" y="12" width="24" height="24" rx="8" className="fill-base-100" />
        {eye === "happy" ? (
          <g className="stroke-base-content" strokeWidth="2.4" strokeLinecap="round" fill="none">
            <path d="M21 23.5c.9-1.4 2.6-1.4 3.5 0" />
            <path d="M30 23.5c.9-1.4 2.6-1.4 3.5 0" />
          </g>
        ) : (
          <g className={eye === "soft" ? "fill-base-content/40" : "fill-base-content"}>
            <circle cx="23" cy="23" r="2.4" />
            <circle cx="32" cy="23" r="2.4" />
          </g>
        )}
        {state === "listening" ? (
          <g className="stroke-base-content/70" strokeWidth="2" strokeLinecap="round">
            <path d="M24 29.5h8" />
          </g>
        ) : (
          <path
            d="M24 29.5c1.6 1.7 4.4 1.7 6 0"
            className="stroke-base-content/70"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        )}
        {state === "needs-you" && <circle cx="41" cy="10" r="5" className="fill-warning stroke-base-100" strokeWidth="2" />}
        {state === "working" && (
          <circle cx="41" cy="10" r="5" className="fill-secondary stroke-base-100 mascot-listening" strokeWidth="2" />
        )}
      </svg>
    </span>
  );
}

/** The mascot with a line of its own, for greetings and empty states. */
export function MascotSays({
  state = "idle",
  size = 40,
  title,
  children,
}: {
  state?: MascotState;
  size?: number;
  title?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <Mascot state={state} size={size} />
      <div className="min-w-0">
        {title && <p className="font-semibold leading-snug">{title}</p>}
        {children && <div className="text-sm text-base-content/70 leading-snug">{children}</div>}
      </div>
    </div>
  );
}
