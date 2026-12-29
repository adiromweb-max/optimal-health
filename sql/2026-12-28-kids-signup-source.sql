-- Kids page: tag every parent signup with its source, link a parent email to a player, and email the
-- player's login code to the parent (28.12.2026).
-- NOT APPLIED. Run once in the Supabase SQL editor. Additive: no table is dropped, no row is deleted.
-- Depends on: 2026-12-28-kids-leaderboard.sql (kids_parents, kids_players, kids_signup)
--             2026-12-28-kids-v2.sql or kids-progress.sql (recovery_code, kids_my_code, kids_restore_by_parent_email stub)
-- Mail goes through the existing edge function nurture-send (vault secret 'nurture_key'), exactly like
-- clinic_lead / _app_mail already do. No new edge function is needed.
--
-- Sources the page sends in p_src:
--   kids_updates  parent signup in the "parents corner" updates form
--   kids_raffle   parent signup from the raffle card (optional child first name)
--   kids_code     parent typed an email in the "save your code" card; the email is linked to the player and the code is mailed
-- Main-site leads stay in clinic_leads (its own src column) and auth profiles (plan_source), so kids signups are
-- always told apart by table + src. There is no shared site-wide leads table to copy into.
--
-- How to read it afterwards:
--   select src, lang, count(*) from kids_signups group by 1, 2 order by 1;
--   select s.created_at, s.src, s.lang, p.email, p.first_name, s.child_first_name from kids_signups s join kids_parents p on p.id = s.parent_id order by s.created_at desc;

-- 1. Columns and the signup log -------------------------------------------------------------------
alter table public.kids_parents add column if not exists last_src          text;          -- src stays the FIRST source; last_src = the latest one
alter table public.kids_parents add column if not exists child_first_name  text;
alter table public.kids_parents add column if not exists raffle_at         timestamptz;   -- set the first time the parent signs up for the raffle

create table if not exists public.kids_signups (           -- one row per signup, so repeat signups keep their own source
  id               uuid primary key default gen_random_uuid(),
  parent_id        uuid not null references public.kids_parents(id) on delete cascade,
  src              text not null,
  lang             text,
  child_first_name text,
  player_id        uuid references public.kids_players(id) on delete set null,
  mailed           boolean not null default false,
  created_at       timestamptz not null default now()
);
create index if not exists kids_signups_src_idx on public.kids_signups (src, created_at desc);
create index if not exists kids_signups_parent_idx on public.kids_signups (parent_id, created_at desc);
alter table public.kids_signups enable row level security;   -- no policies: only the functions below touch it
revoke all on public.kids_signups from anon, authenticated;

-- backfill: existing parents get one log row with the source they came from
insert into public.kids_signups (parent_id, src, lang, created_at)
select p.id, coalesce(nullif(p.src, ''), 'kids-page'), p.lang, p.created_at
from public.kids_parents p
where not exists (select 1 from public.kids_signups s where s.parent_id = p.id);

-- 2. Mail helpers (private) ------------------------------------------------------------------------
create or replace function public._kids_esc(t text)
returns text language sql immutable as $$
  select replace(replace(replace(replace(coalesce(t, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;');
$$;

create or replace function public._kids_mail(p_to text, p_subject text, p_html text)
returns boolean language plpgsql security definer set search_path = public as $$
declare k text;
begin
  select decrypted_secret into k from vault.decrypted_secrets where name = 'nurture_key';
  if k is null or p_to is null then return false; end if;
  perform net.http_post(
    url := 'https://uxgdffvovqtntwjywlsk.supabase.co/functions/v1/nurture-send',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('p_key', k, 'to', p_to, 'subject', p_subject, 'html', p_html));
  return true;
end $$;

-- the "your child's login code" email: one or more players (name + code) for one parent
create or replace function public._kids_code_mail(p_to text, p_lang text, p_players jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
declare he boolean := coalesce(p_lang, 'he') not like 'en%'; rows text := ''; r jsonb; page text; subj text; html text;
begin
  if p_players is null or jsonb_array_length(p_players) = 0 then return false; end if;
  for r in select * from jsonb_array_elements(p_players) loop
    rows := rows || '<tr><td style="padding:10px 0;font-size:17px;color:#23305A">' || _kids_esc(r ->> 'n') || '</td>'
      || '<td style="padding:10px 0;text-align:' || case when he then 'left' else 'right' end || '">'
      || '<span dir="auto" style="display:inline-block;background:#FFF6D6;border-radius:14px;padding:8px 16px;font-size:24px;font-weight:700;letter-spacing:1px;color:#23305A">'
      || _kids_esc(r ->> 'c') || '</span></td></tr>';
  end loop;
  page := case when he then 'https://optimal.a-webm.com/kids/' else 'https://optimal.a-webm.com/en/kids/' end;
  subj := case when he then 'הקוד של הילד באופטימל לילדים' else 'Your child''s code for Opti''s Body Land' end;
  html := '<div dir="' || case when he then 'rtl' else 'ltr' end || '" style="font-family:Arial,Helvetica,sans-serif;background:#F2FBFA;padding:24px">'
    || '<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:24px;padding:28px">'
    || '<h1 style="margin:0 0 8px;font-size:24px;color:#FF6B5B">' || case when he then 'שמרו את הקוד' else 'Keep this code' end || '</h1>'
    || '<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#4A5680">'
    || case when he then 'עם הקוד הזה ממשיכים לשחק באופטימל לילדים מכל מכשיר, עם כל הכוכבים והמדבקות.'
            else 'With this code your child keeps playing Opti''s Body Land on any device, with every star and sticker.' end || '</p>'
    || '<table style="width:100%;border-collapse:collapse">' || rows || '</table>'
    || '<p style="margin:18px 0 6px;font-size:15px;line-height:1.6;color:#4A5680">'
    || case when he then 'במכשיר החדש: נכנסים לעמוד, לוחצים על הכפתור עם השם למעלה, בוחרים "נכנסתי ממכשיר אחר" ומקלידים את הקוד.'
            else 'On the new device: open the page, tap the name button at the top, choose "On another device?" and type the code.' end || '</p>'
    || '<p style="margin:18px 0 0"><a href="' || page || '" style="display:inline-block;background:#19B5A5;color:#ffffff;text-decoration:none;font-weight:700;border-radius:999px;padding:12px 22px">'
    || case when he then 'לארץ הגוף של אופטי' else 'Go to Opti''s Body Land' end || '</a></p>'
    || '<p style="margin:22px 0 0;font-size:12px;color:#8A93AE">'
    || case when he then 'קיבלתם את המייל כי הורה הקליד את הכתובת הזו בעמוד הילדים של אופטימל. אם זה לא אתם, אפשר להתעלם.'
            else 'You got this email because a parent typed this address on the Optimal kids page. If that was not you, you can ignore it.' end || '</p>'
    || '</div></div>';
  return _kids_mail(p_to, subj, html);
end $$;

revoke all on function public._kids_esc(text) from public, anon, authenticated;
revoke all on function public._kids_mail(text, text, text) from public, anon, authenticated;
revoke all on function public._kids_code_mail(text, text, jsonb) from public, anon, authenticated;

-- 3. kids_signup: same contract as before, plus p_child and p_token ---------------------------------
-- The old 6-argument version is replaced (two overloads would make PostgREST calls ambiguous).
-- Calls that send only the old 6 arguments keep working through the defaults.
drop function if exists public.kids_signup(text, text, text, boolean, text, text);
create or replace function public.kids_signup(p_email text, p_first_name text, p_nickname text,
  p_consent boolean, p_lang text default 'he', p_src text default 'kids_updates',
  p_child text default null, p_token uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, ''))); pid uuid; pl record; k text; nick text := trim(coalesce(p_nickname, ''));
  s text := lower(trim(coalesce(p_src, ''))); child text := trim(coalesce(p_child, '')); lang text := left(coalesce(p_lang, 'he'), 5);
  player kids_players; was_mailed boolean := false; codes jsonb;
begin
  if s !~ '^[a-z0-9_\-]{2,40}$' then s := 'kids_updates'; end if;
  if child !~ '^[A-Za-zא-ת]{2,12}$' then child := null; end if;          -- first name only, letters only
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 120 then return jsonb_build_object('ok', false, 'err', 'email'); end if;
  if coalesce(p_consent, false) is not true then return jsonb_build_object('ok', false, 'err', 'consent'); end if;
  if nick <> '' and not kids_nick_ok(nick) then return jsonb_build_object('ok', false, 'err', 'nick'); end if;
  if (select count(*) from kids_signups where created_at > now() - interval '1 hour') >= 120 then
    return jsonb_build_object('ok', false, 'err', 'busy');
  end if;

  insert into kids_parents (email, first_name, marketing_consent, consent_at, lang, src, last_src, child_first_name, raffle_at)
  values (e, left(trim(coalesce(p_first_name, '')), 40), true, now(), lang, s, s, child, case when s = 'kids_raffle' then now() end)
  on conflict (email) do update set marketing_consent = true, consent_at = now(), last_src = excluded.last_src,
    first_name = coalesce(nullif(excluded.first_name, ''), kids_parents.first_name),
    child_first_name = coalesce(excluded.child_first_name, kids_parents.child_first_name),
    raffle_at = coalesce(kids_parents.raffle_at, excluded.raffle_at)
  returning id into pid;

  -- link the child's player (quick-join players have no parent yet). A player that already has a parent stays with it.
  if p_token is not null then
    select * into player from kids_players where token = p_token;
    if found and player.parent_id is null and (select count(*) from kids_players where parent_id = pid) < 5 then
      update kids_players set parent_id = pid where id = player.id returning * into player;
    end if;
  end if;

  -- "save your code" by email: mail every code of this parent's players (max 3 mails per parent per hour)
  if s = 'kids_code' and player.id is not null and player.parent_id = pid
     and (select count(*) from kids_signups where parent_id = pid and kids_signups.mailed and created_at > now() - interval '1 hour') < 3 then
    perform kids_my_code(player.token, lang);                               -- makes sure the code exists
    select coalesce(jsonb_agg(jsonb_build_object('n', nickname, 'c', recovery_code) order by created_at), '[]'::jsonb)
      into codes from kids_players where parent_id = pid and recovery_code is not null;
    was_mailed := _kids_code_mail(e, lang, codes);
  end if;

  insert into kids_signups (parent_id, src, lang, child_first_name, player_id, mailed)
  values (pid, s, lang, child, player.id, was_mailed);

  -- tell Adi about raffle signups (no child data beyond what the parent typed)
  if s = 'kids_raffle' then
    perform _kids_mail('adiromweb@gmail.com', 'אופטימל לילדים - הרשמה להגרלה',
      '<div dir="rtl" style="font-family:Arial,sans-serif">הורה נרשם להגרלה מעמוד הילדים. שפה: ' || _kids_esc(lang) || ' · מקור: ' || _kids_esc(s) || '</div>');
  end if;

  if nick = '' then return jsonb_build_object('ok', true, 'src', s, 'mailed', was_mailed); end if;

  -- old path: parent creates a nickname for the board (unchanged)
  if (select count(*) from kids_players where parent_id = pid) >= 5 then return jsonb_build_object('ok', false, 'err', 'many'); end if;
  if exists (select 1 from kids_players where lower(nickname) = lower(nick)) then
    return jsonb_build_object('ok', false, 'err', 'taken');
  end if;
  insert into kids_players (parent_id, nickname) values (pid, nick) returning token, nickname into pl;
  select decrypted_secret into k from vault.decrypted_secrets where name = 'nurture_key';
  if k is not null then
    perform _kids_mail('adiromweb@gmail.com', 'אופטימל לילדים - הורה חדש נרשם',
      '<div dir="rtl" style="font-family:Arial,sans-serif">הורה חדש נרשם מעמוד הילדים (' || _kids_esc(lang) || ').</div>');
  end if;
  return jsonb_build_object('ok', true, 'token', pl.token, 'nickname', pl.nickname, 'src', s, 'mailed', was_mailed);
end $$;
grant execute on function public.kids_signup(text, text, text, boolean, text, text, text, uuid) to anon, authenticated;

-- 4. Restore through the parent's email (replaces the "soon" stub) --------------------------------
-- Never says whether the email exists: always {ok:true}. Codes are only ever sent to the parent's inbox.
create or replace function public.kids_restore_by_parent_email(p_email text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, ''))); par kids_parents; codes jsonb; m boolean := false;
begin
  if e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(e) > 120 then return jsonb_build_object('ok', false, 'err', 'email'); end if;
  select * into par from kids_parents where email = e;
  if found and (select count(*) from kids_signups where parent_id = par.id and kids_signups.mailed and created_at > now() - interval '1 hour') < 3 then
    select coalesce(jsonb_agg(jsonb_build_object('n', nickname, 'c', recovery_code) order by created_at), '[]'::jsonb)
      into codes from kids_players where parent_id = par.id and recovery_code is not null;
    if jsonb_array_length(codes) > 0 then
      m := _kids_code_mail(e, coalesce(par.lang, 'he'), codes);
      insert into kids_signups (parent_id, src, lang, mailed) values (par.id, 'kids_restore_mail', par.lang, m);
    end if;
  end if;
  return jsonb_build_object('ok', true);
end $$;
grant execute on function public.kids_restore_by_parent_email(text) to anon, authenticated;
