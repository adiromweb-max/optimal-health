-- Clinic trial v2 (23.12.2026): contact email field + Android SMS auto-read (WebOTP)
alter table public.clinic_trials add column if not exists contact_email text;
drop function if exists public.start_clinic_trial(text, text, text, text, text, boolean, text);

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
  perform _send_sms(ph, case when ch = 'sms' then 'קוד האימות שלך באופטימל: ' || c || E'\n\n@optimal.a-webm.com #' || c else 'קוד האימות שלך באופטימל: ' || c end, ch);
  return jsonb_build_object('ok', true, 'configured', true);
end $$;
revoke all on function public.trial_send_code(text, text) from public, anon;
grant execute on function public.trial_send_code(text, text) to authenticated;

create or replace function public.start_clinic_trial(p_doctor text, p_clinic text, p_kind text, p_phone text,
  p_code text default null, p_consent boolean default false, p_src text default null, p_email text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); em text := lower(coalesce(auth.jwt() ->> 'email', ''));
  ph text := _norm_il_phone(p_phone); ce text := nullif(lower(trim(coalesce(p_email, ''))), ''); pc phone_codes; verified boolean := false; until date; html text;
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
  insert into clinic_trials(user_id, email, contact_email, doctor, clinic, kind, phone, phone_verified, marketing_consent, terms_at, ends_at, src)
  values (u, em, case when ce ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then left(ce, 120) end, left(trim(p_doctor), 80), left(trim(p_clinic), 120), left(p_kind, 40), ph, verified,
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
    || '<br><b>מייל:</b> ' || _esc(em) || case when ce is not null and ce <> em then ' / ' || _esc(ce) else '' end
    || '<br><b>מאשר דיוור:</b> ' || case when p_consent then 'כן' else 'לא' end
    || '<br><b>הניסיון עד:</b> ' || to_char(until, 'DD.MM.YYYY') || '</div>';
  perform _app_mail('adiromweb@gmail.com', 'אופטימל - ניסיון קליניקה חדש: ' || left(trim(p_clinic), 60), html);
  return jsonb_build_object('ok', true, 'until', until, 'verified', verified);
end $$;
revoke all on function public.start_clinic_trial(text, text, text, text, text, boolean, text, text) from public, anon;
grant execute on function public.start_clinic_trial(text, text, text, text, text, boolean, text, text) to authenticated;

create or replace function public.admin_clinic_analytics()
returns table (user_id uuid, email text, doctor text, clinic text, kind text, phone text, phone_verified boolean,
  marketing_consent boolean, source text, started_at timestamptz, ends_at date, seats integer,
  patients integer, linked integer, codes integer, plans integer, uploads integer, results integer,
  sessions integer, minutes integer, last_seen timestamptz, actions jsonb, admin_note text)
language plpgsql security definer set search_path = public as $$
begin
  if not _is_admin() then raise exception 'forbidden'; end if;
  return query
  select p.id, coalesce(nullif(t.contact_email, ''), t.email, au.email)::text, coalesce(t.doctor, p.clinic ->> 'doctor', p.name),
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

