"use client";

import { MONTHLY_FOCUS_OPTIONS } from "@/lib/gameEngine";
import { MonthlyFocus } from "@/lib/types";
import { Dumbbell, Film, MapPinned, Bed, Users } from "lucide-react";

const ICONS: Record<MonthlyFocus["key"], React.ReactNode> = {
  dm: <Dumbbell size={18} />,
  vod: <Film size={18} />,
  lineups: <MapPinned size={18} />,
  rest: <Bed size={18} />,
  team_practice: <Users size={18} />
};

interface MonthlyFocusPickerProps {
  onPick: (key: MonthlyFocus["key"]) => void;
  disabled?: boolean;
}

export default function MonthlyFocusPicker({ onPick, disabled }: MonthlyFocusPickerProps) {
  return (
    <div className="bg-cs-panel border border-cs-border rounded-lg p-5">
      <h3 className="font-display text-lg font-bold text-cs-text uppercase tracking-wide mb-3">
        ¿En qué enfocás el mes?
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {MONTHLY_FOCUS_OPTIONS.map((opt) => (
          <button
            key={opt.key}
            disabled={disabled}
            onClick={() => onPick(opt.key)}
            className="flex items-start gap-3 p-3 rounded border border-cs-border bg-cs-panel2 hover:border-cs-orange hover:bg-cs-orange/10 transition-all text-left disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <div className="text-cs-orange mt-0.5">{ICONS[opt.key]}</div>
            <div>
              <p className="text-sm font-semibold text-cs-text">{opt.label}</p>
              <p className="text-xs text-cs-muted">{opt.description}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
