-- Kids page v2 (28.12.2026): ONE FILE TO RUN. ADDITIVE ONLY: no drop table, no data deletes.
-- PART A = the not-yet-applied sql/2026-12-28-kids-quick-join.sql (verbatim below).
-- PART B = progress on the server, login code, episode points (same as sql/2026-12-28-kids-progress.sql).
-- Requires sql/2026-12-28-kids-leaderboard.sql, which is already live.
-- Safe to run twice.

-- =====================================================================================================
-- PART A. Quick join (from sql/2026-12-28-kids-quick-join.sql)
-- =====================================================================================================
-- Kids game: quick join with a first name (28.12.2026). ADDITIVE, NOT YET APPLIED (waiting for Adi's approval).
-- Right after a game a child can appear on the weekly table with a first name (letters only, 2-12) and an
-- optional last-name initial ("נבו א."), or with a funny nickname from the fixed generator ("גזר מהיר").
-- No full surname, no email, no other personal data. Free-text nicknames stay behind the parent flow (kids_signup).
-- Depends on 2026-12-28-kids-leaderboard.sql (kids_players, kids_nick_ok). Touches no table outside kids_*.

-- 1. players created by quick join have no parent row
alter table public.kids_players alter column parent_id drop not null;
alter table public.kids_players add column if not exists quick boolean not null default false;

-- 2. generator words (must match WORDS in /kids/game.js). Hebrew: noun + adjective.
create or replace function public.kids_nick_words(p_lang text)
returns jsonb language sql immutable as $$
  select case when p_lang = 'en' then jsonb_build_object(
    'adj', jsonb_build_array('Speedy','Brave','Bouncy','Clever','Funny','Giant','Zippy','Sparkly','Happy','Curious','Flying','Cool','Dancing','Giggly','Rocket','Super'),
    'noun', jsonb_build_array('Carrot','Broccoli','Apple','Melon','Cucumber','Pineapple','Dolphin','Penguin','Tiger','Owl','Monkey','Turtle','Bear','Octopus','Bunny','Kiwi'))
  else jsonb_build_object(
    'adj', jsonb_build_array('מהיר','אמיץ','קופצני','חכם','מצחיק','ענק','זריז','נוצץ','שמח','סקרן','מעופף','מגניב','רוקד','צוחק','טיל','סופר'),
    'noun', jsonb_build_array('גזר','ברוקולי','תפוח','אבטיח','מלפפון','אננס','דולפין','פינגווין','נמר','ינשוף','קוף','צב','דוב','תמנון','ארנב','קיווי'))
  end;
$$;

-- 3. is this name allowed? first name 2-12 letters (Hebrew or Latin) + optional " X." initial,
--    or an exact generator nickname. Both also pass kids_nick_ok (blocklist).
create or replace function public.kids_name_ok(p_name text, p_lang text)
returns boolean language plpgsql immutable as $$
declare n text := trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')); w jsonb; i int; j int;
begin
  if n ~ '^[A-Za-zא-ת]{2,12}( [A-Za-zא-ת]\.)?$' then
    return kids_nick_ok(replace(n, '.', ''));
  end if;
  for lang in 0..1 loop
    w := kids_nick_words(case when lang = 0 then 'he' else 'en' end);
    for i in 0..15 loop for j in 0..15 loop
      if n = (w->'noun'->>j) || ' ' || (w->'adj'->>i) or n = (w->'adj'->>i) || ' ' || (w->'noun'->>j) then return true; end if;
    end loop; end loop;
  end loop;
  return false;
end $$;

-- 4. quick join: name in, token out. Duplicates get a number ("נבו 2", "נבו א. 2").
drop function if exists public.kids_quick_join(integer, integer, text);
create or replace function public.kids_quick_join(p_name text, p_lang text default 'he')
returns jsonb language plpgsql security definer set search_path = public as $$
declare base text := trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')); nick text; n integer := 1; pl record;
begin
  if not kids_name_ok(base, p_lang) then return jsonb_build_object('ok', false, 'err', 'name'); end if;
  if (select count(*) from kids_players where quick and created_at > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('ok', false, 'err', 'busy');
  end if;
  nick := base;
  while exists (select 1 from kids_players where lower(nickname) = lower(nick)) loop
    n := n + 1;
    if n > 999 then return jsonb_build_object('ok', false, 'err', 'taken'); end if;
    nick := base || ' ' || n;
  end loop;
  insert into kids_players (parent_id, nickname, quick) values (null, nick, true) returning token, nickname into pl;
  return jsonb_build_object('ok', true, 'token', pl.token, 'nickname', pl.nickname);
end $$;

grant execute on function public.kids_quick_join(text, text) to anon, authenticated;
revoke all on function public.kids_nick_words(text) from public;
revoke all on function public.kids_name_ok(text, text) from public;

-- =====================================================================================================
-- PART B. Progress on the server + kid-friendly login code (28.12.2026). ADDITIVE.
-- No drop table, no deletes. New columns use "add column if not exists"; functions use "create or replace".
-- Depends on 2026-12-28-kids-leaderboard.sql (already live) and PART A above.
-- =====================================================================================================

-- 5. progress columns on kids_players
alter table public.kids_players add column if not exists total_stars   integer not null default 0;
alter table public.kids_players add column if not exists stickers      jsonb   not null default '[]'::jsonb;  -- sticker ids, e.g. ["opti-wave","friend-heart"]
alter table public.kids_players add column if not exists stages        jsonb   not null default '{}'::jsonb;  -- best score per stage id + "best"
alter table public.kids_players add column if not exists star_keys     jsonb   not null default '{}'::jsonb;  -- set of earned star ids {"1":1,"ep:xyz:1":1}; union = no double counting
alter table public.kids_players add column if not exists recovery_code text;
alter table public.kids_players add column if not exists last_sync_at  timestamptz;
create unique index if not exists kids_players_code_uq on public.kids_players (recovery_code);

-- 6. episodes watched to the end (one row per player per video = points only once)
create table if not exists public.kids_watched (
  player_id uuid not null references public.kids_players(id) on delete cascade,
  video_id  text not null,
  stars     integer not null default 1,
  at        timestamptz not null default now(),
  primary key (player_id, video_id)
);
alter table public.kids_watched enable row level security;   -- no policies: only the functions below touch it
revoke all on public.kids_watched from anon, authenticated;

-- 7. failed restore attempts (brute-force brake). Rows are never read back to clients.
create table if not exists public.kids_restore_fails (
  id     bigint generated always as identity primary key,
  prefix text not null,                    -- the word part of the code that was tried
  at     timestamptz not null default now()
);
create index if not exists kids_restore_fails_idx on public.kids_restore_fails (prefix, at);
create index if not exists kids_restore_fails_at_idx on public.kids_restore_fails (at);
alter table public.kids_restore_fails enable row level security;
revoke all on public.kids_restore_fails from anon, authenticated;

-- 8. codes: a noun from the nickname words + 4 digits. Hebrew "גזר-7421", English "carrot-7421".
create or replace function public.kids_new_code(p_lang text)
returns text language plpgsql volatile security definer set search_path = public as $$
declare w jsonb := kids_nick_words(case when p_lang = 'en' then 'en' else 'he' end); c text; i int := 0;
begin
  loop
    c := lower(w->'noun'->>floor(random() * 16)::int) || '-' || lpad(floor(random() * 10000)::int::text, 4, '0');
    exit when not exists (select 1 from kids_players where recovery_code = c);
    i := i + 1; if i > 40 then raise exception 'no free code'; end if;
  end loop;
  return c;
end $$;

-- normalize what a child types: trim, lower, spaces/underscores/dots to "-", "carrot7421" -> "carrot-7421"
create or replace function public.kids_code_norm(p text)
returns text language sql immutable as $$
  select regexp_replace(regexp_replace(lower(trim(coalesce(p, ''))), '[\s_.־–]+', '-', 'g'), '^([a-zא-ת]+)-?([0-9]{4})$', '\1-\2');
$$;

-- a player's progress as one json object (shared by sync / restore / episode_done)
create or replace function public.kids_progress_json(pl public.kids_players)
returns jsonb language sql stable as $$
  select jsonb_build_object('stars', pl.total_stars, 'stickers', pl.stickers, 'stages', pl.stages,
                            'keys', pl.star_keys, 'code', pl.recovery_code, 'nickname', pl.nickname);
$$;

-- the code for a token; created lazily for players who joined before codes existed
create or replace function public.kids_my_code(p_token uuid, p_lang text default 'he')
returns jsonb language plpgsql security definer set search_path = public as $$
declare pl kids_players;
begin
  select * into pl from kids_players where token = p_token;
  if not found then return jsonb_build_object('ok', false, 'err', 'token'); end if;
  if pl.recovery_code is null then
    update kids_players set recovery_code = kids_new_code(p_lang) where id = pl.id returning * into pl;
  end if;
  return jsonb_build_object('ok', true, 'code', pl.recovery_code, 'nickname', pl.nickname);
end $$;

-- 9. quick join now also returns the code (same signature as PART A, replaces it)
create or replace function public.kids_quick_join(p_name text, p_lang text default 'he')
returns jsonb language plpgsql security definer set search_path = public as $$
declare base text := trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')); nick text; n integer := 1; pl record;
begin
  if not kids_name_ok(base, p_lang) then return jsonb_build_object('ok', false, 'err', 'name'); end if;
  if (select count(*) from kids_players where quick and created_at > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('ok', false, 'err', 'busy');
  end if;
  nick := base;
  while exists (select 1 from kids_players where lower(nickname) = lower(nick)) loop
    n := n + 1;
    if n > 999 then return jsonb_build_object('ok', false, 'err', 'taken'); end if;
    nick := base || ' ' || n;
  end loop;
  insert into kids_players (parent_id, nickname, quick, recovery_code) values (null, nick, true, kids_new_code(p_lang))
    returning token, nickname, recovery_code into pl;
  return jsonb_build_object('ok', true, 'token', pl.token, 'nickname', pl.nickname, 'code', pl.recovery_code);
end $$;

-- 10. sync: merge, never lower. stars = max, stickers = union, stages = max per key, star keys = union.
--     One call per 10 seconds per player. p_keys is optional (the client sends its star ids so totals stay exact).
create or replace function public.kids_sync(p_token uuid, p_stars integer, p_stickers jsonb, p_stages jsonb, p_keys jsonb default '[]'::jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare pl kids_players; st jsonb; k text; v jsonb; keys jsonb; stk jsonb;
begin
  select * into pl from kids_players where token = p_token for update;
  if not found then return jsonb_build_object('ok', false, 'err', 'token'); end if;
  if pl.last_sync_at is not null and pl.last_sync_at > now() - interval '10 seconds' then
    return jsonb_build_object('ok', false, 'err', 'fast');
  end if;
  -- stickers: union of short text ids, max 16
  select coalesce(jsonb_agg(distinct x order by x), '[]'::jsonb) into stk from (
    select jsonb_array_elements_text(pl.stickers) x
    union select x from jsonb_array_elements_text(case when jsonb_typeof(p_stickers) = 'array' then p_stickers else '[]'::jsonb end) x
      where x ~ '^[a-z0-9-]{1,24}$') s;
  if jsonb_array_length(stk) > 16 then stk := pl.stickers; end if;
  -- stages: per key max of a 0..100000 integer, max 20 keys
  st := pl.stages;
  if jsonb_typeof(p_stages) = 'object' then
    for k, v in select * from jsonb_each(p_stages) loop
      if k ~ '^[a-z_]{1,16}$' and jsonb_typeof(v) = 'number' and (st ? k or (select count(*) from jsonb_object_keys(st)) < 20) then
        st := st || jsonb_build_object(k, greatest(coalesce((st->>k)::numeric, 0), least(greatest((v#>>'{}')::numeric, 0), 100000))::int);
      end if;
    end loop;
  end if;
  -- star keys: union, ids up to 60 chars, max 300 keys
  keys := pl.star_keys;
  if jsonb_typeof(p_keys) = 'array' then
    for k in select jsonb_array_elements_text(p_keys) loop
      exit when (select count(*) from jsonb_object_keys(keys)) >= 300;
      if k ~ '^[A-Za-z0-9:_-]{1,60}$' then keys := keys || jsonb_build_object(k, 1); end if;
    end loop;
  end if;
  update kids_players set
    stickers = stk, stages = st, star_keys = keys,
    total_stars = greatest(total_stars, least(greatest(coalesce(p_stars, 0), 0), 300), (select count(*) from jsonb_object_keys(keys))::int),
    last_sync_at = now()
  where id = pl.id returning * into pl;
  return jsonb_build_object('ok', true) || kids_progress_json(pl);
end $$;

-- 11. restore on a new device: code in, token + nickname + progress out.
--     Brake: max 10 failed tries per hour per word (e.g. all "carrot-*"), and max 60 failed tries per hour in total.
--     While a brake is on, even a right code answers 'locked' so guessing can't continue.
create or replace function public.kids_restore(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c text := kids_code_norm(p_code); pfx text; pl kids_players;
begin
  if c !~ '^[a-zא-ת]{2,12}-[0-9]{4}$' then return jsonb_build_object('ok', false, 'err', 'code'); end if;
  pfx := split_part(c, '-', 1);
  if (select count(*) from kids_restore_fails where prefix = pfx and at > now() - interval '1 hour') >= 10
     or (select count(*) from kids_restore_fails where at > now() - interval '1 hour') >= 60 then
    return jsonb_build_object('ok', false, 'err', 'locked');
  end if;
  select * into pl from kids_players where recovery_code = c;
  if not found then
    insert into kids_restore_fails (prefix) values (pfx);
    return jsonb_build_object('ok', false, 'err', 'code');
  end if;
  return jsonb_build_object('ok', true, 'token', pl.token) || kids_progress_json(pl);
end $$;

-- 12. episode watched/listened to the end: stars once per video per player (podcast ids are 'pod:<slug>').
--     Counts when watched >= 90% of the duration. Short (< 2 minutes) = 1 star, full episode/podcast = 3 stars.
--     The same star ids the page uses ("ep:<id>" or "ep:<id>:1..3") go into star_keys, so a later sync never double counts.
create or replace function public.kids_episode_done(p_token uuid, p_video_id text, p_watched_seconds integer, p_duration integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare pl kids_players; n int; keys jsonb; i int;
begin
  select * into pl from kids_players where token = p_token for update;
  if not found then return jsonb_build_object('ok', false, 'err', 'token'); end if;
  -- a YouTube id (11 chars) or a podcast episode played by the page's own audio player: 'pod:<slug>'
  if coalesce(p_video_id, '') !~ '^([A-Za-z0-9_-]{11}|pod:[a-z0-9-]{1,40})$' then return jsonb_build_object('ok', false, 'err', 'video'); end if;
  if coalesce(p_duration, 0) < 5 or p_duration > 4 * 3600 or coalesce(p_watched_seconds, 0) < 0.9 * p_duration then
    return jsonb_build_object('ok', false, 'err', 'short');
  end if;
  if exists (select 1 from kids_watched where player_id = pl.id and video_id = p_video_id) then
    return jsonb_build_object('ok', true, 'added', 0) || kids_progress_json(pl);
  end if;
  if (select count(*) from kids_watched where player_id = pl.id and at > now() - interval '1 day') >= 20 then
    return jsonb_build_object('ok', false, 'err', 'cap');
  end if;
  n := case when p_video_id like 'pod:%' or p_duration >= 120 then 3 else 1 end;   -- podcast = full episode
  insert into kids_watched (player_id, video_id, stars) values (pl.id, p_video_id, n);
  keys := pl.star_keys;
  if n = 1 then keys := keys || jsonb_build_object('ep:' || p_video_id, 1);
  else for i in 1..n loop keys := keys || jsonb_build_object('ep:' || p_video_id || ':' || i, 1); end loop; end if;
  -- total = number of star ids (the page already counts the same ids, so nothing is counted twice)
  update kids_players set star_keys = keys, total_stars = greatest(total_stars, (select count(*) from jsonb_object_keys(keys))::int)
  where id = pl.id returning * into pl;
  return jsonb_build_object('ok', true, 'added', n) || kids_progress_json(pl);
end $$;

-- 13. TODO(Adi): restore through the parent's email (kids_parents) - later. Stub so the page can show "soon".
create or replace function public.kids_restore_by_parent_email(p_email text)
returns jsonb language sql security definer set search_path = public as $$
  select jsonb_build_object('ok', false, 'err', 'soon');
$$;

revoke all on function public.kids_new_code(text) from public;
revoke all on function public.kids_code_norm(text) from public;
revoke all on function public.kids_progress_json(public.kids_players) from public;
grant execute on function public.kids_my_code(uuid, text) to anon, authenticated;
grant execute on function public.kids_sync(uuid, integer, jsonb, jsonb, jsonb) to anon, authenticated;
grant execute on function public.kids_restore(text) to anon, authenticated;
grant execute on function public.kids_episode_done(uuid, text, integer, integer) to anon, authenticated;
grant execute on function public.kids_restore_by_parent_email(text) to anon, authenticated;
