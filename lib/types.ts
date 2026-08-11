// ============================================================
// RoadToMajor — Tipos centrales del simulador
// ============================================================

export type Role = "Entry" | "Lurker" | "AWP" | "Support" | "IGL";

export type Region = "SA" | "NA" | "EU";

export type Phase =
  | "faceit" // Fase 1: El barro de FACEIT
  | "tier3_ar" // Fase 2: Escena Argentina
  | "tier2_sa" // Fase 3: Tier 2 Sudamericano
  | "tier1_eu" // Fase 4: Salto a Europa / Tier 1
  | "major"; // Fase 5: El CS2 Major

export interface Stats {
  aim: number; // Puntería / mecánica
  utility: number; // Utility / lectura del juego ("Brains")
  clutch: number; // Clutch / Mindset bajo presión
  mental: number; // Mental / resistencia al tilt
  comm: number; // Comunicación / IGL-ability
}

export type StatKey = keyof Stats;

export interface Character {
  nickname: string;
  role: Role;
  region: Region;
  age: number; // arranca en 16
  stats: Stats;
  hltvRating: number; // promedio histórico
  form: number; // -100 a 100, estado de forma actual (afecta próximos partidos)
  tilt: number; // 0 a 100, nivel de tilteo acumulado
  money: {
    ars: number;
    usd: number;
  };
  inventory: SkinItem[];
  team: Team | null;
  reputation: number; // 0-100, prestigio en la escena
  titles: string[];
  careerStats: {
    matchesPlayed: number;
    matchesWon: number;
    totalKills: number;
    totalDeaths: number;
    prizeMoneyUsd: number;
  };
}

export interface SkinItem {
  id: string;
  name: string;
  priceUsd: number;
  confidenceBoost: number; // impacta "form" al equiparlo
}

export interface Team {
  id: string;
  name: string;
  tier: "SA_T3" | "SA_T2" | "EU_T1" | "SA_LOCAL";
  region: Region;
  roster: string[]; // nombres de NPCs
  description: string;
}

export interface GameEvent {
  id: string;
  phase: Phase | "any";
  title: string;
  description: string;
  choices: GameChoice[];
  // condición opcional para que el evento aparezca
  condition?: (c: Character) => boolean;
  weight?: number; // probabilidad relativa
}

export interface GameChoice {
  label: string;
  // efecto sobre el personaje al elegir esta opción
  apply: (c: Character) => { character: Character; log: string };
}

export interface MatchResult {
  opponent: string;
  won: boolean;
  rating: number;
  kills: number;
  deaths: number;
  adr: number;
  clutchWon: boolean | null;
  narrative: string;
}

export interface MonthlyFocus {
  key: "dm" | "vod" | "lineups" | "rest" | "team_practice";
  label: string;
  description: string;
}

export interface SaveGame {
  id?: string;
  user_id?: string;
  character: Character;
  phase: Phase;
  month: number; // mes acumulado desde el inicio (0 = enero de año 1)
  log: string[];
  created_at?: string;
  updated_at?: string;
}

export interface LeaderboardEntry {
  id?: string;
  nickname: string;
  titles: number;
  hltv_rating: number;
  prize_money_usd: number;
  final_team: string;
  created_at?: string;
}
