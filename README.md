# RoadToMajor 🎯

Simulador narrativo/RPG de carrera competitiva de **Counter-Strike 2**, ambientado en la escena
argentina y sudamericana. Arrancás como FACEIT Level 1 jugando pugs de madrugada y tomás
decisiones mes a mes hasta (con suerte) levantar un CS2 Major.

## Stack

- **Next.js 15** (App Router, React 19, TypeScript)
- **Tailwind CSS** — tema oscuro estilo HLTV/FACEIT (`#ff7b00` naranja CS2, `#ffcc33` amarillo HLTV)
- **lucide-react** para iconografía
- **Supabase** (Postgres + RLS) para guardado de partidas y leaderboard global, con **fallback
  automático a `localStorage`** si no está configurado — el juego funciona sin backend.

## Estructura del proyecto

```
roadtomajor/
├── app/
│   ├── layout.tsx          # Layout raíz, fuentes y metadata
│   ├── globals.css         # Tema Tailwind + tipografías
│   ├── page.tsx            # Landing (hero + leaderboard)
│   └── game/
│       └── page.tsx        # Orquestador del loop de juego (máquina de estados)
├── components/
│   ├── CharacterCreation.tsx
│   ├── GameHUD.tsx
│   ├── StatBar.tsx
│   ├── MonthlyFocusPicker.tsx
│   ├── EventModal.tsx
│   ├── MatchSimulator.tsx
│   ├── TeamOfferCard.tsx
│   └── Leaderboard.tsx
├── lib/
│   ├── types.ts             # Tipos centrales (Character, Team, GameEvent, etc.)
│   ├── gameEngine.ts         # Motor: creación de personaje, simulación de partidos, fases
│   ├── events.ts             # Banco de eventos narrativos (cultura AR/SA)
│   ├── teams.ts               # Equipos por tier (local, Tier 2 SA, Tier 1 EU)
│   ├── persistence.ts         # Guardado/carga + leaderboard (Supabase o localStorage)
│   └── supabase/client.ts     # Cliente Supabase (browser)
├── supabase/
│   └── schema.sql             # Tablas players / saves / leaderboard + RLS
├── .env.example
├── package.json
├── tailwind.config.ts
├── next.config.js
└── tsconfig.json
```

## Mecánicas principales

1. **Creación de personaje**: nickname, rol (Entry / Lurker / AWP / Support / IGL), región.
2. **Loop mensual**: elegís un enfoque de entrenamiento (DM, VODs, lineups, descanso, scrims),
   que ajusta tus stats (`aim`, `utility`, `clutch`, `mental`, `comm`), tu `form` y tu `tilt`.
3. **Eventos narrativos**: con probabilidad cada mes, aparece un evento de la cultura CS2
   argentina/sudamericana (ping alto contra Brasil, sueldo en pesos vs dólares, bardeo en
   Twitter/X, bootcamp en Europa, mercado de skins, etc.) con dos elecciones y consecuencias.
4. **Partidos simulados**: el motor calcula un HLTV Rating 2.0 aproximado a partir de tus stats,
   tu forma y tu tilt, con variación aleatoria, y genera K/D, ADR y una narrativa de clutch.
5. **Progresión de fases**: `faceit → tier3_ar → tier2_sa → tier1_eu → major`, desbloqueada por
   reputación acumulada. Al ascender, recibís ofertas de equipos reales de la escena (RTT100,
   KRÜ, MIBR, Imperial... hasta Vitality, NAVI, G2 en Tier 1).
6. **El Major**: Opening Stage → Elimination Stage → Gran Final. Ganar los tres te corona campeón.
7. **Fin de carrera**: por edad (29 años) o por ganar el Major. Podés subir tu resultado al
   leaderboard global.

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # opcional: completar con tus credenciales de Supabase
npm run dev
```

Abrí `http://localhost:3000`.

> Si no configurás `.env.local`, el juego funciona igual: usa `localStorage` para guardar la
> partida y el leaderboard queda local a tu navegador.

## Configurar Supabase

1. Creá un proyecto en [supabase.com](https://supabase.com).
2. En el **SQL Editor**, ejecutá el contenido de `supabase/schema.sql` (crea las tablas
   `players`, `saves`, `leaderboard` con Row Level Security habilitada).
3. En **Settings → API**, copiá `Project URL` y `anon public key`.
4. Completá `.env.local` (o las variables de entorno en Vercel) con:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```

## Deploy en Vercel

1. Subí el repo a GitHub.
2. Importá el repo en [vercel.com/new](https://vercel.com/new).
3. Framework preset: **Next.js** (auto-detectado).
4. Agregá las variables de entorno `NEXT_PUBLIC_SUPABASE_URL` y
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` en Project Settings → Environment Variables.
5. Deploy.

## Dominio con Cloudflare

1. Agregá el dominio en el dashboard de Cloudflare y apuntá los nameservers.
2. En Vercel, Project Settings → Domains, agregá tu dominio.
3. En Cloudflare DNS, creá el registro `CNAME` (o `A`) que Vercel indica, con el proxy
   (nube naranja) en modo **DNS only** durante la validación inicial del certificado SSL de
   Vercel; podés volver a activar el proxy de Cloudflare después.

## Próximos pasos sugeridos

- Autenticación real de usuarios (Supabase Auth) para reemplazar el `user_id: 'anon'`.
- Ampliar `lib/events.ts` con más eventos por fase y condiciones (`condition`) más ricas.
- Sumar más equipos e ilustraciones/logos por tier en `lib/teams.ts`.
- Mercado de skins más completo (múltiples ítems, precios variables, reventa).
