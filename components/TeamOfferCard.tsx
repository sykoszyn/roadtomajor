"use client";

import { Team } from "@/lib/types";
import { Users } from "lucide-react";

interface TeamOfferCardProps {
  teams: Team[];
  onSign: (team: Team) => void;
}

export default function TeamOfferCard({ teams, onSign }: TeamOfferCardProps) {
  if (teams.length === 0) return null;

  return (
    <div className="bg-cs-panel border border-hltv-yellow/30 rounded-lg p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Users size={18} className="text-hltv-yellow" />
        <h3 className="font-display text-lg font-bold text-cs-text uppercase tracking-wide">
          Ofertas de equipos
        </h3>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {teams.map((team) => (
          <button
            key={team.id}
            onClick={() => onSign(team)}
            className="text-left p-3 rounded border border-cs-border bg-cs-panel2 hover:border-hltv-yellow hover:bg-hltv-yellow/5 transition-all"
          >
            <p className="text-sm font-bold text-cs-text">{team.name}</p>
            <p className="text-xs text-cs-muted mt-1">{team.description}</p>
            <p className="text-[11px] text-cs-orange mt-1">
              Roster: {team.roster.join(", ")}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
