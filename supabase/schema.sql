-- ============================================================
-- RoadToMajor — Esquema de base de datos Supabase (Postgres)
-- ============================================================
-- Ejecutar en el SQL Editor de Supabase, o vía Supabase CLI:
--   supabase db push
-- ============================================================

create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------
-- players: perfil mínimo asociado a un usuario (auth.users o anónimo)
-- ------------------------------------------------------------
create table if not exists players (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users (id) on delete cascade,
  display_name text not null default 'Anon1337',
  created_at timestamptz not null default now()
);

create index if not exists idx_players_user_id on players (user_id);

-- ------------------------------------------------------------
-- saves: partida guardada (una por usuario, se hace upsert)
-- El personaje completo (stats, equipo, inventario, etc.) viaja
-- serializado en la columna `character` (jsonb) para no tener
-- que normalizar toda la estructura del simulador.
-- ------------------------------------------------------------
create table if not exists saves (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null default 'anon', -- acepta 'anon' para partidas sin login
  character jsonb not null,
  phase text not null check (phase in ('faceit', 'tier3_ar', 'tier2_sa', 'tier1_eu', 'major')),
  month integer not null default 0,
  log text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id)
);

create index if not exists idx_saves_user_id on saves (user_id);

-- ------------------------------------------------------------
-- leaderboard: carreras finalizadas, ranking global
-- ------------------------------------------------------------
create table if not exists leaderboard (
  id uuid primary key default uuid_generate_v4(),
  nickname text not null,
  titles integer not null default 0,
  hltv_rating numeric(4, 2) not null default 0,
  prize_money_usd integer not null default 0,
  final_team text,
  created_at timestamptz not null default now()
);

create index if not exists idx_leaderboard_rating on leaderboard (hltv_rating desc);
create index if not exists idx_leaderboard_prize on leaderboard (prize_money_usd desc);

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------
alter table players enable row level security;
alter table saves enable row level security;
alter table leaderboard enable row level security;

-- players: cada usuario ve/edita solo su propio registro
create policy "players_select_own" on players
  for select using (auth.uid() = user_id);
create policy "players_insert_own" on players
  for insert with check (auth.uid() = user_id);
create policy "players_update_own" on players
  for update using (auth.uid() = user_id);

-- saves: lectura/escritura abierta por user_id (incluye 'anon')
-- En producción con auth real, restringir a auth.uid()::text = user_id
create policy "saves_select_all" on saves
  for select using (true);
create policy "saves_upsert_all" on saves
  for insert with check (true);
create policy "saves_update_all" on saves
  for update using (true);

-- leaderboard: lectura pública, inserción pública (juego sin login obligatorio)
create policy "leaderboard_select_all" on leaderboard
  for select using (true);
create policy "leaderboard_insert_all" on leaderboard
  for insert with check (true);

-- ------------------------------------------------------------
-- Trigger: mantener updated_at al día en saves
-- ------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_saves_updated_at on saves;
create trigger trg_saves_updated_at
  before update on saves
  for each row execute function set_updated_at();
