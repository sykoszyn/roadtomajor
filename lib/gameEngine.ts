import { Character, MatchResult, MonthlyFocus, Phase, Role, Stats, Team } from "./types";
import { teamsForPhase } from "./teams";

// ============================================================
// Motor del simulador — RoadToMajor
// ============================================================

export const PHASE_ORDER: Phase[] = ["faceit", "tier3_ar", "tier2_sa", "tier1_eu", "major"];

export const PHASE_LABELS: Record<Phase, string> = {
  faceit: "El barro de FACEIT",
  tier3_ar: "Tier 3 · Escena Argentina",
  tier2_sa: "Tier 2 Sudamericano",
  tier1_eu: "Salto a Europa · Tier 1",
  major: "CS2 Major"
};

// Puntos de reputación/rating necesarios para avanzar de fase
export const PHASE_THRESHOLDS: Record<Phase, number> = {
  faceit: 25,
  tier3_ar: 40,
  tier2_sa: 60,
  tier1_eu: 80,
  major: 999
};

export const MONTHLY_FOCUS_OPTIONS: MonthlyFocus[] = [
  { key: "dm", label: "Deathmatch / Aim Training", description: "Rutina pura de mecánica y reflejos." },
  { key: "vod", label: "Repasar VODs / Demos", description: "Estudiar rivales y tus propios errores." },
  { key: "lineups", label: "Lineups y Utility", description: "Memorizar humos, flashes y molotovs de los mapas activos." },
  { key: "rest", label: "Descanso / Salud Mental", description: "Bajar un cambio para no quemarte." },
  { key: "team_practice", label: "Práctica en equipo (scrims)", description: "Coordinación táctica con el roster." }
];

export function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

export function createCharacter(nickname: string, role: Role, region: Character["region"]): Character {
  const base: Stats = { aim: 35, utility: 30, clutch: 25, mental: 40, comm: 25 };

  // Ajustes iniciales según el rol elegido
  const roleBoost: Record<Role, Partial<Stats>> = {
    Entry: { aim: 10, clutch: 5 },
    Lurker: { utility: 8, clutch: 8 },
    AWP: { aim: 12 },
    Support: { utility: 12, comm: 5 },
    IGL: { comm: 15, utility: 5, aim: -5 }
  };

  const boosted: Stats = { ...base };
  const b = roleBoost[role];
  (Object.keys(b) as (keyof Stats)[]).forEach((k) => {
    boosted[k] = clamp(boosted[k] + (b[k] ?? 0));
  });

  return {
    nickname: nickname || "Anon1337",
    role,
    region,
    age: 16,
    stats: boosted,
    hltvRating: 0.95,
    form: 0,
    tilt: 10,
    money: { ars: 50000, usd: 0 },
    inventory: [],
    team: null,
    reputation: 5,
    titles: [],
    careerStats: { matchesPlayed: 0, matchesWon: 0, totalKills: 0, totalDeaths: 0, prizeMoneyUsd: 0 }
  };
}

export function applyMonthlyFocus(character: Character, focusKey: MonthlyFocus["key"]): { character: Character; log: string } {
  const c = { ...character, stats: { ...character.stats } };
  switch (focusKey) {
    case "dm":
      c.stats.aim = clamp(c.stats.aim + rand(2, 5));
      c.tilt = clamp(c.tilt + rand(1, 4));
      return { character: c, log: "Semana de Deathmatch intensivo. Subió el Aim, pero también un poco el cansancio." };
    case "vod":
      c.stats.utility = clamp(c.stats.utility + rand(2, 5));
      return { character: c, log: "Repasaste demos hasta tarde. Subió Utility/lectura del juego." };
    case "lineups":
      c.stats.utility = clamp(c.stats.utility + rand(1, 3));
      c.stats.clutch = clamp(c.stats.clutch + rand(1, 3));
      return { character: c, log: "Memorizaste nuevos lineups. Subieron Utility y Clutch." };
    case "rest":
      c.tilt = clamp(c.tilt - rand(8, 15));
      c.stats.mental = clamp(c.stats.mental + rand(1, 3));
      return { character: c, log: "Semana de descanso. Bajó bastante el Tilt y subió el Mental." };
    case "team_practice":
      c.stats.comm = clamp(c.stats.comm + rand(2, 4));
      c.form = clamp(c.form + rand(2, 6), -100, 100);
      return { character: c, log: "Scrims con el equipo. Subió Comunicación y la Forma general." };
    default:
      return { character: c, log: "Mes sin cambios relevantes." };
  }
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Convierte los stats + forma + tilt en un HLTV Rating 2.0 aproximado para un partido puntual
function computeMatchRating(c: Character): number {
  const skillScore =
    c.stats.aim * 0.35 + c.stats.utility * 0.2 + c.stats.clutch * 0.2 + c.stats.mental * 0.15 + c.stats.comm * 0.1;

  const formModifier = c.form / 100; // -1 a 1
  const tiltPenalty = (c.tilt / 100) * 0.35; // hasta -0.35

  // Rating base entre ~0.55 y ~1.55
  let rating = 0.55 + (skillScore / 100) * 1.0 + formModifier * 0.25 - tiltPenalty;
  rating += (Math.random() - 0.5) * 0.3; // variación random del partido
  return Math.max(0.2, Math.round(rating * 100) / 100);
}

export function simulateMatch(character: Character, opponent: Team): { result: MatchResult; character: Character } {
  const rating = computeMatchRating(character);
  const won = rating + (Math.random() - 0.5) * 0.4 > 1.0;

  const rounds = 24 + rand(-2, 6);
  const kills = Math.round(rating * rounds * 0.62 + rand(-3, 3));
  const deaths = Math.round(rounds * 0.6 + rand(-3, 3));
  const adr = Math.round(rating * 78 + rand(-8, 8));

  let clutchWon: boolean | null = null;
  let narrative = "";

  const clutchChance = 0.3;
  if (Math.random() < clutchChance) {
    const clutchRoll = character.stats.clutch / 100 + (Math.random() - 0.5) * 0.5;
    clutchWon = clutchRoll > 0.45;
    narrative = clutchWon
      ? `1v2 en el retake, con el corazón en la boca — la cerraste y la gente en el chat explotó.`
      : `Tuviste la clutch a mano pero se te escapó por poco. Un "next map" amargo.`;
  } else {
    narrative = won
      ? `Partido sólido de principio a fin contra ${opponent.name}.`
      : `${opponent.name} fue superior en los momentos clave del mapa.`;
  }

  const result: MatchResult = {
    opponent: opponent.name,
    won,
    rating,
    kills: Math.max(0, kills),
    deaths: Math.max(0, deaths),
    adr: Math.max(0, adr),
    clutchWon,
    narrative
  };

  const newCareer = {
    matchesPlayed: character.careerStats.matchesPlayed + 1,
    matchesWon: character.careerStats.matchesWon + (won ? 1 : 0),
    totalKills: character.careerStats.totalKills + result.kills,
    totalDeaths: character.careerStats.totalDeaths + result.deaths,
    prizeMoneyUsd: character.careerStats.prizeMoneyUsd + (won ? rand(50, 400) : 0)
  };

  const newHltv = Math.round(((character.hltvRating * (newCareer.matchesPlayed - 1) + rating) / newCareer.matchesPlayed) * 100) / 100;

  const repDelta = won ? rand(2, 6) : rand(-4, 1);
  const tiltDelta = won ? rand(-4, 0) : rand(2, 8);
  const formDelta = won ? rand(3, 10) : rand(-10, -2);

  const updated: Character = {
    ...character,
    hltvRating: newHltv,
    reputation: clamp(character.reputation + repDelta),
    tilt: clamp(character.tilt + tiltDelta),
    form: clamp(character.form + formDelta, -100, 100),
    careerStats: newCareer,
    money: { ...character.money, usd: character.money.usd + (won ? rand(50, 400) : 0) }
  };

  return { result, character: updated };
}

export function opponentForPhase(phase: Phase): Team {
  const pool = teamsForPhase(phase === "major" ? "tier1_eu" : phase);
  if (pool.length === 0) {
    return { id: "generic", name: "Rival genérico", tier: "SA_LOCAL", region: "SA", roster: [], description: "" };
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export function canAdvancePhase(character: Character, phase: Phase): boolean {
  return character.reputation >= PHASE_THRESHOLDS[phase];
}

export function nextPhase(phase: Phase): Phase | null {
  const idx = PHASE_ORDER.indexOf(phase);
  if (idx === -1 || idx === PHASE_ORDER.length - 1) return null;
  return PHASE_ORDER[idx + 1];
}

// Determina si la carrera terminó (por edad límite o por ganar el Major)
export function isCareerOver(character: Character, phase: Phase, wonMajor: boolean): boolean {
  return character.age >= 29 || wonMajor;
}
