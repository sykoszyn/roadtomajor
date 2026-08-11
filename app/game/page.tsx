"use client";

import { useState } from "react";
import Link from "next/link";
import { Character, GameEvent, MatchResult, MonthlyFocus, Phase, Team } from "@/lib/types";
import {
  PHASE_LABELS,
  applyMonthlyFocus,
  canAdvancePhase,
  createCharacter,
  isCareerOver,
  nextPhase,
  opponentForPhase,
  simulateMatch
} from "@/lib/gameEngine";
import { pickRandomEvent } from "@/lib/events";
import { teamsForPhase } from "@/lib/teams";
import { saveGame, submitToLeaderboard } from "@/lib/persistence";

import CharacterCreation from "@/components/CharacterCreation";
import GameHUD from "@/components/GameHUD";
import MonthlyFocusPicker from "@/components/MonthlyFocusPicker";
import EventModal from "@/components/EventModal";
import MatchSimulator from "@/components/MatchSimulator";
import TeamOfferCard from "@/components/TeamOfferCard";
import { Trophy, RefreshCw, ScrollText } from "lucide-react";

type Step = "focus" | "event" | "match" | "offer" | "end";

const MONTH_NAMES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
];

export default function GamePage() {
  const [character, setCharacter] = useState<Character | null>(null);
  const [phase, setPhase] = useState<Phase>("faceit");
  const [month, setMonth] = useState(0); // meses acumulados desde el inicio
  const [log, setLog] = useState<string[]>([]);
  const [step, setStep] = useState<Step>("focus");
  const [pendingEvent, setPendingEvent] = useState<GameEvent | null>(null);
  const [pendingMatch, setPendingMatch] = useState<MatchResult | null>(null);
  const [teamOffers, setTeamOffers] = useState<Team[]>([]);
  const [wonMajor, setWonMajor] = useState(false);
  const [majorStage, setMajorStage] = useState(0); // 0 = opening, 1 = elim, 2 = playoffs
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function pushLog(entry: string) {
    setLog((prev) => [entry, ...prev].slice(0, 40));
  }

  function handleCreate(c: Character) {
    setCharacter(c);
    pushLog(`${c.nickname} debuta en la escena. Nivel FACEIT 1. Empieza el sueño.`);
    setStep("focus");
  }

  function handleFocus(key: MonthlyFocus["key"]) {
    if (!character) return;
    const { character: updated, log: entry } = applyMonthlyFocus(character, key);
    setCharacter(updated);
    pushLog(entry);

    // ¿Dispara un evento narrativo este mes? (45% de probabilidad)
    if (Math.random() < 0.45) {
      const event = pickRandomEvent(updated, phase);
      if (event) {
        setPendingEvent(event);
        setStep("event");
        return;
      }
    }
    proceedToMatchOrClose(updated);
  }

  function handleEventChoice(choiceIndex: number) {
    if (!character || !pendingEvent) return;
    const { character: updated, log: entry } = pendingEvent.choices[choiceIndex].apply(character);
    setCharacter(updated);
    pushLog(entry);
    setPendingEvent(null);
    proceedToMatchOrClose(updated);
  }

  function proceedToMatchOrClose(c: Character) {
    // ¿Hay partido este mes? Si estás en fase Major se maneja aparte.
    const matchChance = c.team ? 0.7 : 0.5;
    if (phase !== "major" && Math.random() < matchChance) {
      const opponent = opponentForPhase(phase);
      const { result, character: afterMatch } = simulateMatch(c, opponent);
      setCharacter(afterMatch);
      setPendingMatch(result);
      setStep("match");
    } else if (phase === "major") {
      runMajorStage(c);
    } else {
      closeMonth(c);
    }
  }

  function handleMatchContinue() {
    if (!character) return;
    setPendingMatch(null);
    closeMonth(character);
  }

  function closeMonth(c: Character) {
    const newMonth = month + 1;
    let updated = c;
    if (newMonth % 12 === 0) {
      updated = { ...c, age: c.age + 1 };
      setCharacter(updated);
      pushLog(`Cumplís ${updated.age} años. El reloj de la carrera sigue corriendo.`);
    }
    setMonth(newMonth);

    // ¿Terminó la carrera por edad?
    if (isCareerOver(updated, phase, wonMajor)) {
      setStep("end");
      return;
    }

    // ¿Puede ascender de fase?
    if (phase !== "major" && canAdvancePhase(updated, phase)) {
      const np = nextPhase(phase);
      if (np) {
        const offers = teamsForPhase(np === "major" ? "tier1_eu" : np);
        if (offers.length > 0) {
          setTeamOffers(offers);
          setStep("offer");
          return;
        } else if (np === "major") {
          setPhase("major");
          pushLog("¡Clasificaste al CS2 Major! Todo el trabajo de estos años te trajo hasta acá.");
        }
      }
    }

    setStep("focus");
  }

  function handleSignTeam(team: Team) {
    if (!character) return;
    const np = nextPhase(phase) ?? phase;
    const updated: Character = { ...character, team };
    setCharacter(updated);
    setPhase(np);
    setTeamOffers([]);
    pushLog(`Fichás por ${team.name}. Arranca un nuevo capítulo: ${PHASE_LABELS[np]}.`);

    if (np === "major") {
      pushLog("¡Clasificaste al CS2 Major!");
    }
    setStep("focus");
  }

  function runMajorStage(c: Character) {
    const stageNames = ["Opening Stage", "Elimination Stage", "Gran Final"];
    const opponent = opponentForPhase("major");
    const { result, character: afterMatch } = simulateMatch(c, opponent);
    setCharacter(afterMatch);
    setPendingMatch({ ...result, narrative: `[${stageNames[majorStage]}] ${result.narrative}` });
    setStep("match");
  }

  // Continuación especial para partidos del Major (se engancha después de cerrar el modal)
  function handleMajorMatchContinue() {
    if (!character || !pendingMatch) return;
    const won = pendingMatch.won;
    setPendingMatch(null);

    if (!won) {
      pushLog(`Quedaste eliminado del Major. El sueño sigue vivo para el próximo evento.`);
      closeMonth(character);
      return;
    }

    if (majorStage >= 2) {
      // Ganaste la Gran Final
      const champion: Character = {
        ...character,
        titles: [...character.titles, "CS2 Major Champion"],
        careerStats: { ...character.careerStats, prizeMoneyUsd: character.careerStats.prizeMoneyUsd + 500000 },
        money: { ...character.money, usd: character.money.usd + 500000 }
      };
      setCharacter(champion);
      setWonMajor(true);
      pushLog("¡¡¡CAMPEONES DEL MUNDO!!! Levantás el trofeo del CS2 Major frente a todo el estadio.");
      setStep("end");
      return;
    }

    setMajorStage((s) => s + 1);
    pushLog(`Avanzás de ronda en el Major.`);
    closeMonth(character);
  }

  async function handleSubmitLeaderboard() {
    if (!character) return;
    setSaving(true);
    await submitToLeaderboard({
      nickname: character.nickname,
      titles: character.titles.length,
      hltv_rating: character.hltvRating,
      prize_money_usd: character.careerStats.prizeMoneyUsd,
      final_team: character.team?.name ?? "Free Agent"
    });
    await saveGame({ character, phase, month, log });
    setSaving(false);
    setSaved(true);
  }

  function handleRestart() {
    setCharacter(null);
    setPhase("faceit");
    setMonth(0);
    setLog([]);
    setStep("focus");
    setPendingEvent(null);
    setPendingMatch(null);
    setTeamOffers([]);
    setWonMajor(false);
    setMajorStage(0);
    setSaved(false);
  }

  // ---------------------------------------------------------------
  // Render: creación de personaje
  // ---------------------------------------------------------------
  if (!character) {
    return (
      <main className="min-h-screen px-4 py-10">
        <CharacterCreation onCreate={handleCreate} />
      </main>
    );
  }

  const monthLabel = `${MONTH_NAMES[month % 12]} · Año ${Math.floor(month / 12) + 1}`;

  // ---------------------------------------------------------------
  // Render: pantalla final de carrera
  // ---------------------------------------------------------------
  if (step === "end") {
    return (
      <main className="min-h-screen px-4 py-10 flex items-center justify-center">
        <div className="max-w-lg w-full bg-cs-panel border border-cs-border rounded-lg p-6 space-y-4 text-center">
          <Trophy size={40} className={`mx-auto ${wonMajor ? "text-hltv-yellow" : "text-cs-muted"}`} />
          <h2 className="font-display text-3xl font-bold text-cs-text">
            {wonMajor ? "¡Campeón del Major!" : "Fin de la carrera"}
          </h2>
          <p className="text-sm text-cs-muted">
            {character.nickname} se retira a los {character.age} años con un HLTV Rating histórico
            de {character.hltvRating.toFixed(2)}.
          </p>
          <div className="grid grid-cols-2 gap-3 text-left text-sm py-3 border-y border-cs-border">
            <p className="text-cs-muted">Títulos: <span className="text-cs-text font-semibold">{character.titles.length}</span></p>
            <p className="text-cs-muted">Prize money: <span className="text-cs-text font-semibold">${character.careerStats.prizeMoneyUsd.toLocaleString()}</span></p>
            <p className="text-cs-muted">Partidos: <span className="text-cs-text font-semibold">{character.careerStats.matchesPlayed}</span></p>
            <p className="text-cs-muted">Win rate: <span className="text-cs-text font-semibold">
              {character.careerStats.matchesPlayed > 0
                ? Math.round((character.careerStats.matchesWon / character.careerStats.matchesPlayed) * 100)
                : 0}%
            </span></p>
          </div>

          {!saved ? (
            <button
              onClick={handleSubmitLeaderboard}
              disabled={saving}
              className="w-full py-3 rounded bg-cs-orange text-black font-display font-bold uppercase tracking-wide disabled:opacity-50 hover:bg-cs-orangeDark transition-colors"
            >
              {saving ? "Guardando..." : "Subir al Leaderboard Global"}
            </button>
          ) : (
            <p className="text-emerald-400 text-sm">¡Carrera guardada en el Leaderboard!</p>
          )}

          <button
            onClick={handleRestart}
            className="w-full py-3 rounded border border-cs-border text-cs-text font-semibold flex items-center justify-center gap-2 hover:border-cs-orange transition-colors"
          >
            <RefreshCw size={16} /> Empezar otra carrera
          </button>
          <Link href="/" className="block text-xs text-cs-muted hover:text-cs-orange">
            Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  // ---------------------------------------------------------------
  // Render: loop principal del juego
  // ---------------------------------------------------------------
  return (
    <main className="min-h-screen px-4 py-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
        <div className="space-y-4">
          <GameHUD character={character} phase={phase} />
          <div className="bg-cs-panel border border-cs-border rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2 text-cs-muted">
              <ScrollText size={14} />
              <span className="text-[11px] uppercase tracking-widest font-semibold">Historial</span>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {log.map((entry, idx) => (
                <p key={idx} className="text-xs text-cs-muted leading-snug border-b border-cs-border/40 pb-1.5 last:border-0">
                  {entry}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="text-xs uppercase tracking-widest text-cs-muted font-semibold">{monthLabel}</div>

          {step === "focus" && (
            <MonthlyFocusPicker onPick={handleFocus} disabled={!!pendingEvent || !!pendingMatch} />
          )}

          {step === "offer" && (
            <TeamOfferCard teams={teamOffers} onSign={handleSignTeam} />
          )}

          {step === "event" && pendingEvent && (
            <EventModal event={pendingEvent} onChoice={handleEventChoice} />
          )}

          {step === "match" && pendingMatch && (
            <MatchSimulator
              result={pendingMatch}
              onContinue={phase === "major" ? handleMajorMatchContinue : handleMatchContinue}
            />
          )}
        </div>
      </div>
    </main>
  );
}
