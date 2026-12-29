-- Kids page: parent signup (email + consent), child nickname, weekly leaderboard (28.12.2026)
-- New objects only. No existing table is touched.
-- Public access is only through the security-definer functions below. Emails are never returned.

-- 1. Tables ---------------------------------------------------------------
create table if not exists public.kids_parents (
  id                uuid primary key default gen_random_uuid(),
  email             text not null unique,
  first_name        text,
  marketing_consent boolean not null default false,
  consent_at        timestamptz,
  lang              text,
  src               text,
  created_at        timestamptz not null default now()
);

create table if not exists public.kids_players (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid not null references public.kids_parents(id) on delete cascade,
  nickname    text not null,
  token       uuid not null unique default gen_random_uuid(),   -- kept only in the child's browser, used to post scores
  created_at  timestamptz not null default now()
);
create unique index if not exists kids_players_nick_uq on public.kids_players (lower(nickname));

create table if not exists public.kids_scores (
  player_id   uuid not null references public.kids_players(id) on delete cascade,
  week_key    text not null,             -- Sunday (Israel time) that starts the week, YYYY-MM-DD
  best_score  integer not null default 0,
  rounds      integer not null default 0,
  stars       integer not null default 0,
  last_at     timestamptz not null default now(),
  primary key (player_id, week_key)
);
create index if not exists kids_scores_week_idx on public.kids_scores (week_key, best_score desc);

alter table public.kids_parents enable row level security;   -- no policies: only the functions below touch these
alter table public.kids_players enable row level security;
alter table public.kids_scores  enable row level security;
revoke all on public.kids_parents, public.kids_players, public.kids_scores from anon, authenticated;

-- 2. Helpers --------------------------------------------------------------
create or replace function public.kids_week_key(ts timestamptz default now())
returns text language sql stable as $$
  select to_char(((ts at time zone 'Asia/Jerusalem')::date
          - extract(dow from (ts at time zone 'Asia/Jerusalem'))::int), 'YYYY-MM-DD');
$$;

-- nickname check: 2-16 chars, letters (Hebrew/Latin), digits, space, _ -; no contact details; blocklist
create or replace function public.kids_nick_ok(p text)
returns boolean language plpgsql immutable as $$
declare n text := lower(trim(coalesce(p, ''))); w text;
  bad text[] := array[
    -- English
    'fuck','shit','bitch','dick','cock','pussy','cunt','bastard','asshole','slut','whore','nigg','fag','porn','sex','nazi','hitler','kill','rape','penis','vagina','boob','butt','poop','stupid','idiot','dumb','loser','ugly','fat','hate',
    -- Hebrew (roots and common insults)
    'זונה','שרמוט','מניאק','מזדיין','לזיין','זין','כוס','תחת','חרא','טמבל','מפגר','אידיוט','דביל','מטומטם','סתום','שמן','מכוער','נאצי','היטלר','למות','תמות','רצח','סקס','פורנו','הומו','קוקסינל','בהמה','חמור','אפס','לוזר','שונא'
  ];
begin
  if n !~ '^[a-z0-9א-ת _\-]{2,16}$' then return false; end if;
  if n ~ '[0-9]{4,}' then return false; end if;          -- no phone numbers
  foreach w in array bad loop
    if position(w in replace(replace(n, ' ', ''), '_', '')) > 0 then return false; end if;
  end loop;
  return true;
end $$;

-- 3. Signup: parent email + consent + child nickname ----------------------
create or replace function public.kids_signup(p_email text, p_first_name text, p_nickname text,
  p_consent boolean, p_lang text default 'he', p_src text default 'kids-page')
returns jsonb language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, ''))); pid uuid; pl record; k text; nick text := trim(coalesce(p_nickname, ''));
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 120 then return jsonb_build_object('ok', false, 'err', 'email'); end if;
  if coalesce(p_consent, false) is not true then return jsonb_build_object('ok', false, 'err', 'consent'); end if;
  if nick <> '' and not kids_nick_ok(nick) then return jsonb_build_object('ok', false, 'err', 'nick'); end if;
  if (select count(*) from kids_parents where created_at > now() - interval '1 hour') >= 60 then
    return jsonb_build_object('ok', false, 'err', 'busy');
  end if;

  insert into kids_parents (email, first_name, marketing_consent, consent_at, lang, src)
  values (e, left(trim(coalesce(p_first_name, '')), 40), true, now(), left(coalesce(p_lang, 'he'), 5), left(coalesce(p_src, 'kids-page'), 60))
  on conflict (email) do update set marketing_consent = true, consent_at = now(),
    first_name = coalesce(nullif(excluded.first_name, ''), kids_parents.first_name)
  returning id into pid;

  if nick = '' then return jsonb_build_object('ok', true); end if;
  if (select count(*) from kids_players where parent_id = pid) >= 5 then return jsonb_build_object('ok', false, 'err', 'many'); end if;
  if exists (select 1 from kids_players where lower(nickname) = lower(nick)) then
    return jsonb_build_object('ok', false, 'err', 'taken');
  end if;
  insert into kids_players (parent_id, nickname) values (pid, nick) returning token, nickname into pl;

  -- notify Adi through the existing mail function (same pattern as clinic_lead); no child data beyond the nickname
  select decrypted_secret into k from vault.decrypted_secrets where name = 'nurture_key';
  if k is not null then
    perform net.http_post(
      url := 'https://uxgdffvovqtntwjywlsk.supabase.co/functions/v1/nurture-send',
      headers := jsonb_build_object('Content-Type', 'application/json'),
      body := jsonb_build_object('p_key', k, 'to', 'adiromweb@gmail.com',
        'subject', 'אופטימל לילדים - הורה חדש נרשם',
        'html', '<div dir="rtl" style="font-family:Arial,sans-serif">הורה חדש נרשם מעמוד הילדים (' || replace(replace(left(coalesce(p_lang,''),5),'<',''),'>','') || ').</div>'));
  end if;
  return jsonb_build_object('ok', true, 'token', pl.token, 'nickname', pl.nickname);
end $$;

-- 4. Score submit ---------------------------------------------------------
-- A 60-second round cannot plausibly exceed 2500 points with the game's scoring (cap enforced here too).
create or replace function public.kids_submit_score(p_token uuid, p_score integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare pid uuid; wk text := kids_week_key(); s integer := greatest(0, least(coalesce(p_score, 0), 2500)); r record; rk integer;
begin
  select id into pid from kids_players where token = p_token;
  if pid is null then return jsonb_build_object('ok', false, 'err', 'token'); end if;
  select * into r from kids_scores where player_id = pid and week_key = wk;
  if found then
    if r.last_at > now() - interval '45 seconds' then return jsonb_build_object('ok', false, 'err', 'fast'); end if;
    if r.rounds >= 40 then return jsonb_build_object('ok', false, 'err', 'cap'); end if;
    update kids_scores set best_score = greatest(best_score, s), rounds = rounds + 1,
      stars = stars + (case when s >= 300 then 1 else 0 end), last_at = now()
      where player_id = pid and week_key = wk;
  else
    insert into kids_scores (player_id, week_key, best_score, rounds, stars)
    values (pid, wk, s, 1, case when s >= 300 then 1 else 0 end);
  end if;
  select count(*) + 1 into rk from kids_scores x where x.week_key = wk
    and x.best_score > (select best_score from kids_scores where player_id = pid and week_key = wk);
  return jsonb_build_object('ok', true, 'rank', rk,
    'best', (select best_score from kids_scores where player_id = pid and week_key = wk));
end $$;

-- 5. Leaderboard (nicknames and scores only) ------------------------------
create or replace function public.kids_leaderboard(p_token uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare wk text := kids_week_key(); top jsonb; me jsonb := null; pid uuid;
begin
  select coalesce(jsonb_agg(jsonb_build_object('n', nickname, 's', best_score) order by best_score desc, last_at), '[]'::jsonb)
    into top from (
      select p.nickname, s.best_score, s.last_at from kids_scores s join kids_players p on p.id = s.player_id
      where s.week_key = wk and s.best_score > 0 order by s.best_score desc, s.last_at limit 10) t;
  if p_token is not null then
    select id into pid from kids_players where token = p_token;
    if pid is not null then
      select jsonb_build_object('n', p.nickname, 's', coalesce(s.best_score, 0),
        'rank', case when s.best_score is null then null else
          (select count(*) + 1 from kids_scores x where x.week_key = wk and x.best_score > s.best_score) end)
        into me from kids_players p left join kids_scores s on s.player_id = p.id and s.week_key = wk where p.id = pid;
    end if;
  end if;
  return jsonb_build_object('week', wk, 'top', top, 'me', me);
end $$;

revoke all on function public.kids_nick_ok(text) from public;
grant execute on function public.kids_signup(text, text, text, boolean, text, text) to anon, authenticated;
grant execute on function public.kids_submit_score(uuid, integer) to anon, authenticated;
grant execute on function public.kids_leaderboard(uuid) to anon, authenticated;
grant execute on function public.kids_week_key(timestamptz) to anon, authenticated;
