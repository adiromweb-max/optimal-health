-- מדידת פתיחות למיילי הסדרה (nurture).
-- איך זה עובד: הריצה היומית מוסיפה לכל מייל פיקסל שקוף 1x1 שמצביע על
-- https://uxgdffvovqtntwjywlsk.supabase.co/functions/v1/nurture-open?u=<user_id>&s=<step>
-- כשהנמען פותח את המייל, תוכנת המייל טוענת את התמונה והפתיחה נרשמת כאן.
--
-- הפעלה (חד פעמי):
-- 1. להריץ את הקובץ הזה ב-SQL Editor של Supabase.
-- 2. לפרוס את הפונקציה (הקוד ב-supabase/functions/nurture-open/index.ts):
--    supabase functions deploy nurture-open --no-verify-jwt
--
-- איפה רואים: Supabase > Table Editor > nurture_opens (שורה לכל פתיחה),
-- או ה-RPC admin_nurture_opens() שמחזיר סיכום לפי שלב (רק לחשבונות האדמין).
--
-- הערה: Gmail מעביר תמונות דרך פרוקסי ו-Apple Mail לפעמים "פותח" אוטומטית,
-- לכן המדד טוב למגמות והשוואה בין שלבים - לא לספירה מדויקת של כל פתיחה.

create table if not exists public.nurture_opens (
  id         bigint generated always as identity primary key,
  user_id    uuid not null,
  step       int  not null,
  ua         text,
  opened_at  timestamptz not null default now()
);
create index if not exists nurture_opens_user_step on public.nurture_opens (user_id, step);
alter table public.nurture_opens enable row level security;  -- אין פוליסות: רק ה-service role של הפונקציה כותב

create or replace function public.admin_nurture_opens()
returns table(step int, uniq_opens bigint, total_opens bigint, last_open timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) not in ('adialon27@gmail.com', 'adiromweb@gmail.com') then
    raise exception 'forbidden';
  end if;
  return query
    select o.step, count(distinct o.user_id), count(*), max(o.opened_at)
    from nurture_opens o
    group by o.step
    order by o.step;
end $$;
grant execute on function public.admin_nurture_opens() to authenticated;
