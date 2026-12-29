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
