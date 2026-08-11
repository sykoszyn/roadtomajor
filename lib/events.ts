import { Character, GameEvent } from "./types";

// ============================================================
// Eventos narrativos — cultura CS2 argentina/sudamericana
// Cada evento aplica un efecto sobre stats, mental, tilt, plata, etc.
// ============================================================

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

export const EVENTS: GameEvent[] = [
  {
    id: "ping_60ms",
    phase: "faceit",
    title: "60 de ping en server de San Pablo",
    description:
      "Te toca jugar una pug importante en un server de San Pablo. Vos tenés 60ms, el resto de los brasileños juega con 5ms. Un rusheador te agarra doblado en un ángulo que ni viste venir.",
    choices: [
      {
        label: "Bancarte el ping y jugar más pasivo",
        apply: (c) => {
          const character = { ...c, stats: { ...c.stats, mental: clamp(c.stats.mental + 2) } };
          return { character, log: "Aprendiste a jugar con desventaja de ping. +2 Mental." };
        }
      },
      {
        label: "Tiltear y mandar fruta en el chat de voz",
        apply: (c) => {
          const character = { ...c, tilt: clamp(c.tilt + 15), form: clamp(c.form - 10, -100, 100) };
          return { character, log: "Te fuiste al pasto en el chat de voz. +15 Tilt, -10 Forma." };
        }
      }
    ]
  },
  {
    id: "fala_muito",
    phase: "tier2_sa",
    title: '"Fala muito, joga pouco"',
    description:
      "En la vuelta de un mapa cerrado contra un equipo brasileño, un rival te tira la clásica: hablás mucho pero jugás poco. Toda la sala del Discord se prende fuego.",
    choices: [
      {
        label: "Responder con froteo picante en el chat",
        apply: (c) => {
          const character = { ...c, reputation: clamp(c.reputation + 5), tilt: clamp(c.tilt + 5) };
          return { character, log: "Te ganaste el respeto de la comunidad por la respuesta. +5 Reputación, +5 Tilt." };
        }
      },
      {
        label: "Ignorar y concentrarte en el próximo round",
        apply: (c) => {
          const character = { ...c, stats: { ...c.stats, mental: clamp(c.stats.mental + 3) } };
          return { character, log: "Mantuviste la cabeza fría. +3 Mental." };
        }
      }
    ]
  },
  {
    id: "sueldo_ars_usd",
    phase: "tier3_ar",
    title: "El sueldo: ¿pesos o dólares?",
    description:
      "La organización te ofrece renovar contrato, pero el mánager quiere pagarte en pesos argentinos con la inflación pisándote los talones, no en dólares como esperabas.",
    choices: [
      {
        label: "Exigir el pago en USD o te vas",
        apply: (c) => {
          const character = { ...c, reputation: clamp(c.reputation - 5), money: { ...c.money, usd: c.money.usd + 500 } };
          return { character, log: "Negociaste fuerte y conseguiste dólares, pero quedaste marcado como 'difícil'. -5 Reputación, +500 USD." };
        }
      },
      {
        label: "Aceptar en pesos por lealtad al equipo",
        apply: (c) => {
          const character = { ...c, reputation: clamp(c.reputation + 8), money: { ...c.money, ars: c.money.ars + 300000 } };
          return { character, log: "El equipo valoró tu compromiso. +8 Reputación, +300.000 ARS." };
        }
      }
    ]
  },
  {
    id: "bardeo_twitter",
    phase: "tier2_sa",
    title: "Bardeo en Twitter/X",
    description:
      "Después de una derrota fea, un ex compañero te tira un palito pasivo-agresivo en Twitter/X. Los replies ya se están llenando de gente picando el boleto.",
    choices: [
      {
        label: "Contestar fuerte y armar el numerito",
        apply: (c) => {
          const character = { ...c, reputation: clamp(c.reputation + 10), stats: { ...c.stats, mental: clamp(c.stats.mental - 5) } };
          return { character, log: "El numerito se hizo viral. +10 Reputación, -5 Mental." };
        }
      },
      {
        label: "No entrar en el juego y enfocarte en entrenar",
        apply: (c) => {
          const character = { ...c, stats: { ...c.stats, aim: clamp(c.stats.aim + 2), mental: clamp(c.stats.mental + 2) } };
          return { character, log: "Canalizaste la bronca en la práctica. +2 Aim, +2 Mental." };
        }
      }
    ]
  },
  {
    id: "trasnoche_discord",
    phase: "faceit",
    title: "Humo hasta las 5 AM",
    description:
      "El grupo de Discord se prende con una scrim informal que termina en pugs hasta las 5 de la mañana. Mañana tenés clase/laburo, pero el squad está on fire.",
    choices: [
      {
        label: "Quedarte jugando toda la noche",
        apply: (c) => {
          const character = { ...c, stats: { ...c.stats, aim: clamp(c.stats.aim + 3) }, tilt: clamp(c.tilt + 8) };
          return { character, log: "Subiste el aim a fuerza de trasnoche, pero el cuerpo lo empieza a facturar. +3 Aim, +8 Tilt." };
        }
      },
      {
        label: "Irte a dormir temprano como un profesional",
        apply: (c) => {
          const character = { ...c, stats: { ...c.stats, mental: clamp(c.stats.mental + 3) }, tilt: clamp(c.tilt - 5) };
          return { character, log: "Priorizaste el descanso. +3 Mental, -5 Tilt." };
        }
      }
    ]
  },
  {
    id: "oferta_boot_camp_eu",
    phase: "tier1_eu",
    title: "Bootcamp en Europa",
    description:
      "Una organización europea te invita a un bootcamp de prueba de tres semanas. Es la oportunidad, pero implica dejar todo en Sudamérica por un tiempo indefinido.",
    choices: [
      {
        label: "Ir con todo, aunque duela dejar la familia",
        apply: (c) => {
          const character = { ...c, reputation: clamp(c.reputation + 12), stats: { ...c.stats, comm: clamp(c.stats.comm + 3) } };
          return { character, log: "El bootcamp te abrió la cabeza táctica. +12 Reputación, +3 Comunicación." };
        }
      },
      {
        label: "Pedir tiempo para pensarlo",
        apply: (c) => {
          const character = { ...c, reputation: clamp(c.reputation - 3) };
          return { character, log: "La duda se notó. La organización siguió mirando otras opciones. -3 Reputación." };
        }
      }
    ]
  },
  {
    id: "skin_karambit",
    phase: "any",
    title: "El mercado de skins",
    description:
      "Con la guita del último torneo, se te cruza un Karambit | Fade en el mercado. Es carísimo, pero decile que no a un cuchillo así.",
    choices: [
      {
        label: "Comprarlo (aunque duela el bolsillo)",
        apply: (c) => {
          const cost = 800;
          const character = {
            ...c,
            money: { ...c.money, usd: Math.max(0, c.money.usd - cost) },
            form: clamp(c.form + 8, -100, 100),
            inventory: [...c.inventory, { id: "karambit_fade", name: "Karambit | Fade", priceUsd: cost, confidenceBoost: 8 }]
          };
          return { character, log: `Te compraste el Karambit | Fade por $${cost}. +8 Forma (confianza visual).` };
        }
      },
      {
        label: "Ahorrar la plata para el futuro",
        apply: (c) => {
          const character = { ...c };
          return { character, log: "Guardaste la plata. La billetera te lo va a agradecer." };
        }
      }
    ]
  },
  {
    id: "problema_sueño_compañero",
    phase: "tier3_ar",
    title: "Un compañero se tiltea en pleno torneo",
    description:
      "Tu AWP arrancó el día con -8 y ya está mandando mensajes raros al grupo. El equipo necesita que alguien baje los decibeles antes del próximo mapa.",
    choices: [
      {
        label: "Hablar con él en privado y contenerlo",
        apply: (c) => {
          const character = { ...c, stats: { ...c.stats, comm: clamp(c.stats.comm + 4) }, reputation: clamp(c.reputation + 3) };
          return { character, log: "Bajaste la tensión del grupo. +4 Comunicación, +3 Reputación." };
        }
      },
      {
        label: "Dejarlo pasar, no es tu problema",
        apply: (c) => {
          const character = { ...c, form: clamp(c.form - 5, -100, 100) };
          return { character, log: "El equipo quedó descoordinado para el próximo mapa. -5 Forma." };
        }
      }
    ]
  }
];

export function pickRandomEvent(character: Character, phase: string, excludeIds: string[] = []): GameEvent | null {
  const pool = EVENTS.filter(
    (e) => (e.phase === phase || e.phase === "any") && !excludeIds.includes(e.id) && (!e.condition || e.condition(character))
  );
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}
