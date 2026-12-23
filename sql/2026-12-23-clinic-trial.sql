-- Self-serve clinic trial + per-clinic usage analytics (23.12.2026)
-- Flow: clinic signs in with Google -> details + phone -> SMS/voice code -> 3-month trial, 3 patients.
-- While no SMS provider is configured (vault secret 'sms_config' missing) the phone is collected
-- unverified so the funnel keeps working; once the secret exists the code becomes mandatory.

-- 1. Trial registry (one row per clinic account)
create table if not exists public.clinic_trials (
  user_id           uuid primary key references auth.users(id) on delete cascade,
  email             text,
  doctor            text,
  clinic            text,
  kind              text,
  phone             text,
  phone_verified    boolean not null default false,
  marketing_consent boolean not null default false,
  terms_at          timestamptz,
  started_at        timestamptz not null default now(),
  ends_at           date not null,
  src               text,
  admin_note        text,
  reminded          text[] not null default '{}'
);
create unique index if not exists clinic_trials_phone_verified on public.clinic_trials(phone) where phone_verified;
alter table public.clinic_trials enable row level security;
drop policy if exists clinic_trials_self on public.clinic_trials;
create policy clinic_trials_self on public.clinic_trials for select using (user_id = auth.uid());

-- 2. Phone codes
create table if not exists public.phone_codes (
  id         bigserial primary key,
  user_id    uuid not null references auth.users(id) on delete cascade,
  phone      text not null,
  code_hash  text not null,
  channel    text not null default 'sms',
  attempts   integer not null default 0,
  used       boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists phone_codes_user on public.phone_codes(user_id, created_at desc);
alter table public.phone_codes enable row level security;   -- no policies: functions only

-- 3. Usage analytics: one row per session (heartbeats add seconds) + one row per action
create table if not exists public.clinic_activity (
  id       bigserial primary key,
  user_id  uuid not null references auth.users(id) on delete cascade,
  kind     text not null,
  at       timestamptz not null default now(),
  last_at  timestamptz not null default now(),
  secs     integer not null default 0,
  meta     jsonb
);
create index if not exists clinic_activity_user on public.clinic_activity(user_id, at desc);
alter table public.clinic_activity enable row level security;  -- no policies: functions only

-- helpers ---------------------------------------------------------------
create or replace function public._norm_il_phone(p text)
returns text language sql immutable as $$
  select case
    when d ~ '^9725[0-9]{8}$' then '0' || substr(d, 4)
    when d ~ '^05[0-9]{8}$' then d
    else null end
  from (select regexp_replace(coalesce(p, ''), '[^0-9]', '', 'g') as d) x;
$$;

create or replace function public._is_admin()
returns boolean language sql stable as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in ('adialon27@gmail.com', 'adiromweb@gmail.com');
$$;

create or replace function public._sms_configured()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from vault.secrets where name = 'sms_config');
$$;

-- mail through the app's own mail function (needs vault secret 'nurture_key')
create or replace function public._app_mail(p_to text, p_subject text, p_html text)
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
revoke all on function public._app_mail(text, text, text) from public, anon, authenticated;

create or replace function public._esc(t text)
returns text language sql immutable as $$
  select replace(replace(replace(coalesce(t, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
$$;

-- SMS dispatch goes through an edge function 'sms-send' (provider-specific), wired once the
-- provider account exists. Config lives in vault secret 'sms_config' as JSON {"key": "..."}.
create or replace function public._send_sms(p_phone text, p_text text, p_channel text)
returns boolean language plpgsql security definer set search_path = public as $$
declare cfg jsonb;
begin
  select decrypted_secret::jsonb into cfg from vault.decrypted_secrets where name = 'sms_config';
  if cfg is null then return false; end if;
  perform net.http_post(
    url := 'https://uxgdffvovqtntwjywlsk.supabase.co/functions/v1/sms-send',
    headers := jsonb_build_object('Content-Type', 'application/json'),
    body := jsonb_build_object('p_key', cfg ->> 'key', 'to', p_phone, 'text', p_text, 'channel', p_channel));
  return true;
end $$;
revoke all on function public._send_sms(text, text, text) from public, anon, authenticated;

-- 4. Send a verification code ------------------------------------------------
create or replace function public.trial_send_code(p_phone text, p_channel text default 'sms')
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); ph text := _norm_il_phone(p_phone); c text; ch text;
begin
  if u is null then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  if ph is null then return jsonb_build_object('ok', false, 'err', 'phone'); end if;
  if not _sms_configured() then return jsonb_build_object('ok', true, 'configured', false); end if;
  if exists (select 1 from clinic_trials where phone = ph and phone_verified and user_id <> u) then
    return jsonb_build_object('ok', false, 'err', 'phone_used');
  end if;
  if (select count(*) from phone_codes where user_id = u and created_at > now() - interval '1 day') >= 6
     or (select count(*) from phone_codes where phone = ph and created_at > now() - interval '1 hour') >= 4 then
    return jsonb_build_object('ok', false, 'err', 'limit');
  end if;
  ch := case when p_channel = 'voice' then 'voice' else 'sms' end;
  c := lpad((floor(random() * 1000000))::int::text, 6, '0');
  insert into phone_codes(user_id, phone, code_hash, channel)
  values (u, ph, encode(extensions.digest(u::text || ':' || c, 'sha256'), 'hex'), ch);
  perform _send_sms(ph, 'קוד האימות שלך באופטימל: ' || c, ch);
  return jsonb_build_object('ok', true, 'configured', true);
end $$;
revoke all on function public.trial_send_code(text, text) from public, anon;
grant execute on function public.trial_send_code(text, text) to authenticated;

-- 5. Start the trial ------------------------------------------------------------
create or replace function public.start_clinic_trial(p_doctor text, p_clinic text, p_kind text, p_phone text,
  p_code text default null, p_consent boolean default false, p_src text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); em text := lower(coalesce(auth.jwt() ->> 'email', ''));
  ph text := _norm_il_phone(p_phone); pc phone_codes; verified boolean := false; until date; html text;
begin
  if u is null then return jsonb_build_object('ok', false, 'err', 'auth'); end if;
  if length(trim(coalesce(p_doctor, ''))) < 2 then return jsonb_build_object('ok', false, 'err', 'doctor'); end if;
  if length(trim(coalesce(p_clinic, ''))) < 2 then return jsonb_build_object('ok', false, 'err', 'clinic'); end if;
  if ph is null then return jsonb_build_object('ok', false, 'err', 'phone'); end if;
  if exists (select 1 from clinic_trials where user_id = u) then return jsonb_build_object('ok', false, 'err', 'already'); end if;
  if exists (select 1 from profiles where id = u and account_type = 'clinic') then
    return jsonb_build_object('ok', false, 'err', 'already');
  end if;
  if exists (select 1 from clinic_trials where phone = ph) then return jsonb_build_object('ok', false, 'err', 'phone_used'); end if;

  if _sms_configured() then
    select * into pc from phone_codes where user_id = u and phone = ph and not used
      and created_at > now() - interval '10 minutes' order by created_at desc limit 1 for update;
    if pc.id is null then return jsonb_build_object('ok', false, 'err', 'code_expired'); end if;
    if pc.attempts >= 5 then return jsonb_build_object('ok', false, 'err', 'code_limit'); end if;
    if pc.code_hash <> encode(extensions.digest(u::text || ':' || coalesce(trim(p_code), ''), 'sha256'), 'hex') then
      update phone_codes set attempts = attempts + 1 where id = pc.id;
      return jsonb_build_object('ok', false, 'err', 'code_wrong');
    end if;
    update phone_codes set used = true where id = pc.id;
    verified := true;
  end if;

  until := (current_date + interval '3 months')::date;
  insert into clinic_trials(user_id, email, doctor, clinic, kind, phone, phone_verified, marketing_consent, terms_at, ends_at, src)
  values (u, em, left(trim(p_doctor), 80), left(trim(p_clinic), 120), left(p_kind, 40), ph, verified,
          coalesce(p_consent, false), now(), until, left(p_src, 120));
  update profiles set account_type = 'clinic', clinic_seats = 3, plan = 'clinic', plan_until = until,
    plan_source = 'clinic_trial', name = coalesce(nullif(name, ''), left(trim(p_doctor), 80)),
    clinic = coalesce(clinic, '{}'::jsonb) || jsonb_build_object('name', left(trim(p_clinic), 120),
      'doctor', left(trim(p_doctor), 80), 'kind', left(p_kind, 40))
   where id = u;
  insert into clinic_activity(user_id, kind, meta) values (u, 'trial_start', jsonb_build_object('verified', verified));

  html := '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.7">'
    || '<h2 style="margin:0 0 10px">קליניקה חדשה התחילה ניסיון</h2>'
    || '<b>קליניקה:</b> ' || _esc(p_clinic) || '<br><b>איש קשר:</b> ' || _esc(p_doctor)
    || '<br><b>סוג:</b> ' || _esc(p_kind) || '<br><b>טלפון:</b> ' || _esc(ph)
    || case when verified then ' (מאומת)' else ' (לא מאומת)' end
    || '<br><b>מייל:</b> ' || _esc(em)
    || '<br><b>מאשר דיוור:</b> ' || case when p_consent then 'כן' else 'לא' end
    || '<br><b>הניסיון עד:</b> ' || to_char(until, 'DD.MM.YYYY') || '</div>';
  perform _app_mail('adiromweb@gmail.com', 'אופטימל - ניסיון קליניקה חדש: ' || left(trim(p_clinic), 60), html);
  return jsonb_build_object('ok', true, 'until', until, 'verified', verified);
end $$;
revoke all on function public.start_clinic_trial(text, text, text, text, text, boolean, text) from public, anon;
grant execute on function public.start_clinic_trial(text, text, text, text, text, boolean, text) to authenticated;

-- 6. Usage pings from the app (clinic accounts only) ------------------------------------
create or replace function public.clinic_ping(p_kind text, p_meta jsonb default null)
returns void language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); sid bigint;
begin
  if u is null then return; end if;
  if not exists (select 1 from profiles where id = u and account_type = 'clinic') then return; end if;
  if p_kind = 'heartbeat' then
    select id into sid from clinic_activity where user_id = u and kind = 'session'
      and last_at > now() - interval '30 minutes' order by at desc limit 1;
    if sid is null then
      insert into clinic_activity(user_id, kind) values (u, 'session');
    else
      update clinic_activity set secs = secs + least(greatest(extract(epoch from now() - last_at)::int, 0), 90),
        last_at = now() where id = sid;
    end if;
    return;
  end if;
  if p_kind = 'session' then
    if not exists (select 1 from clinic_activity where user_id = u and kind = 'session' and last_at > now() - interval '30 minutes') then
      insert into clinic_activity(user_id, kind) values (u, 'session');
    end if;
    return;
  end if;
  if p_kind not in ('clinic_patient_add', 'clinic_code_issue', 'clinic_plan_sign', 'clinic_plan_draft',
                    'clinic_patient_open', 'upload', 'clinic_settings', 'clinic_wa_share') then return; end if;
  if (select count(*) from clinic_activity where user_id = u and at > now() - interval '1 hour') > 400 then return; end if;
  insert into clinic_activity(user_id, kind, meta) values (u, p_kind, p_meta);
end $$;
revoke all on function public.clinic_ping(text, jsonb) from public, anon;
grant execute on function public.clinic_ping(text, jsonb) to authenticated;

-- 7. Admin analytics -----------------------------------------------------------------
create or replace function public.admin_clinic_analytics()
returns table (user_id uuid, email text, doctor text, clinic text, kind text, phone text, phone_verified boolean,
  marketing_consent boolean, source text, started_at timestamptz, ends_at date, seats integer,
  patients integer, linked integer, codes integer, plans integer, uploads integer, results integer,
  sessions integer, minutes integer, last_seen timestamptz, actions jsonb, admin_note text)
language plpgsql security definer set search_path = public as $$
begin
  if not _is_admin() then raise exception 'forbidden'; end if;
  return query
  select p.id, coalesce(t.email, au.email)::text, coalesce(t.doctor, p.clinic ->> 'doctor', p.name),
    coalesce(t.clinic, p.clinic ->> 'name'), coalesce(t.kind, p.clinic ->> 'kind'), t.phone, coalesce(t.phone_verified, false),
    coalesce(t.marketing_consent, false), coalesce(p.plan_source, ''), coalesce(t.started_at, p.created_at),
    coalesce(t.ends_at, p.plan_until), p.clinic_seats,
    (select count(*)::int from sub_profiles s where s.owner = p.id and not s.archived),
    (select count(*)::int from sub_profiles s where s.owner = p.id and s.patient_user is not null),
    (select count(*)::int from sub_profiles s where s.owner = p.id and s.access_code is not null),
    (select count(*)::int from action_plans a where a.owner = p.id and a.signed_at is not null),
    (select count(*)::int from uploads up where up.user_id = p.id),
    (select count(*)::int from results r where r.user_id = p.id and r.sub_id is not null),
    (select count(*)::int from clinic_activity ca where ca.user_id = p.id and ca.kind = 'session'),
    (select coalesce(sum(ca.secs), 0)::int / 60 from clinic_activity ca where ca.user_id = p.id and ca.kind = 'session'),
    (select max(ca.last_at) from clinic_activity ca where ca.user_id = p.id),
    (select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (select ca.kind k, count(*) n from clinic_activity ca
       where ca.user_id = p.id and ca.kind not in ('session') group by ca.kind) x),
    t.admin_note
  from profiles p
  join auth.users au on au.id = p.id
  left join clinic_trials t on t.user_id = p.id
  where p.account_type = 'clinic'
  order by coalesce(t.started_at, p.created_at) desc;
end $$;
revoke all on function public.admin_clinic_analytics() from public, anon;
grant execute on function public.admin_clinic_analytics() to authenticated;

create or replace function public.admin_clinic_update(p_user uuid, p_extend_months integer default 0,
  p_seats integer default null, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not _is_admin() then raise exception 'forbidden'; end if;
  if coalesce(p_extend_months, 0) <> 0 then
    update profiles set plan_until = (greatest(coalesce(plan_until, current_date), current_date)
      + make_interval(months => p_extend_months))::date where id = p_user and account_type = 'clinic';
    update clinic_trials set ends_at = (select plan_until from profiles where id = p_user) where user_id = p_user;
  end if;
  if p_seats is not null then update profiles set clinic_seats = p_seats where id = p_user and account_type = 'clinic'; end if;
  if p_note is not null then update clinic_trials set admin_note = left(p_note, 1000) where user_id = p_user; end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_clinic_update(uuid, integer, integer, text) from public, anon;
grant execute on function public.admin_clinic_update(uuid, integer, integer, text) to authenticated;

-- 8. Trial-ending reminders (7 days and 1 day before), daily via pg_cron -------------------
create or replace function public.clinic_trial_reminders()
returns integer language plpgsql security definer set search_path = public as $$
declare r record; n integer := 0; tag text; d integer; html text;
begin
  for r in select * from clinic_trials t
           where t.ends_at between current_date and current_date + 7
             and exists (select 1 from profiles p where p.id = t.user_id and p.plan_source = 'clinic_trial') loop
    d := r.ends_at - current_date;
    tag := case when d <= 1 then 'd1' when d <= 7 then 'd7' else null end;
    continue when tag is null or tag = any(r.reminded);
    html := '<div dir="rtl" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.8;color:#14213D">'
      || '<p>שלום ' || _esc(r.doctor) || ',</p>'
      || '<p>תקופת הניסיון של ' || _esc(r.clinic) || ' באופטימל מסתיימת '
      || case when d <= 1 then 'מחר' else 'בעוד ' || d || ' ימים' end || ' (' || to_char(r.ends_at, 'DD.MM.YYYY') || ').</p>'
      || '<p>כדי להמשיך לעבוד עם המטופלים שלך בלי הפסקה, אפשר לבחור מסלול מתוך האפליקציה, במסך הקליניקה.</p>'
      || '<p style="margin-top:22px"><a href="https://optimal.a-webm.com/app/" style="background:#1FA596;color:#fff;padding:12px 26px;border-radius:12px;text-decoration:none;font-weight:bold">כניסה לאופטימל</a></p>'
      || '<p style="color:#7A8599;font-size:12px;margin-top:26px">אופטימל - מעקב בדיקות דם רב שנתי לקליניקות</p></div>';
    if _app_mail(r.email, 'אופטימל - הניסיון של ' || left(r.clinic, 50) || ' מסתיים ' || case when d <= 1 then 'מחר' else 'בעוד ' || d || ' ימים' end, html) then
      update clinic_trials set reminded = array_append(reminded, tag) where user_id = r.user_id;
      n := n + 1;
    end if;
  end loop;
  return n;
end $$;
revoke all on function public.clinic_trial_reminders() from public, anon, authenticated;

do $$ begin
  perform cron.unschedule('optimal-clinic-trial-reminders') where exists (select 1 from cron.job where jobname = 'optimal-clinic-trial-reminders');
  perform cron.schedule('optimal-clinic-trial-reminders', '13 7 * * *', 'select public.clinic_trial_reminders()');
end $$;

-- the mail key and SMS config are stored once in the vault (not in this file):
-- select vault.create_secret('<nurture-send key>', 'nurture_key');
-- select vault.create_secret('{"key":"<sms-send key>"}', 'sms_config');
