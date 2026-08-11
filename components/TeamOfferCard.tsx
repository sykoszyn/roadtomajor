"use client";

import { Contract, Team } from "@/lib/types";
import { Users, DollarSign, Calendar, ShieldAlert } from "lucide-react";

interface TeamOffer {
  team: Team;
  contract: Contract;
}

interface TeamOfferCardProps {
  offers: TeamOffer[];
  onSign: (offer: TeamOffer) => void;
}

export default function TeamOfferCard({ offers, onSign }: TeamOfferCardProps) {
  if (offers.length === 0) return null;

  return (
    <div className="bg-cs-panel border border-hltv-yellow/30 rounded-lg p-5 space-y-3">
      <div className="flex items-center gap-2">
        <Users size={18} className="text-hltv-yellow" />
        <h3 className="font-display text-lg font-bold text-cs-text uppercase tracking-wide">
          Ofertas de equipos
        </h3>
      </div>
      <div className="grid grid-cols-1 gap-2">
        {offers.map(({ team, contract }) => (
          <button
            key={team.id}
            onClick={() => onSign({ team, contract })}
            className="text-left p-3 rounded border border-cs-border bg-cs-panel2 hover:border-hltv-yellow hover:bg-hltv-yellow/5 transition-all"
          >
            <p className="text-sm font-bold text-cs-text">{team.name}</p>
            <p className="text-xs text-cs-muted mt-1">{team.description}</p>
            <p className="text-[11px] text-cs-orange mt-1">Roster: {team.roster.join(", ")}</p>

            <div className="flex flex-wrap gap-3 mt-2.5 pt-2 border-t border-cs-border/60">
              <span className="flex items-center gap-1 text-[11px] text-emerald-400">
                <DollarSign size={12} /> ${contract.salaryUsd.toLocaleString()}/mes
              </span>
              <span className="flex items-center gap-1 text-[11px] text-cs-muted">
                <Calendar size={12} /> {contract.durationMonths} meses
              </span>
              <span className="flex items-center gap-1 text-[11px] text-cs-muted">
                <ShieldAlert size={12} /> Rol: {contract.assignedRole}
              </span>
              <span className="text-[11px] text-cs-muted">
                Cláusula: ${contract.rescissionClauseUsd.toLocaleString()}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
