-- מדידת פתיחות ולחיצות למיילי הסדרה (nurture), כולל A/B של תמונות ממוזערות.
-- איך זה עובד:
-- * פתיחות: הריצה היומית מוסיפה לכל מייל פיקסל שקוף 1x1 שמצביע על
--   https://uxgdffvovqtntwjywlsk.supabase.co/functions/v1/nurture-open?u=<user_id>&s=<step>&v=<a|b>&k=open
-- * לחיצות: עמוד הצפייה (watch/apob.html) מדווח k=click כשמגיעים אליו מתוך מייל.
--
-- הפעלה (חד פעמי):
-- 1. להריץ את הקובץ הזה ב-SQL Editor של Supabase.
-- 2. לפרוס את הפונקציה (הקוד ב-supabase/functions/nurture-open/index.ts):
--    supabase functions deploy nurture-open --no-verify-jwt
--
-- איפה רואים: Supabase > Table Editor > nurture_opens (שורה לכל אירוע),
-- או ה-RPC admin_nurture_opens() שמחזיר סיכום לפי שלב/סוג/גרסה (רק לחשבונות האדמין).
-- השוואת החוזק של התמונות: שורת kind=click, variant=a מול variant=b (וגם uniq מול opens).
--
-- הערה: Gmail מעביר תמונות דרך פרוקסי ו-Apple Mail לפעמים "פותח" אוטומטית,
-- לכן פתיחות הן מדד מגמה. לחיצות (k=click) הן מדד מדויק בהרבה.

create table if not exists public.nurture_opens (
  id         bigint generated always as identity primary key,
  user_id    uuid not null,
  step       int  not null,
  kind       text not null default 'open',   -- open | click
  variant    text,                            -- a | b | null
  ua         text,
  opened_at  timestamptz not null default now()
);
create index if not exists nurture_opens_user_step on public.nurture_opens (user_id, step);
alter table public.nurture_opens enable row level security;  -- אין פוליסות: רק ה-service role של הפונקציה כותב

create or replace function public.admin_nurture_opens()
returns table(step int, kind text, variant text, uniq_users bigint, total bigint, last_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) not in ('adialon27@gmail.com', 'adiromweb@gmail.com') then
    raise exception 'forbidden';
  end if;
  return query
    select o.step, o.kind, o.variant, count(distinct o.user_id), count(*), max(o.opened_at)
    from nurture_opens o
    group by o.step, o.kind, o.variant
    order by o.step, o.kind, o.variant;
end $$;
grant execute on function public.admin_nurture_opens() to authenticated;
