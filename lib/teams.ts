import { Team } from "./types";

// ============================================================
// Equipos de la escena — Argentina, Sudamérica y Tier 1 mundial
// ============================================================

export const LOCAL_TEAMS: Team[] = [
  {
    id: "rtt100",
    name: "RTT100",
    tier: "SA_LOCAL",
    region: "SA",
    roster: ["NikoM", "Straka", "FRANAR", "bichop", "un pibe de FPL-C"],
    description:
      "La organización más querida (y más memeada) de la comunidad argentina. Fichar acá es entrar directo a los streams de la escena y a la presión de los hinchas que viven pegados al Discord."
  },
  {
    id: "sa_qualy",
    name: "Sudamérica Qualy Corp",
    tier: "SA_LOCAL",
    region: "SA",
    roster: ["un lurker con 400 de ping mental", "un IGL trasnochado", "un AWP que solo tira sin utility"],
    description: "Un roster amateur armado en un fin de semana para jugar una qualifier abierta. Presupuesto: cero. Ambición: toda."
  }
];

export const TIER2_SA_TEAMS: Team[] = [
  { id: "bestia", name: "Bestia", tier: "SA_T2", region: "SA", roster: ["kNgV-", "dgt", "SHOOWTiME"], description: "Equipo brasileño consistente en Tier 2, temido por su disciplina táctica." },
  { id: "kru", name: "KRÜ Esports", tier: "SA_T2", region: "SA", roster: ["dgt", "Insani", "havoc"], description: "El histórico argentino-brasileño, con mística de haber tocado el Tier 1." },
  { id: "oddik", name: "ODDIK", tier: "SA_T2", region: "SA", roster: ["yuurih", "biguzera", "KSCERATO jr."], description: "Roster brasileño explosivo, entry fraggers que no le tienen miedo a nada." },
  { id: "redcanids", name: "RED Canids", tier: "SA_T2", region: "SA", roster: ["saffee", "trk", "nqz"], description: "Joven, agresivo, y con la presión de la torcida brasileña todo el tiempo." },
  { id: "pain", name: "paiN Gaming", tier: "SA_T2", region: "SA", roster: ["snow", "biguzera", "kNgV-"], description: "Uno de los grandes de Brasil, con historial de Majors." },
  { id: "imperial", name: "Imperial", tier: "SA_T2", region: "SA", roster: ["fnx", "duda", "roxxy"], description: "Organización brasileña tradicional, siempre peleando el título regional." },
  { id: "mibr", name: "MIBR", tier: "SA_T2", region: "SA", roster: ["exit", "malbsMd", "artzin"], description: "El nombre más pesado de la historia sudamericana, con toda la presión que eso implica." }
];

export const TIER1_EU_TEAMS: Team[] = [
  { id: "vitality", name: "Team Vitality", tier: "EU_T1", region: "EU", roster: ["ZywOo", "apEX", "Spinx"], description: "El mejor equipo del mundo. Un bootcamp acá te cambia la carrera." },
  { id: "spirit", name: "Team Spirit", tier: "EU_T1", region: "EU", roster: ["donk", "chopper", "sh1ro"], description: "La nueva generación rusa, agresiva y sin techo." },
  { id: "navi", name: "Natus Vincere", tier: "EU_T1", region: "EU", roster: ["b1t", "iM", "jL"], description: "Historia viva del competitivo, con una hinchada gigante." },
  { id: "faze", name: "FaZe Clan", tier: "EU_T1", region: "EU", roster: ["karrigan", "broky", "frozen"], description: "Estrellas mediáticas y calidad de Major." },
  { id: "mouz", name: "MOUZ", tier: "EU_T1", region: "EU", roster: ["torzsi", "xertioN", "Jimpphat"], description: "Ascenso meteórico con una mezcla de talento joven europeo." },
  { id: "g2", name: "G2 Esports", tier: "EU_T1", region: "EU", roster: ["NiKo", "m0NESY", "HooXi"], description: "Talento crudo y una IGL que arma sistemas complejos." },
  { id: "liquid", name: "Team Liquid", tier: "EU_T1", region: "EU", roster: ["NAF", "oSee", "Grim"], description: "El proyecto norteamericano más consistente de la era CS2." }
];

export const ALL_TEAMS = [...LOCAL_TEAMS, ...TIER2_SA_TEAMS, ...TIER1_EU_TEAMS];

export function teamsForPhase(phase: string): Team[] {
  switch (phase) {
    case "tier3_ar":
      return LOCAL_TEAMS;
    case "tier2_sa":
      return TIER2_SA_TEAMS;
    case "tier1_eu":
    case "major":
      return TIER1_EU_TEAMS;
    default:
      return [];
  }
}
