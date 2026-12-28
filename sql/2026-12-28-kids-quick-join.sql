-- Kids game: quick join with a generated nickname (28.12.2026). ADDITIVE, NOT YET APPLIED.
-- A child can appear on the weekly table right after a game with a nickname built only from fixed word lists
-- (adjective index + noun index). No free text, no email, no personal data. Free-text nicknames stay behind
-- the parent flow (kids_signup with email + consent).
-- Depends on 2026-12-28-kids-leaderboard.sql. Touches no table outside the kids_* set.

-- 1. players created by quick join have no parent row
alter table public.kids_players alter column parent_id drop not null;
alter table public.kids_players add column if not exists quick boolean not null default false;

-- 2. word lists (must match WORDS in /kids/game.js, same order). Hebrew: noun + adjective (all masculine).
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

-- 3. quick join: indices in, token out
create or replace function public.kids_quick_join(p_adj integer, p_noun integer, p_lang text default 'he')
returns jsonb language plpgsql security definer set search_path = public as $$
declare w jsonb := kids_nick_words(case when p_lang = 'en' then 'en' else 'he' end);
  base text; nick text; n integer := 1; pl record;
begin
  if p_adj is null or p_noun is null or p_adj < 0 or p_adj > 15 or p_noun < 0 or p_noun > 15 then
    return jsonb_build_object('ok', false, 'err', 'nick');
  end if;
  if (select count(*) from kids_players where quick and created_at > now() - interval '1 hour') >= 300 then
    return jsonb_build_object('ok', false, 'err', 'busy');
  end if;
  base := case when p_lang = 'en' then (w->'adj'->>p_adj) || ' ' || (w->'noun'->>p_noun)
               else (w->'noun'->>p_noun) || ' ' || (w->'adj'->>p_adj) end;
  nick := base;
  while exists (select 1 from kids_players where lower(nickname) = lower(nick)) loop
    n := n + 1;
    if n > 999 then return jsonb_build_object('ok', false, 'err', 'taken'); end if;
    nick := base || ' ' || n;
  end loop;
  insert into kids_players (parent_id, nickname, quick) values (null, nick, true) returning token, nickname into pl;
  return jsonb_build_object('ok', true, 'token', pl.token, 'nickname', pl.nickname);
end $$;

grant execute on function public.kids_quick_join(integer, integer, text) to anon, authenticated;
revoke all on function public.kids_nick_words(text) from public;
