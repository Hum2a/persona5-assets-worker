import type { HealthStatus } from "../lib/types";

export function HealthBadge({
  health,
  compact = false,
}: {
  health: HealthStatus | null;
  compact?: boolean;
}) {
  const state = !health
    ? "pending"
    : health.ok
      ? "ok"
      : "down";

  const label =
    state === "pending"
      ? "Checking"
      : state === "ok"
        ? "Online"
        : "Degraded";

  return (
    <div className={`health health--${state} ${compact ? "health--compact" : ""}`}>
      <span className="health__dot" aria-hidden="true" />
      <div className="health__copy">
        <strong>/health</strong>
        <span>
          {label}
          {health?.latencyMs != null ? ` · ${health.latencyMs}ms` : ""}
        </span>
      </div>
      <style>{`
        .health {
          display: inline-flex;
          align-items: center;
          gap: 0.7rem;
          padding: 0.55rem 0.85rem;
          background: rgba(0, 0, 0, 0.45);
          border: 1px solid var(--p5-line);
          clip-path: polygon(0 10%, 100% 0, 100% 90%, 0 100%);
        }
        .health--compact {
          padding: 0.4rem 0.7rem;
        }
        .health__dot {
          width: 0.65rem;
          height: 0.65rem;
          border-radius: 50%;
          background: var(--p5-muted);
          animation: pulse-dot 1.6s ease-in-out infinite;
        }
        .health--ok .health__dot { background: var(--p5-ok); }
        .health--down .health__dot { background: var(--p5-danger); }
        .health__copy {
          display: flex;
          flex-direction: column;
          line-height: 1.1;
        }
        .health__copy strong {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.04em;
        }
        .health__copy span {
          font-size: 0.72rem;
          color: var(--p5-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }
        .health--compact .health__copy span { display: none; }
        @media (min-width: 520px) {
          .health--compact .health__copy span { display: block; }
        }
      `}</style>
    </div>
  );
}
