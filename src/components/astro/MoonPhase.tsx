import type { MoonPhaseName } from "../../hooks/useSunMoon";
import "./MoonPhase.css";

interface MoonPhaseProps {
  phase: MoonPhaseName;
}

export function MoonPhase({ phase }: MoonPhaseProps) {
  if (!phase) return null;

  // Moon emoji approach - simple and reliable
  const moonEmoji: Record<string, string> = {
    "new-moon": "🌑",
    "first-quarter": "🌓",
    "full-moon": "🌕",
    "last-quarter": "🌗",
  };

  return (
    <span
      className={`moon-phase moon-${phase}`}
      title={formatPhaseName(phase)}
      style={{ fontSize: '16px', lineHeight: 1 }}
    >
      {moonEmoji[phase]}
    </span>
  );
}

function formatPhaseName(phase: MoonPhaseName): string {
  if (!phase) return "";
  return phase
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
