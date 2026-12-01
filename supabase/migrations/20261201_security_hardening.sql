-- ============================================================================
-- Simulador do Macho 3D — Endurecimento de segurança do modo online
--  * Cloud Save (player_saves) com RLS por dono
--  * Rankings só via RPC (sem upsert direto do navegador)
--  * Salas (game_servers) com senha bcrypt verificada no servidor + canal privado
--  * PvP com HP/kills/mortes/prêmios calculados no servidor
--  * Admin verificado no banco (admin_users) + comandos entregues via tabela
-- Idempotente: pode ser executado mais de uma vez.
-- ============================================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------------
-- ADMIN
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_admin(p_uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.admin_users where user_id = p_uid);
$$;
revoke all on function public.is_admin(uuid) from public, anon;
grant execute on function public.is_admin(uuid) to authenticated;

create or replace function public.am_i_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select auth.uid() is not null and public.is_admin(auth.uid());
$$;
revoke all on function public.am_i_admin() from public, anon;
grant execute on function public.am_i_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- CLOUD SAVE
-- ---------------------------------------------------------------------------
create table if not exists public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  client_saved_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint player_saves_size check (pg_column_size(data) < 800000)
);
alter table public.player_saves enable row level security;
drop policy if exists "saves_select_own" on public.player_saves;
drop policy if exists "saves_insert_own" on public.player_saves;
drop policy if exists "saves_update_own" on public.player_saves;
drop policy if exists "saves_delete_own" on public.player_saves;
create policy "saves_select_own" on public.player_saves for select to authenticated using (user_id = auth.uid());
create policy "saves_insert_own" on public.player_saves for insert to authenticated with check (user_id = auth.uid());
create policy "saves_update_own" on public.player_saves for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "saves_delete_own" on public.player_saves for delete to authenticated using (user_id = auth.uid());
revoke all on public.player_saves from anon;
grant select, insert, update, delete on public.player_saves to authenticated;

-- ---------------------------------------------------------------------------
-- RANKINGS (somente leitura para clientes; escrita apenas via RPC)
-- ---------------------------------------------------------------------------
create table if not exists public.pvp_rankings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null default 'Macho',
  kills integer not null default 0,
  deaths integer not null default 0,
  prize_money numeric not null default 0,
  money numeric not null default 0,
  day integer not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.pvp_rankings add column if not exists streak integer not null default 0;
alter table public.pvp_rankings add column if not exists stats_reported_at timestamptz;

alter table public.pvp_rankings enable row level security;
do $$
declare r record;
begin
  for r in select policyname from pg_policies where schemaname = 'public' and tablename = 'pvp_rankings' loop
    execute format('drop policy %I on public.pvp_rankings', r.policyname);
  end loop;
end $$;
create policy "rankings_public_read" on public.pvp_rankings for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.pvp_rankings from anon, authenticated;
grant select on public.pvp_rankings to anon, authenticated;

-- Cria/atualiza o perfil e devolve as estatísticas oficiais do servidor
create or replace function public.ensure_ranking_profile(p_username text)
returns table(username text, kills integer, deaths integer, prize_money numeric, money numeric, day integer)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_name text := left(regexp_replace(coalesce(trim(p_username), ''), '[<>"''`]', '', 'g'), 24);
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if length(v_name) < 2 then v_name := 'Macho'; end if;
  insert into public.pvp_rankings as r (user_id, username) values (v_uid, v_name)
  on conflict (user_id) do update set username = excluded.username, updated_at = now();
  return query select r.username, r.kills, r.deaths, r.prize_money, r.money, r.day
    from public.pvp_rankings r where r.user_id = v_uid;
end $$;

-- Relatório de progresso da fazenda (dinheiro/dia) com limites de plausibilidade.
-- O ganho aceito é limitado pelo tempo decorrido desde o último relatório.
create or replace function public.report_farm_stats(p_money numeric, p_day integer)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  r public.pvp_rankings%rowtype;
  v_elapsed numeric;
  v_max_gain numeric;
  v_money numeric;
  v_day integer;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select * into r from public.pvp_rankings where user_id = v_uid for update;
  if not found then return; end if;
  if r.stats_reported_at is not null and now() - r.stats_reported_at < interval '8 seconds' then return; end if;

  v_elapsed := least(3600, extract(epoch from (now() - coalesce(r.stats_reported_at, now() - interval '10 minutes'))));
  v_max_gain := 3000 + v_elapsed * 40;              -- ~R$ 40/s + folga
  v_money := greatest(0, least(coalesce(p_money, 0), 100000000));
  if v_money > r.money + v_max_gain then v_money := r.money + v_max_gain; end if;
  v_money := round(v_money, 2);

  v_day := greatest(1, least(coalesce(p_day, 1), 100000));
  if v_day > r.day + 1 + floor(v_elapsed / 60) then v_day := r.day + 1 + floor(v_elapsed / 60)::int; end if;

  update public.pvp_rankings set money = v_money, day = v_day, stats_reported_at = now(), updated_at = now()
  where user_id = v_uid;
end $$;

revoke all on function public.ensure_ranking_profile(text) from public, anon;
revoke all on function public.report_farm_stats(numeric, integer) from public, anon;
grant execute on function public.ensure_ranking_profile(text) to authenticated;
grant execute on function public.report_farm_stats(numeric, integer) to authenticated;

-- ---------------------------------------------------------------------------
-- SALAS (game_servers) — dados efêmeros: a tabela é recriada
-- ---------------------------------------------------------------------------
drop table if exists public.game_server_members cascade;
drop table if exists public.game_servers cascade;

create table public.game_servers (
  id text primary key,
  name text not null,
  password_hash text,                      -- bcrypt (nunca exposto ao cliente)
  room_token uuid not null default gen_random_uuid(),
  host_user_id uuid references auth.users(id) on delete set null,
  host_name text not null default 'Host',
  player_count integer not null default 0,
  max_players integer not null default 20,
  created_at timestamptz not null default now(),
  last_heartbeat timestamptz not null default now()
);
create table public.game_server_members (
  server_id text not null references public.game_servers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  username text not null default 'Macho',
  joined_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (server_id, user_id)
);
alter table public.game_servers enable row level security;
alter table public.game_server_members enable row level security;
revoke all on public.game_servers from anon, authenticated;
revoke all on public.game_server_members from anon, authenticated;

create or replace function public._recount_server(p_server text)
returns integer language plpgsql security definer set search_path = public as $$
declare v_count integer;
begin
  delete from public.game_server_members where server_id = p_server and last_seen < now() - interval '45 seconds';
  select count(*) into v_count from public.game_server_members where server_id = p_server;
  if v_count = 0 then
    delete from public.game_servers where id = p_server;
  else
    update public.game_servers set player_count = v_count, last_heartbeat = now() where id = p_server;
  end if;
  return v_count;
end $$;
revoke all on function public._recount_server(text) from public, anon, authenticated;

create or replace function public.list_game_servers()
returns table(id text, name text, host_name text, player_count integer, max_players integer, has_password boolean, last_heartbeat timestamptz)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
begin
  -- limpeza de salas mortas
  delete from public.game_server_members m where m.last_seen < now() - interval '45 seconds';
  delete from public.game_servers s where s.last_heartbeat < now() - interval '45 seconds'
    or not exists (select 1 from public.game_server_members m where m.server_id = s.id);
  return query
    select s.id, s.name, s.host_name,
           (select count(*)::int from public.game_server_members m where m.server_id = s.id),
           s.max_players, coalesce(s.password_hash, '') <> '', s.last_heartbeat
    from public.game_servers s
    order by 4 desc, s.created_at
    limit 20;
end $$;

create or replace function public._join_member(p_server text, p_username text)
returns void language plpgsql security definer set search_path = public as $$
begin
  -- um jogador só fica em uma sala por vez
  delete from public.game_server_members where user_id = auth.uid() and server_id <> p_server;
  insert into public.game_server_members (server_id, user_id, username) values (p_server, auth.uid(), p_username)
  on conflict (server_id, user_id) do update set last_seen = now(), username = excluded.username;
  perform public._recount_server(p_server);
end $$;
revoke all on function public._join_member(text, text) from public, anon, authenticated;

create or replace function public.create_game_server(p_name text, p_password text)
returns table(id text, name text, room_token uuid)
language plpgsql security definer set search_path = public, extensions as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_name text := left(trim(coalesce(p_name, '')), 32);
  v_id text;
  v_pwd text := left(trim(coalesce(p_password, '')), 64);
  v_user text;
  s public.game_servers%rowtype;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if length(v_name) < 2 then raise exception 'invalid_name'; end if;
  v_id := left(trim(both '-' from regexp_replace(lower(v_name), '[^a-z0-9._-]+', '-', 'g')), 28);
  if v_id = '' then v_id := 'srv-' || substr(md5(random()::text), 1, 6); end if;
  select coalesce(username, 'Macho') into v_user from public.pvp_rankings where user_id = v_uid;
  v_user := coalesce(v_user, 'Macho');

  perform public._recount_server(v_id);
  select * into s from public.game_servers g where g.id = v_id for update;
  if found then
    if coalesce(s.password_hash, '') <> '' and (v_pwd = '' or crypt(v_pwd, s.password_hash) <> s.password_hash) then
      raise exception 'server_exists_other_password';
    end if;
    if coalesce(s.password_hash, '') = '' and v_pwd <> '' then
      raise exception 'server_exists_other_password';
    end if;
  else
    insert into public.game_servers (id, name, password_hash, host_user_id, host_name)
    values (v_id, v_name, case when v_pwd = '' then null else crypt(v_pwd, gen_salt('bf', 8)) end, v_uid, v_user)
    returning * into s;
  end if;
  perform public._join_member(v_id, v_user);
  return query select s.id, s.name, s.room_token;
end $$;

create or replace function public.join_game_server(p_server text, p_password text)
returns table(id text, name text, room_token uuid)
language plpgsql security definer set search_path = public, extensions as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_pwd text := left(trim(coalesce(p_password, '')), 64);
  v_user text;
  v_count integer;
  s public.game_servers%rowtype;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  perform public._recount_server(p_server);
  select * into s from public.game_servers g where g.id = p_server;
  if not found then raise exception 'server_not_found'; end if;
  if coalesce(s.password_hash, '') <> '' then
    if v_pwd = '' then raise exception 'password_required'; end if;
    if crypt(v_pwd, s.password_hash) <> s.password_hash then raise exception 'wrong_password'; end if;
  end if;
  select count(*) into v_count from public.game_server_members m where m.server_id = p_server and m.user_id <> v_uid;
  if v_count >= s.max_players then raise exception 'server_full'; end if;
  select coalesce(username, 'Macho') into v_user from public.pvp_rankings where user_id = v_uid;
  perform public._join_member(p_server, coalesce(v_user, 'Macho'));
  return query select s.id, s.name, s.room_token;
end $$;

-- Cada membro chama a cada ~15s (não depende mais só do host)
create or replace function public.heartbeat_game_server(p_server text)
returns integer language plpgsql security definer set search_path = public as $$
begin
  update public.game_server_members set last_seen = now() where server_id = p_server and user_id = auth.uid();
  if not found then return -1; end if;
  return public._recount_server(p_server);
end $$;

revoke all on function public.list_game_servers() from public;
revoke all on function public.create_game_server(text, text) from public, anon;
revoke all on function public.join_game_server(text, text) from public, anon;
revoke all on function public.heartbeat_game_server(text) from public, anon;
grant execute on function public.list_game_servers() to anon, authenticated;
grant execute on function public.create_game_server(text, text) to authenticated;
grant execute on function public.join_game_server(text, text) to authenticated;
grant execute on function public.heartbeat_game_server(text) to authenticated;

-- Autorização do canal Realtime privado: só membros da sala (topic = 'srv:<room_token>')
create or replace function public.can_access_room_topic(p_topic text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(
    select 1 from public.game_servers s
    join public.game_server_members m on m.server_id = s.id
    where m.user_id = auth.uid() and p_topic = 'srv:' || s.room_token::text
  );
$$;
revoke all on function public.can_access_room_topic(text) from public, anon;
grant execute on function public.can_access_room_topic(text) to authenticated;

do $$
begin
  if to_regclass('realtime.messages') is not null then
    execute 'drop policy if exists "macho_room_members_read" on realtime.messages';
    execute 'drop policy if exists "macho_room_members_write" on realtime.messages';
    execute 'create policy "macho_room_members_read" on realtime.messages for select to authenticated using (public.can_access_room_topic(realtime.topic()))';
    execute 'create policy "macho_room_members_write" on realtime.messages for insert to authenticated with check (public.can_access_room_topic(realtime.topic()))';
  end if;
exception when others then
  raise notice 'realtime.messages policy skipped: %', sqlerrm;
end $$;

-- ---------------------------------------------------------------------------
-- PVP AUTORITATIVO NO SERVIDOR
-- ---------------------------------------------------------------------------
create table if not exists public.pvp_players (
  server_id text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  in_arena boolean not null default false,
  hp integer not null default 100,
  max_hp integer not null default 100,
  invuln_until timestamptz,
  last_damaged_at timestamptz,
  dmg_tokens numeric not null default 200,
  tokens_at timestamptz not null default now(),
  last_pdf_at timestamptz,
  last_bomb_at timestamptz,
  last_killer uuid,
  last_killer_name text,
  last_weapon text,
  death_count integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (server_id, user_id)
);
alter table public.pvp_players enable row level security;
drop policy if exists "pvp_players_read_own" on public.pvp_players;
create policy "pvp_players_read_own" on public.pvp_players for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete, truncate on public.pvp_players from anon, authenticated;
revoke all on public.pvp_players from anon;
grant select on public.pvp_players to authenticated;

create or replace function public._is_member(p_server text, p_uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.game_server_members
                where server_id = p_server and user_id = p_uid and last_seen > now() - interval '45 seconds');
$$;
revoke all on function public._is_member(text, uuid) from public, anon, authenticated;

create or replace function public.pvp_enter(p_server text, p_max_hp integer)
returns integer language plpgsql security definer set search_path = public as $$
declare v_max integer := greatest(100, least(coalesce(p_max_hp, 100), 400));
begin
  if auth.uid() is null or not public._is_member(p_server, auth.uid()) then raise exception 'not_in_server'; end if;
  insert into public.pvp_players as p (server_id, user_id, in_arena, hp, max_hp, invuln_until, dmg_tokens, tokens_at)
  values (p_server, auth.uid(), true, v_max, v_max, now() + interval '2 seconds', 200, now())
  on conflict (server_id, user_id) do update set in_arena = true, hp = v_max, max_hp = v_max,
    invuln_until = now() + interval '2 seconds', last_damaged_at = null, updated_at = now();
  return v_max;
end $$;

-- Sair da arena: bloqueado se levou dano nos últimos 5s (anti combat-log)
create or replace function public.pvp_leave(p_server text, p_force boolean default false)
returns boolean language plpgsql security definer set search_path = public as $$
declare p public.pvp_players%rowtype;
begin
  select * into p from public.pvp_players where server_id = p_server and user_id = auth.uid() for update;
  if not found or not p.in_arena then return true; end if;
  if not p_force and p.last_damaged_at is not null and p.last_damaged_at > now() - interval '4.5 seconds' then
    return false;
  end if;
  update public.pvp_players set in_arena = false, updated_at = now() where server_id = p_server and user_id = auth.uid();
  update public.pvp_rankings set streak = 0 where user_id = auth.uid();
  return true;
end $$;

-- Golpe PvP: dano limitado por arma + orçamento de dano por segundo (token bucket)
create or replace function public.pvp_hit(p_server text, p_target uuid, p_weapon text, p_dmg integer)
returns table(target_hp integer, target_max_hp integer, killed boolean, prize numeric, kills integer, streak integer, applied integer)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  a public.pvp_players%rowtype;
  t public.pvp_players%rowtype;
  v_weapon text := lower(coalesce(p_weapon, 'hoe'));
  v_cap integer;
  v_dmg integer;
  v_tokens numeric;
  v_prize numeric := 0;
  v_kills integer := 0;
  v_streak integer := 0;
  v_name text;
begin
  if v_uid is null or p_target is null or p_target = v_uid then raise exception 'invalid_hit'; end if;
  if not public._is_member(p_server, v_uid) or not public._is_member(p_server, p_target) then raise exception 'not_in_server'; end if;

  select * into a from public.pvp_players where server_id = p_server and user_id = v_uid for update;
  if not found or not a.in_arena then raise exception 'attacker_not_in_arena'; end if;
  select * into t from public.pvp_players where server_id = p_server and user_id = p_target for update;
  if not found or not t.in_arena or t.hp <= 0 then
    return query select coalesce(t.hp, 0), coalesce(t.max_hp, 100), false, 0::numeric, 0, 0, 0; return;
  end if;

  v_cap := case
    when v_weapon like 'hoe%' or v_weapon like 'enxada%' then 45
    when v_weapon in ('escopeta', 'shotgun') then 14
    when v_weapon like 'bomba%' or v_weapon = 'bomb' then 70
    when v_weapon like 'pdf%' then 85
    else 20 end;

  -- cooldowns de habilidades (permite múltiplos alvos no mesmo disparo: janela de 0,4s)
  if v_weapon like 'pdf%' then
    if a.last_pdf_at is not null and now() - a.last_pdf_at between interval '0.4 seconds' and interval '6.5 seconds' then
      raise exception 'cooldown';
    end if;
    if a.last_pdf_at is null or now() - a.last_pdf_at >= interval '0.4 seconds' then
      update public.pvp_players set last_pdf_at = now() where server_id = p_server and user_id = v_uid;
    end if;
  elsif v_weapon like 'bomba%' or v_weapon = 'bomb' then
    if a.last_bomb_at is not null and now() - a.last_bomb_at between interval '0.4 seconds' and interval '0.9 seconds' then
      raise exception 'cooldown';
    end if;
    if a.last_bomb_at is null or now() - a.last_bomb_at >= interval '0.4 seconds' then
      update public.pvp_players set last_bomb_at = now() where server_id = p_server and user_id = v_uid;
    end if;
  end if;

  if t.invuln_until is not null and t.invuln_until > now() then
    return query select t.hp, t.max_hp, false, 0::numeric, 0, 0, 0; return;
  end if;

  -- orçamento de dano: recarrega 130/s, máximo 260
  v_tokens := least(260, a.dmg_tokens + extract(epoch from (now() - a.tokens_at)) * 130);
  v_dmg := greatest(1, least(coalesce(p_dmg, v_cap), v_cap));
  if v_tokens < v_dmg then
    update public.pvp_players set dmg_tokens = v_tokens, tokens_at = now() where server_id = p_server and user_id = v_uid;
    raise exception 'rate_limited';
  end if;
  update public.pvp_players set dmg_tokens = v_tokens - v_dmg, tokens_at = now() where server_id = p_server and user_id = v_uid;

  t.hp := greatest(0, t.hp - v_dmg);
  select username into v_name from public.pvp_rankings where user_id = v_uid;

  if t.hp <= 0 then
    update public.pvp_players set hp = 0, in_arena = false, last_damaged_at = now(),
      last_killer = v_uid, last_killer_name = coalesce(v_name, 'Rival'), last_weapon = left(p_weapon, 24),
      death_count = death_count + 1, updated_at = now()
    where server_id = p_server and user_id = p_target;
    update public.pvp_rankings set deaths = deaths + 1, streak = 0, updated_at = now() where user_id = p_target;

    update public.pvp_rankings r set streak = r.streak + 1, kills = r.kills + 1 where r.user_id = v_uid
      returning r.streak, r.kills into v_streak, v_kills;
    v_prize := 250 + least(250, greatest(0, (coalesce(v_streak, 1) - 1) * 50));
    update public.pvp_rankings r set prize_money = r.prize_money + v_prize, money = r.money + v_prize, updated_at = now()
      where r.user_id = v_uid;
    return query select 0, t.max_hp, true, v_prize, coalesce(v_kills, 0), coalesce(v_streak, 0), v_dmg;
  else
    update public.pvp_players set hp = t.hp, last_damaged_at = now(),
      last_killer = v_uid, last_killer_name = coalesce(v_name, 'Rival'), last_weapon = left(p_weapon, 24), updated_at = now()
    where server_id = p_server and user_id = p_target;
    return query select t.hp, t.max_hp, false, 0::numeric, 0, 0, v_dmg;
  end if;
end $$;

create or replace function public.leave_game_server(p_server text)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.game_server_members where server_id = p_server and user_id = auth.uid();
  update public.pvp_players set in_arena = false where server_id = p_server and user_id = auth.uid();
  perform public._recount_server(p_server);
end $$;

revoke all on function public.pvp_enter(text, integer) from public, anon;
revoke all on function public.pvp_leave(text, boolean) from public, anon;
revoke all on function public.pvp_hit(text, uuid, text, integer) from public, anon;
revoke all on function public.leave_game_server(text) from public, anon;
grant execute on function public.pvp_enter(text, integer) to authenticated;
grant execute on function public.pvp_leave(text, boolean) to authenticated;
grant execute on function public.pvp_hit(text, uuid, text, integer) to authenticated;
grant execute on function public.leave_game_server(text) to authenticated;

-- ---------------------------------------------------------------------------
-- COMANDOS DE ADMIN (entregues via Realtime postgres_changes — não falsificáveis)
-- ---------------------------------------------------------------------------
create table if not exists public.admin_commands (
  id bigint generated always as identity primary key,
  server_id text not null,
  target_user_id uuid not null references auth.users(id) on delete cascade,
  issued_by uuid not null references auth.users(id) on delete cascade,
  issued_by_name text not null default 'Admin',
  kind text not null check (kind in ('tp', 'give', 'money')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  consumed_at timestamptz
);
create index if not exists admin_commands_target_idx on public.admin_commands (target_user_id, consumed_at);
alter table public.admin_commands enable row level security;
drop policy if exists "admin_cmd_read_own" on public.admin_commands;
create policy "admin_cmd_read_own" on public.admin_commands for select to authenticated using (target_user_id = auth.uid());
revoke insert, update, delete, truncate on public.admin_commands from anon, authenticated;
revoke all on public.admin_commands from anon;
grant select on public.admin_commands to authenticated;

create or replace function public.admin_send_command(p_server text, p_target uuid, p_kind text, p_payload jsonb)
returns bigint language plpgsql security definer set search_path = public as $$
declare v_id bigint; v_name text;
begin
  if not public.is_admin(auth.uid()) then raise exception 'not_admin'; end if;
  if p_kind not in ('tp', 'give', 'money') then raise exception 'invalid_kind'; end if;
  select username into v_name from public.pvp_rankings where user_id = auth.uid();
  insert into public.admin_commands (server_id, target_user_id, issued_by, issued_by_name, kind, payload)
  values (p_server, p_target, auth.uid(), coalesce(v_name, 'Admin'), p_kind, coalesce(p_payload, '{}'::jsonb))
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.ack_admin_command(p_id bigint)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update public.admin_commands set consumed_at = now()
  where id = p_id and target_user_id = auth.uid() and consumed_at is null and created_at > now() - interval '10 minutes';
  return found;
end $$;

revoke all on function public.admin_send_command(text, uuid, text, jsonb) from public, anon;
revoke all on function public.ack_admin_command(bigint) from public, anon;
grant execute on function public.admin_send_command(text, uuid, text, jsonb) to authenticated;
grant execute on function public.ack_admin_command(bigint) to authenticated;

-- Publicação Realtime (postgres_changes) para PvP e comandos de admin
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'pvp_players') then
    alter publication supabase_realtime add table public.pvp_players;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'admin_commands') then
    alter publication supabase_realtime add table public.admin_commands;
  end if;
end $$;

notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------------
-- CADASTRO DE ADMINS (executar separadamente no SQL Editor, NÃO versionar e-mails):
--   insert into public.admin_users (user_id)
--   select id from auth.users where email in ('<email-do-admin>')
--   on conflict do nothing;
-- ---------------------------------------------------------------------------
